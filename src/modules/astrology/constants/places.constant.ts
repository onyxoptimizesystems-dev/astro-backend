/** GeoNames import and place-search settings (see scripts/import-geonames-places.ts). */
export const GEONAMES = {
  baseUrl: 'https://download.geonames.org/export/dump',
  /** Countries imported in full — every populated place, villages included. */
  fullCountries: ['IN'],
  /** Worldwide file for every other country: places with 500+ people. */
  worldFile: 'cities500',
  /** Abandoned, destroyed or historical places are not birthplace candidates today. */
  skipFeatureCodes: ['PPLQ', 'PPLW', 'PPLH', 'PPLCH'],
  /** Rows per upsert batch (13 columns each stays under Postgres' 65k parameter limit). */
  batchSize: 2000,
};

/** Which GeoNames alternate names become searchable aliases (old names, other spellings). */
export const PLACE_ALIASES = {
  minLength: 3,
  /** Big cities list hundreds of names; keep the first ones GeoNames gives. */
  maxPerPlace: 40,
  /** After accent folding: Latin letters, digits, spaces and simple punctuation only. */
  allowedKey: /^[a-z][a-z0-9 .'()-]*$/,
  /** Airport and other codes such as BOM, IXD. */
  codePattern: /^[A-Z0-9]{2,4}$/,
};

/** Among same-named places, higher ranks come first: capital > state capital > district HQ > village. */
export const PLACE_RANKS: Record<string, number> = {
  PPLC: 6,
  PPLA: 5,
  PPLA2: 4,
  PPLA3: 3,
  PPLA4: 2,
  PPL: 1,
};

export const PLACE_SEARCH = {
  maxResults: 10,
  minQueryLength: 2,
  /** pg_trgm similarity needed for a fuzzy (misspelt) match. */
  fuzzyThreshold: 0.35,
  /** Country shown without its name in the result label ("Pathankot, Punjab"). */
  homeCountry: 'IN',
  /**
   * Rank steps added to home-country places: a state capital (5 + 2) beats a foreign national
   * capital (6), while London (6) still beats an Indian village (1 + 2).
   */
  homeCountryBoost: 2,
};
