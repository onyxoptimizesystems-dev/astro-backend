import { Column, Entity, Index, OneToMany } from 'typeorm';
import { BaseEntity } from '../../../database/base.entity';
import { PlanType } from '../constants';
import { VastuPlan } from './vastu-plan.entity';

export interface PlotDimensions {
  unit: 'ft' | 'm';
  north?: number;
  south?: number;
  east?: number;
  west?: number;
}

/** A property the user wants analysed (one or more floor plans). */
@Entity('vastu_projects')
@Index(['userId', 'createdAt'])
export class VastuProject extends BaseEntity {
  @Column({ type: 'uuid' })
  userId: string;

  @Column({ length: 120 })
  name: string;

  @Column({ type: 'enum', enum: PlanType })
  planType: PlanType;

  @Column({ type: 'varchar', length: 300, nullable: true })
  address: string | null;

  /** Side lengths of the plot as entered by the owner. */
  @Column({ type: 'jsonb', nullable: true })
  plotDimensions: PlotDimensions | null;

  @Column({ type: 'text', nullable: true })
  notes: string | null;

  @OneToMany(() => VastuPlan, (plan) => plan.project)
  plans?: VastuPlan[];
}
