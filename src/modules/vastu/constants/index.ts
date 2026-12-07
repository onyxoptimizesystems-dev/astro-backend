export * from './directions.constant';
export * from './padas.constant';
export * from './types.constant';

export const VASTU_JOBS = {
  ANALYZE_PLAN: 'analyze-plan',
  PARSE_PLAN: 'parse-plan',
} as const;

/** Floors a property can have plans for: 0 = ground floor … 3 = third floor. */
export const MAX_FLOOR_NUMBER = 3;
export const FLOOR_LABELS = ['Ground floor', 'First floor', 'Second floor', 'Third floor'] as const;
export * from './interior.constant';
export * from './site.constant';

/** The Vastu book the rules, remedies and articles are taken from. */
export const VASTU_BOOK = 'Saral Vastu Shastra (Hindi)';
export * from './panchang.constant';
