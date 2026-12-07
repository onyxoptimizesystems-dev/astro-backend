import { Column, Entity, Index } from 'typeorm';
import { BaseEntity } from '../../../database/base.entity';

/**
 * A populated place from GeoNames (cities, towns, villages), loaded by `npm run import:places`.
 * Search runs on `searchName` through a pg_trgm GIN index created in the migration
 * (TypeORM cannot declare it, hence `synchronize: false`).
 */
@Entity('places')
@Index('IDX_places_search_name_trgm', { synchronize: false })
export class Place extends BaseEntity {
  /** GeoNames id; also the public place id the app sends back. */
  @Column({ type: 'integer', unique: true })
  geonameId: number;

  @Column({ length: 200 })
  name: string;

  /** Lower-case ASCII name ("pathankot" for "Pathānkot"), what search matches on. */
  @Column({ length: 200 })
  searchName: string;

  /** District (admin2), when GeoNames has one. */
  @Column({ type: 'varchar', length: 120, nullable: true })
  district: string | null;

  /** State / province (admin1). */
  @Column({ type: 'varchar', length: 120, nullable: true })
  state: string | null;

  @Column({ type: 'char', length: 2 })
  countryCode: string;

  @Column({ length: 80 })
  countryName: string;

  @Column({ type: 'double precision' })
  latitude: number;

  @Column({ type: 'double precision' })
  longitude: number;

  /** IANA zone, e.g. Asia/Kolkata. */
  @Column({ length: 40 })
  timezone: string;

  @Column({ type: 'integer', default: 0 })
  population: number;

  /** Higher first among same-named places: capitals and district HQs over villages. */
  @Column({ type: 'smallint', default: 0 })
  rank: number;
}
