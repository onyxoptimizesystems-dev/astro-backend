import { OnWorkerEvent, Processor, WorkerHost } from '@nestjs/bullmq';
import { Logger } from '@nestjs/common';
import { Job } from 'bullmq';
import { QUEUES } from '../../../common/constants';
import { AnalyzePlanJob, VastuAnalysesService } from '../services/vastu-analyses.service';

/**
 * Background worker for plan analysis. Runs in-process today; can be moved
 * to its own ECS service (same code, worker-only bootstrap) as load grows.
 */
@Processor(QUEUES.VASTU_ANALYSIS, { concurrency: 4 })
export class VastuAnalysisProcessor extends WorkerHost {
  private readonly logger = new Logger(VastuAnalysisProcessor.name);

  constructor(private readonly analyses: VastuAnalysesService) {
    super();
  }

  async process(job: Job<AnalyzePlanJob>): Promise<void> {
    await this.analyses.process(job.data.analysisId);
  }

  @OnWorkerEvent('failed')
  async onFailed(job: Job<AnalyzePlanJob> | undefined, error: Error): Promise<void> {
    if (!job) return;
    const finalAttempt = job.attemptsMade >= (job.opts.attempts ?? 1);
    this.logger.error(
      `Analysis ${job.data.analysisId} failed (attempt ${job.attemptsMade}): ${error.message}`,
    );
    if (finalAttempt) await this.analyses.markFailed(job.data.analysisId, error.message);
  }
}
