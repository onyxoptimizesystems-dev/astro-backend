import type { GrahaCode } from './jyotish.constant';

/**
 * Yogini dasha: eight yoginis ruling 1..8 years (36-year cycle). The first yogini at birth is
 * (Moon's nakshatra number + YOGINI_OFFSET) mod 8, with 0 read as 8; Ashwini (1) → Bhramari (4).
 */
export const YOGINIS: { name: string; nameHi: string; lord: GrahaCode; years: number }[] = [
  { name: 'Mangala', nameHi: 'मंगला', lord: 'Mo', years: 1 },
  { name: 'Pingala', nameHi: 'पिंगला', lord: 'Su', years: 2 },
  { name: 'Dhanya', nameHi: 'धान्या', lord: 'Ju', years: 3 },
  { name: 'Bhramari', nameHi: 'भ्रामरी', lord: 'Ma', years: 4 },
  { name: 'Bhadrika', nameHi: 'भद्रिका', lord: 'Me', years: 5 },
  { name: 'Ulka', nameHi: 'उल्का', lord: 'Sa', years: 6 },
  { name: 'Siddha', nameHi: 'सिद्धा', lord: 'Ve', years: 7 },
  { name: 'Sankata', nameHi: 'संकटा', lord: 'Ra', years: 8 },
];
export const YOGINI_TOTAL_YEARS = 36;
export const YOGINI_OFFSET = 3;
/** Yogini periods listed from birth over this many years (like the 120-year Vimshottari). */
export const YOGINI_SPAN_YEARS = 120;

/** Scoring for a dasha lord's reading: summed points → tone. */
export const DASHA_MEANING_SCORING = {
  /** Lord occupies a kendra or trikona: +1; a dusthana (6, 8, 12): -1. */
  goodHouses: [1, 4, 5, 7, 9, 10],
  hardHouses: [6, 8, 12],
  supportiveFrom: 2,
  testingFrom: -1,
};
