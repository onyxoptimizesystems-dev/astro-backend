import { OnWorkerEvent, Processor, WorkerHost } from '@nestjs/bullmq';
import { Logger } from '@nestjs/common';
import { Job, UnrecoverableError } from 'bullmq';
import { QUEUES } from '../../../common/constants';
import { EngineRequestError } from '../services/vastu-engine.client';
import { ParsePlanJob, VastuParsingService } from '../services/vastu-parsing.service';

/** Background worker: uploaded plan file → Python parser → proposed PlanModel. */
@Processor(QUEUES.VASTU_PARSE, { concurrency: 2 })
export class VastuParseProcessor extends WorkerHost {
  private readonly logger = new Logger(VastuParseProcessor.name);

  constructor(private readonly parsing: VastuParsingService) {
    super();
  }

  async process(job: Job<ParsePlanJob>): Promise<void> {
    try {
      await this.parsing.process(job.data.planId, job.data.page);
    } catch (err) {
      // A bad or unsupported file will not get better on retry.
      if (err instanceof EngineRequestError && !err.retryable) {
        throw new UnrecoverableError(err.message);
      }
      throw err;
    }
  }

  @OnWorkerEvent('failed')
  async onFailed(job: Job<ParsePlanJob> | undefined, error: Error): Promise<void> {
    if (!job) return;
    const finalAttempt =
      error instanceof UnrecoverableError || job.attemptsMade >= (job.opts.attempts ?? 1);
    this.logger.warn(
      `Parse of plan ${job.data.planId} failed (attempt ${job.attemptsMade}): ${error.message}`,
    );
    if (finalAttempt) await this.parsing.markFailed(job.data.planId, error.message);
  }
}
