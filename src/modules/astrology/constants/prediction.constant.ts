import type { Dignity } from '../interfaces/kundali.interface';
import type { GrahaCode } from './jyotish.constant';

/**
 * Rule-based life-area readings: types and scoring weights. The areas themselves (houses, karaka,
 * English + Hindi sentences, source) are data in knowledge/kundali-areas.data.ts; the engine only
 * scores the chart facts below and picks the matching sentences.
 *
 * Principles used (standard Parashari practice, written in our own words — not quoted):
 *   - a house does well when its lord is dignified and sits in a kendra or trikona,
 *     and suffers when the lord is debilitated, combust, or in a dusthana (6, 8, 12);
 *   - the area's karaka is read the same way, and by its Shad Bala;
 *   - Sarvashtakavarga bindus in the house sign show how much support it gets;
 *   - natural benefics in the house help, natural malefics test it;
 *   - the area becomes "active" while the running maha or antar dasha lord rules or occupies it.
 */

export type PredictionArea = 'career' | 'marriage' | 'health' | 'finance' | 'education';
export type PredictionTone = 'favourable' | 'mixed' | 'challenging';

/** English + Hindi text. */
export interface BiText {
  en: string;
  hi: string;
}

/** One life area; the rules live in knowledge/kundali-areas.data.ts. */
export interface PredictionAreaRule {
  area: PredictionArea;
  title: string;
  titleHi: string;
  /** First house is the main one; its sign is used for the Ashtakavarga check. */
  houses: number[];
  karaka: GrahaCode;
  /** What the houses stand for, used in the factor sentences. */
  theme: BiText;
  tone: Record<PredictionTone, BiText>;
  /** Added when the running dasha lord touches the area. */
  active: BiText;
}

/** Points for a dignity, used for both the house lord and the karaka. */
export const DIGNITY_POINTS: Record<Dignity, number> = {
  exalted: 2,
  own: 2,
  friendly: 1,
  neutral: 0,
  enemy: -1,
  debilitated: -2,
};

export const PREDICTION_SCORING = {
  goodHouses: [1, 4, 5, 7, 9, 10],
  dusthanas: [6, 8, 12],
  combust: -1,
  /** Sarvashtakavarga: above `strong` helps, below `weak` hurts (average is ~28). */
  sav: { strong: 28, weak: 25 },
  /** Tone thresholds on the summed score. */
  favourableFrom: 2,
  challengingFrom: -2,
};

export const HOUSE_BENEFICS: GrahaCode[] = ['Ju', 'Ve', 'Me', 'Mo'];
export const HOUSE_MALEFICS: GrahaCode[] = ['Sa', 'Ma', 'Ra', 'Ke'];
