import { InjectQueue } from '@nestjs/bullmq';
import { ConflictException, Injectable, Logger, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Queue } from 'bullmq';
import { Repository } from 'typeorm';
import { QUEUES } from '../../../common/constants';
import { Paginated } from '../../../common/dto';
import { AuthUser } from '../../../common/interfaces/jwt-payload.interface';
import { VASTU_JOBS } from '../constants';
import { ListAnalysesQueryDto, PreviewAnalysisDto } from '../dto';
import { AnalysisStatus, VastuAnalysis } from '../entities/vastu-analysis.entity';
import { PlanStatus } from '../entities/vastu-plan.entity';
import { VastuAnalyzerService } from './vastu-analyzer.service';
import { VastuPlansService } from './vastu-plans.service';
import { VastuProjectsService } from './vastu-projects.service';

export interface AnalyzePlanJob {
  analysisId: string;
}

@Injectable()
export class VastuAnalysesService {
  private readonly logger = new Logger(VastuAnalysesService.name);

  constructor(
    @InjectRepository(VastuAnalysis) private readonly analyses: Repository<VastuAnalysis>,
    @InjectQueue(QUEUES.VASTU_ANALYSIS) private readonly queue: Queue<AnalyzePlanJob>,
    private readonly plansService: VastuPlansService,
    private readonly projectsService: VastuProjectsService,
    private readonly analyzer: VastuAnalyzerService,
  ) {}

  /** Snapshots the confirmed model and queues the analysis (never blocks the request). */
  async request(user: AuthUser, planId: string): Promise<VastuAnalysis> {
    const plan = await this.plansService.findAccessible(user, planId);
    if (plan.status !== PlanStatus.CONFIRMED || !plan.planModel) {
      throw new ConflictException('Confirm the plan model before requesting an analysis');
    }

    const analysis = await this.analyses.save(
      this.analyses.create({
        planId: plan.id,
        userId: plan.project!.userId,
        planType: plan.project!.planType,
        inputModel: plan.planModel,
        status: AnalysisStatus.QUEUED,
      }),
    );
    await this.queue.add(
      VASTU_JOBS.ANALYZE_PLAN,
      { analysisId: analysis.id },
      { jobId: analysis.id },
    );
    return analysis;
  }

  /** Synchronous free preview — score and counts only, nothing saved. */
  async preview(dto: PreviewAnalysisDto) {
    const model = this.plansService.validateModel(dto.model);
    const result = await this.analyzer.analyze(model, dto.planType);
    return {
      overallScore: result.overallScore,
      grade: result.grade,
      band: result.band,
      defectCount: result.defects.length,
      majorDefectCount: result.defects.filter((d) => d.severity >= 4).length,
      strengthCount: result.strengths.length,
      disclaimer: result.disclaimer,
    };
  }

  async findAccessible(user: AuthUser, id: string): Promise<VastuAnalysis> {
    const analysis = await this.analyses.findOne({ where: { id } });
    if (!analysis || !this.projectsService.canAccess(user, analysis.userId)) {
      throw new NotFoundException('Vastu analysis not found');
    }
    return analysis;
  }

  async listForPlan(
    user: AuthUser,
    planId: string,
    query: ListAnalysesQueryDto,
  ): Promise<Paginated<VastuAnalysis>> {
    await this.plansService.findAccessible(user, planId);
    const [items, total] = await this.analyses.findAndCount({
      where: { planId },
      order: { createdAt: 'DESC' },
      skip: query.skip,
      take: query.limit,
      select: [
        'id',
        'planId',
        'status',
        'planType',
        'overallScore',
        'grade',
        'defectCount',
        'createdAt',
        'completedAt',
      ],
    });
    return new Paginated(items, total, query.page, query.limit);
  }

  // ── Worker side ──────────────────────────────────────────────

  async process(analysisId: string): Promise<void> {
    const analysis = await this.analyses.findOne({ where: { id: analysisId } });
    if (!analysis) {
      this.logger.warn(`Analysis ${analysisId} no longer exists — skipping`);
      return;
    }
    if (analysis.status === AnalysisStatus.COMPLETED) return;

    await this.analyses.update(analysis.id, {
      status: AnalysisStatus.PROCESSING,
      errorMessage: null,
    });
    const result = await this.analyzer.analyze(analysis.inputModel, analysis.planType);

    await this.analyses.update(analysis.id, {
      status: AnalysisStatus.COMPLETED,
      result,
      overallScore: result.overallScore,
      grade: result.grade,
      defectCount: result.defects.length,
      ruleRefs: [...new Set(result.matches.map((m) => `${m.ruleCode}@${m.ruleVersion}`))],
      completedAt: new Date(),
    });
  }

  async markFailed(analysisId: string, error: string): Promise<void> {
    await this.analyses.update(analysisId, {
      status: AnalysisStatus.FAILED,
      errorMessage: error.slice(0, 2000),
    });
  }
}
