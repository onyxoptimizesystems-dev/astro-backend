import { Column, Entity, Index } from 'typeorm';
import type { RulesLogic } from 'json-logic-js';
import { BaseEntity } from '../../../database/base.entity';
import { AppModuleName } from '../../../common/constants';
import type { RuleEffect, RuleSource } from '../../../shared/rule-engine/rule-engine.types';

export enum RuleStatus {
  DRAFT = 'draft',
  APPROVED = 'approved',
  REJECTED = 'rejected',
  ARCHIVED = 'archived',
}

export enum RuleConfidence {
  EXPLICIT = 'explicit', // stated directly in the book
  INTERPRETED = 'interpreted', // needed a judgement call — see review sheet
  PLACEHOLDER = 'placeholder', // general starter rule, to be replaced by book rules
}

/**
 * One rule extracted from a book. Rules are data: adding or correcting one
 * never needs an app release. Only APPROVED rules reach users.
 */
@Entity('rules')
@Index(['module', 'status'])
@Index(['code', 'version'], { unique: true })
export class Rule extends BaseEntity {
  @Column({ length: 64 })
  code: string; // e.g. VASTU-KITCHEN-003

  @Column({ type: 'int', default: 1 })
  version: number;

  @Column({ type: 'enum', enum: AppModuleName })
  module: AppModuleName;

  /** What the rule runs on, e.g. vastu: room | plot | entrance. */
  @Column({ length: 32 })
  scope: string;

  @Column({ type: 'jsonb' })
  condition: RulesLogic;

  @Column({ length: 16 })
  effect: RuleEffect;

  @Column({ type: 'smallint' })
  severity: number;

  @Column({ type: 'real', default: 1 })
  weight: number;

  @Column({ type: 'int', default: 0 })
  priority: number;

  @Column({ type: 'varchar', length: 64, nullable: true })
  conflictKey: string | null;

  @Column({ type: 'text' })
  resultEn: string;

  @Column({ type: 'text', nullable: true })
  resultHi: string | null;

  @Column({ type: 'text', array: true, default: '{}' })
  remedyCodes: string[];

  @Column({ type: 'jsonb' })
  source: RuleSource;

  @Column({ type: 'enum', enum: RuleConfidence, default: RuleConfidence.EXPLICIT })
  confidence: RuleConfidence;

  @Column({ type: 'enum', enum: RuleStatus, default: RuleStatus.DRAFT })
  status: RuleStatus;

  @Column({ type: 'uuid', nullable: true })
  approvedBy: string | null;

  @Column({ type: 'timestamptz', nullable: true })
  approvedAt: Date | null;
}
