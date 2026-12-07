import { GrahaCode } from './jyotish.constant';

/**
 * Tajika Varshphal (annual chart) tables. Tri-rashi lords per Tajika Neelakanthi, by the
 * annual lagna sign (index 0 = Mesha), for a day or a night solar return.
 */
export const TRI_RASHI_LORDS: Record<'day' | 'night', GrahaCode[]> = {
  day: ['Su', 'Ve', 'Sa', 'Ve', 'Ju', 'Mo', 'Me', 'Ma', 'Sa', 'Ma', 'Ju', 'Mo'],
  night: ['Ju', 'Mo', 'Me', 'Ma', 'Su', 'Ve', 'Sa', 'Ve', 'Sa', 'Ma', 'Ju', 'Mo'],
};

export const VARSHPHAL = {
  /** Mean daily motion of the Sun, degrees — the Newton step for the solar return. */
  sunDailyMotion: 0.9856,
  /** Iterations of the solar-return search (converges to well under a second of time). */
  iterations: 8,
  /** Furthest year shown, counted from the birth year. */
  maxAge: 120,
};

export const VARSHPHAL_NOTES = [
  'The year starts at the sidereal solar return: the Sun back at its birth longitude (Lahiri).',
  'Muntha moves one sign a year from the birth lagna.',
  'The five office-bearers are listed; picking the year lord (Varshesh) from them, Mudda dasha and Sahams are not computed yet.',
];
