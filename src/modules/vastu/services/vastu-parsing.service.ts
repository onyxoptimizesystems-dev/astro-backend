import { InjectQueue } from '@nestjs/bullmq';
import { Injectable, Logger, UnprocessableEntityException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Queue } from 'bullmq';
import { Repository } from 'typeorm';
import { QUEUES } from '../../../common/constants';
import { VASTU_JOBS } from '../constants';
import { validatePlainPlanModel } from '../engine/plan-model.validator';
import { PlanFileType, PlanStatus, VastuPlan } from '../entities/vastu-plan.entity';
import { EngineRequestError, VastuEngineClient } from './vastu-engine.client';

export interface ParsePlanJob {
  planId: string;
  /** PDF only: 1-based page to parse. */
  page?: number;
}

/**
 * Sends uploaded plan files to the Python parser service via a queue and
 * stores the result as a *proposal*: the user still reviews and confirms it.
 */
@Injectable()
export class VastuParsingService {
  private readonly logger = new Logger(VastuParsingService.name);

  constructor(
    @InjectRepository(VastuPlan) private readonly plans: Repository<VastuPlan>,
    @InjectQueue(QUEUES.VASTU_PARSE) private readonly queue: Queue<ParsePlanJob>,
    private readonly engine: VastuEngineClient,
  ) {}

  canParse(fileType: PlanFileType): boolean {
    return this.engine.supports(fileType);
  }

  async enqueue(plan: VastuPlan, page?: number): Promise<VastuPlan> {
    plan.status = PlanStatus.PARSING;
    plan.errorMessage = null;
    const saved = await this.plans.save(plan);
    // A unique job id per attempt so a re-parse is never deduplicated away.
    await this.queue.add(
      VASTU_JOBS.PARSE_PLAN,
      { planId: plan.id, ...(page ? { page } : {}) },
      { jobId: `${plan.id}-${Date.now()}` },
    );
    return saved;
  }

  /** Worker side. Throws EngineRequestError so the processor can decide on retries. */
  async process(planId: string, page?: number): Promise<void> {
    const plan = await this.plans.findOne({ where: { id: planId } });
    if (!plan || plan.status !== PlanStatus.PARSING || !plan.fileKey || !plan.fileType) {
      this.logger.warn(`Plan ${planId} is not waiting to be parsed — skipping`);
      return;
    }

    const result = await this.engine.parse(plan.fileKey, plan.fileType, page);

    let model;
    try {
      // Never trust another service's output blindly: same validation as user input.
      model = await validatePlainPlanModel(result.model);
    } catch (err) {
      const details =
        err instanceof UnprocessableEntityException
          ? JSON.stringify((err.getResponse() as { message: unknown }).message)
          : (err as Error).message;
      throw new EngineRequestError(`Parser returned an invalid plan model: ${details}`, false);
    }

    await this.plans.update(plan.id, {
      status: PlanStatus.PARSED,
      parsedModel: model,
      // Pre-fill the correction screen; the user edits and confirms it.
      planModel: model,
      parseConfidence: result.confidence,
      parseReport: {
        warnings: result.warnings,
        review: result.review,
        stats: result.stats,
        parsedAt: new Date().toISOString(),
      },
      confirmedAt: null,
      errorMessage: null,
    });
    this.logger.log(
      `Plan ${plan.id} parsed: ${model.rooms.length} rooms, confidence ${result.confidence}`,
    );
  }

  /** After the last attempt: the user can still draw the plan manually. */
  async markFailed(planId: string, message: string): Promise<void> {
    await this.plans.update(
      { id: planId, status: PlanStatus.PARSING },
      { status: PlanStatus.FAILED, errorMessage: message.slice(0, 2000) },
    );
  }
}
