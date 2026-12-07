import { Column, Entity, Index, JoinColumn, ManyToOne } from 'typeorm';
import { BaseEntity } from '../../../database/base.entity';
import { PlanType } from '../constants';
import { VastuAnalysisResult } from '../interfaces/analysis-result.interface';
import { PlanModel } from '../interfaces/plan-model.interface';
import { VastuPlan } from './vastu-plan.entity';

export enum AnalysisStatus {
  QUEUED = 'queued',
  PROCESSING = 'processing',
  COMPLETED = 'completed',
  FAILED = 'failed',
}

/**
 * One analysis run. Stores a snapshot of the input model and the full result,
 * including every matched rule code/version, so any report can be audited later.
 */
@Entity('vastu_analyses')
@Index(['planId', 'createdAt'])
@Index(['userId', 'createdAt'])
export class VastuAnalysis extends BaseEntity {
  @Column({ type: 'uuid' })
  planId: string;

  @ManyToOne(() => VastuPlan, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'plan_id' })
  plan?: VastuPlan;

  @Column({ type: 'uuid' })
  userId: string;

  @Column({ type: 'enum', enum: AnalysisStatus, default: AnalysisStatus.QUEUED })
  status: AnalysisStatus;

  @Column({ type: 'enum', enum: PlanType })
  planType: PlanType;

  @Column({ type: 'jsonb' })
  inputModel: PlanModel;

  @Column({ type: 'smallint', nullable: true })
  overallScore: number | null;

  @Column({ type: 'varchar', length: 16, nullable: true })
  grade: string | null;

  @Column({ type: 'int', default: 0 })
  defectCount: number;

  @Column({ type: 'jsonb', nullable: true })
  result: VastuAnalysisResult | null;

  /** Rule code@version list — quick lookup for "which reports used rule X". */
  @Column({ type: 'text', array: true, default: '{}' })
  ruleRefs: string[];

  @Column({ type: 'text', nullable: true })
  errorMessage: string | null;

  @Column({ type: 'timestamptz', nullable: true })
  completedAt: Date | null;
}
