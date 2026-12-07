import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { PLACE_SEARCH } from '../constants';
import { PlaceView } from '../dto';
import { Place } from '../entities/place.entity';

/** Lower-case ASCII, as stored in `places.search_name` ("Pathānkot" → "pathankot"). */
export const toSearchKey = (s: string) =>
  s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim();

const escapeLike = (s: string) => s.replace(/[\\%_]/g, (c) => `\\${c}`);

/**
 * $1 prefix pattern, $2 key, $3 fuzzy threshold, $4 home country, $5 home boost, $6 limit.
 * Every place keeps only its best-matching name (current name preferred over an alias on ties).
 */
const SEARCH_SQL = `
  WITH hits AS (
    SELECT p.geoname_id, p.search_name AS s, NULL::varchar AS alias
    FROM places p
    WHERE p.search_name LIKE $1 OR (p.search_name % $2 AND similarity(p.search_name, $2) >= $3)
    UNION ALL
    SELECT a.geoname_id, a.search_name, a.name
    FROM place_aliases a
    WHERE a.search_name LIKE $1 OR (a.search_name % $2 AND similarity(a.search_name, $2) >= $3)
  ), best AS (
    SELECT DISTINCT ON (geoname_id) geoname_id, alias,
      s = $2 AS exact, s LIKE $1 AS prefix, similarity(s, $2) AS sim
    FROM hits
    ORDER BY geoname_id, s = $2 DESC, s LIKE $1 DESC, alias IS NULL DESC, similarity(s, $2) DESC
  )
  SELECT b.geoname_id, b.alias
  FROM best b JOIN places p USING (geoname_id)
  ORDER BY b.exact DESC, b.prefix DESC,
    p.rank + CASE WHEN p.country_code = $4 THEN $5 ELSE 0 END DESC,
    p.population DESC, b.sim DESC
  LIMIT $6`;

/** Birthplace search over the GeoNames `places` table (load it with `npm run import:places`). */
@Injectable()
export class PlacesService {
  constructor(@InjectRepository(Place) private readonly places: Repository<Place>) {}

  /**
   * Matches the current name and old / alternate names (Bombay → Mumbai). Exact match first,
   * then names starting with the query, then close misspellings. Within each group bigger
   * places win (capital > district HQ > village, then population), home-country places boosted.
   */
  async search(q?: string): Promise<PlaceView[]> {
    const key = toSearchKey(q ?? '');
    if (key.length < PLACE_SEARCH.minQueryLength) return [];
    const hits: { geoname_id: number; alias: string | null }[] = await this.places.query(
      SEARCH_SQL,
      [
        `${escapeLike(key)}%`,
        key,
        PLACE_SEARCH.fuzzyThreshold,
        PLACE_SEARCH.homeCountry,
        PLACE_SEARCH.homeCountryBoost,
        PLACE_SEARCH.maxResults,
      ],
    );
    if (!hits.length) return [];
    const rows = await this.places.findBy({ geonameId: In(hits.map((h) => h.geoname_id)) });
    const byId = new Map(rows.map((p) => [p.geonameId, p]));
    return hits.flatMap((h) => {
      const p = byId.get(h.geoname_id);
      return p ? [this.toView(p, h.alias)] : [];
    });
  }

  /** Place ids are GeoNames ids. */
  async findById(id: string): Promise<PlaceView | null> {
    if (!/^\d{1,10}$/.test(id)) return null;
    const p = await this.places.findOne({ where: { geonameId: Number(id) } });
    return p ? this.toView(p) : null;
  }

  /** Closest place to a point within `maxDegrees` (for a device location), or null. */
  async nearest(latitude: number, longitude: number, maxDegrees: number): Promise<PlaceView | null> {
    const cosLat = Math.cos((latitude * Math.PI) / 180);
    const p = await this.places
      .createQueryBuilder('p')
      .where('p.latitude BETWEEN :latMin AND :latMax', {
        latMin: latitude - maxDegrees,
        latMax: latitude + maxDegrees,
      })
      .andWhere('p.longitude BETWEEN :lonMin AND :lonMax', {
        lonMin: longitude - maxDegrees,
        lonMax: longitude + maxDegrees,
      })
      .orderBy(
        'POWER(p.latitude - :lat, 2) + POWER((p.longitude - :lon) * :cosLat, 2)',
        'ASC',
      )
      .setParameters({ lat: latitude, lon: longitude, cosLat })
      .limit(1)
      .getOne();
    return p ? this.toView(p) : null;
  }

  /** `alias` is the old / alternate name the search matched, if that is how it was found. */
  toView(p: Place, alias: string | null = null): PlaceView {
    const parts = [
      p.district && toSearchKey(p.district) !== p.searchName ? p.district : null,
      p.state,
      p.countryCode !== PLACE_SEARCH.homeCountry ? p.countryName : null,
    ].filter((x): x is string => !!x);
    return {
      id: String(p.geonameId),
      name: p.name,
      region: [...new Set(parts)].join(', '),
      latitude: p.latitude,
      longitude: p.longitude,
      timezone: p.timezone,
      alsoKnownAs: alias,
    };
  }
}
