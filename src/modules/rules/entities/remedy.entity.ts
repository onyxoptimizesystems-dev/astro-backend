import { Column, Entity, Index } from 'typeorm';
import { BaseEntity } from '../../../database/base.entity';
import { AppModuleName } from '../../../common/constants';
import type { RuleSource } from '../../../shared/rule-engine/rule-engine.types';

export enum RemedyType {
  NON_DEMOLITION = 'non_demolition', // pyramids, colours, metal strips
  PLACEMENT = 'placement', // move furniture / use of room
  STRUCTURAL = 'structural', // needs an architect
  RITUAL = 'ritual',
}

/** Remedy library linked from rules (Vastu now; Feng Shui and astro remedies later). */
@Entity('remedies')
@Index(['code'], { unique: true })
export class Remedy extends BaseEntity {
  @Column({ length: 64 })
  code: string; // e.g. REM-012

  @Column({ type: 'enum', enum: AppModuleName })
  module: AppModuleName;

  @Column({ type: 'enum', enum: RemedyType })
  type: RemedyType;

  @Column({ length: 200 })
  titleEn: string;

  @Column({ type: 'varchar', length: 200, nullable: true })
  titleHi: string | null;

  @Column({ type: 'text' })
  descriptionEn: string;

  @Column({ type: 'text', nullable: true })
  descriptionHi: string | null;

  /** Lower = suggest first (non-demolition remedies come first). */
  @Column({ type: 'int', default: 100 })
  sortOrder: number;

  @Column({ type: 'jsonb', nullable: true })
  source: RuleSource | null;

  @Column({ default: true })
  isActive: boolean;
}
