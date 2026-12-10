import { Column, Entity, Index } from 'typeorm';
import { BaseEntity } from '../../../database/base.entity';

export type BirthRelation = 'self' | 'spouse' | 'child' | 'parent' | 'other';
export type BirthGender = 'male' | 'female' | 'other';

/** Saved birth details (self, family). The kundali is computed from these on request. */
@Entity('astrology_birth_profiles')
@Index(['userId', 'createdAt'])
/** At most one "self" profile per user (the one Home shows by default). */
@Index('UQ_astrology_birth_profiles_self', ['userId'], { unique: true, where: '"is_self"' })
export class AstrologyBirthProfile extends BaseEntity {
  @Column({ type: 'uuid' })
  userId: string;

  @Column({ length: 120 })
  name: string;

  @Column({ length: 10 })
  relation: BirthRelation;

  @Column({ length: 10 })
  gender: BirthGender;

  /** Wall-clock time at the birthplace, "YYYY-MM-DDTHH:mm:ss" (no offset). */
  @Column({ length: 19 })
  birthDateTime: string;

  /** Birth instant in UTC, resolved from the place's timezone history. */
  @Column({ type: 'timestamptz' })
  birthUtc: Date;

  @Column({ length: 160 })
  place: string;

  @Column({ type: 'double precision' })
  latitude: number;

  @Column({ type: 'double precision' })
  longitude: number;

  /** IANA zone, e.g. Asia/Kolkata. */
  @Column({ length: 60 })
  timezone: string;

  /** The user's own chart: Home shows its running dasha. One per user (partial unique index). */
  @Column({ default: false })
  isSelf: boolean;
}
