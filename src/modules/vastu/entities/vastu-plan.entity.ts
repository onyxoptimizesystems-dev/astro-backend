import { Check, Column, Entity, Index, JoinColumn, ManyToOne } from 'typeorm';
import { BaseEntity } from '../../../database/base.entity';
import { ParseReport } from '../interfaces/parse-result.interface';
import { PlanModel } from '../interfaces/plan-model.interface';
import { TraceSetup } from '../interfaces/trace.interface';
import { VastuProject } from './vastu-project.entity';

export enum PlanFileType {
  DXF = 'dxf',
  DWG = 'dwg',
  PDF = 'pdf',
  IMAGE = 'image',
}

export enum PlanStatus {
  AWAITING_UPLOAD = 'awaiting_upload',
  UPLOADED = 'uploaded',
  PARSING = 'parsing',
  PARSED = 'parsed',
  /** Model exists but the user has not confirmed it on the correction screen. */
  MODEL_DRAFT = 'model_draft',
  CONFIRMED = 'confirmed',
  FAILED = 'failed',
}

/** One floor plan: the uploaded file + its parsed/corrected vector model. */
@Entity('vastu_plans')
/** One plan per floor: ground (0) to third (3). */
@Index('UQ_vastu_plans_project_floor', ['projectId', 'floorNumber'], { unique: true })
@Check('CHK_vastu_plans_floor_number', '"floor_number" BETWEEN 0 AND 3')
export class VastuPlan extends BaseEntity {
  @Column({ type: 'uuid' })
  projectId: string;

  @ManyToOne(() => VastuProject, (p) => p.plans, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'project_id' })
  project?: VastuProject;

  @Column({ length: 80, default: 'Ground floor' })
  floorLabel: string;

  @Column({ type: 'int', default: 0 })
  floorNumber: number;

  @Column({ type: 'enum', enum: PlanFileType, nullable: true })
  fileType: PlanFileType | null;

  @Column({ type: 'varchar', length: 255, nullable: true })
  originalFileName: string | null;

  @Column({ type: 'varchar', length: 500, nullable: true })
  fileKey: string | null;

  @Column({ type: 'bigint', nullable: true })
  fileSizeBytes: string | null;

  @Column({ type: 'enum', enum: PlanStatus })
  status: PlanStatus;

  /** Raw parser output (kept for audit / re-parsing). */
  @Column({ type: 'jsonb', nullable: true })
  parsedModel: PlanModel | null;

  /** The model the user corrected and confirmed — the only input analysis uses. */
  @Column({ type: 'jsonb', nullable: true })
  planModel: PlanModel | null;

  /** 0..1 — lower for photo/scan inputs ("plan accuracy" badge). */
  @Column({ type: 'real', nullable: true })
  parseConfidence: number | null;

  /** Parser warnings + what the correction screen should ask the user to check. */
  @Column({ type: 'jsonb', nullable: true })
  parseReport: ParseReport | null;

  /** Photo plans: the straightened image + pixel→real-unit mapping for trace-over-photo. */
  @Column({ type: 'jsonb', nullable: true })
  traceSetup: TraceSetup | null;

  @Column({ type: 'timestamptz', nullable: true })
  confirmedAt: Date | null;

  @Column({ type: 'text', nullable: true })
  errorMessage: string | null;
}
