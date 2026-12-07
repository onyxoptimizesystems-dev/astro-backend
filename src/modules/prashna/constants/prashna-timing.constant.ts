import type { GrahaCode } from '../../astrology/constants';

/**
 * PKV p.243-245 (after Varaha): each planet's unit of time. Result time = the significator's unit
 * × the number of the navamsa it has reached in its sign. The Moon's unit is "a moment" (kshana),
 * too short to use; Rahu and Ketu have none.
 */
export const PLANET_TIME_UNIT_DAYS: Partial<Record<GrahaCode, number>> = {
  Su: 182, // ayana — six months
  Ma: 1, // a day
  Me: 61, // ritu — a season of two months
  Ju: 30, // a month
  Ve: 15, // paksha — a fortnight
  Sa: 365, // a year
};

/** PKV p.157, 161-162: the yearly prashna dasha — Vimshottari years × 3 days (360 in all). */
export const PRASHNA_DASHA_DAYS: Record<GrahaCode, number> = {
  Ke: 21,
  Ve: 60,
  Su: 18,
  Mo: 30,
  Ma: 21,
  Ra: 54,
  Ju: 48,
  Sa: 57,
  Me: 51,
};

/** PKV p.176: the Moon in its Nth navamsa → about N months. */
export const DAYS_PER_MONTH = 30;
