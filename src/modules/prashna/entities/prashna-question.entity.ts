import { Column, Entity, Index } from 'typeorm';
import { BaseEntity } from '../../../database/base.entity';
import type { PrashnaReading, Verdict } from '../interfaces/prashna.interface';

/** One question asked, with the chart snapshot and reading computed at that moment. */
@Entity('prashna_questions')
@Index(['userId', 'askedAt'])
@Index(['userId', 'categoryId', 'askedAt'])
export class PrashnaQuestion extends BaseEntity {
  @Column({ type: 'uuid' })
  userId: string;

  @Column({ length: 32 })
  categoryId: string;

  @Column({ length: 500 })
  question: string;

  /** Server time when the question was received — the prashna moment. */
  @Column({ type: 'timestamptz' })
  askedAt: Date;

  @Column({ type: 'double precision' })
  latitude: number;

  @Column({ type: 'double precision' })
  longitude: number;

  @Column({ length: 200 })
  placeName: string;

  @Column({ length: 60 })
  timezone: string;

  /** Where the place came from: the device, or the user's saved profile city. */
  @Column({ length: 16 })
  locationSource: 'device' | 'profile';

  @Column({ length: 16 })
  verdict: Verdict;

  @Column({ type: 'smallint' })
  confidence: number;

  /** Rule versions change; the reading is stored exactly as it was shown. */
  @Column({ type: 'jsonb' })
  reading: PrashnaReading;
}
