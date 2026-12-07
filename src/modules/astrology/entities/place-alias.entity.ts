import { Column, Entity, Index, JoinColumn, ManyToOne } from 'typeorm';
import { BaseEntity } from '../../../database/base.entity';
import { Place } from './place.entity';

/**
 * Another name a place is known by, from GeoNames' alternate names: old names (Bombay,
 * Allahabad, Madras), spellings (Poona) and English exonyms. Latin script only.
 * Search uses a pg_trgm GIN index on `searchName` created in the migration.
 */
@Entity('place_aliases')
@Index(['geonameId', 'searchName'], { unique: true })
@Index('IDX_place_aliases_search_name_trgm', { synchronize: false })
export class PlaceAlias extends BaseEntity {
  @Column({ type: 'integer' })
  geonameId: number;

  @ManyToOne(() => Place, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'geoname_id', referencedColumnName: 'geonameId' })
  place?: Place;

  /** As GeoNames writes it, e.g. "Allahābād". */
  @Column({ length: 200 })
  name: string;

  /** Lower-case ASCII, e.g. "allahabad". */
  @Column({ length: 200 })
  searchName: string;
}
