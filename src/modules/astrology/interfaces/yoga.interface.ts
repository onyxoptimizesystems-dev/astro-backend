import type { RulesLogic } from 'json-logic-js';
import type { GrahaCode } from '../constants';

/** Where a yoga or dosha rule comes from. Page or verse missing → `note` says it is to confirm. */
export interface KundaliSource {
  book: string;
  chapter?: string;
  verse?: string;
  page?: number;
  note?: string;
  noteHi?: string;
}

export type YogaCategory =
  | 'mahapurusha'
  | 'raja'
  | 'dhana'
  | 'lunar'
  | 'solar'
  | 'viparita'
  | 'parivartana'
  | 'neecha-bhanga'
  | 'other';

export type YogaEffect = 'shubh' | 'ashubh';

/** Lists in the facts that a yoga can be checked over, one match per item. */
export type YogaSubject = 'grahas' | 'links' | 'lords';

/** One yoga definition (knowledge data): a json-logic condition over the kundali facts. */
export interface YogaDefinition {
  code: string;
  category: YogaCategory;
  effect: YogaEffect;
  name: string;
  nameHi: string;
  /** What the yoga gives, softened ("tends to", "supports"). */
  result: string;
  resultHi: string;
  /** Checked once per item of this facts list; without it, once on the whole chart. */
  over?: YogaSubject;
  condition: RulesLogic;
  /**
   * Why it formed, with {placeholders} filled from the matched item (graha, house, sign, a, b,
   * lordA, lordB, kind, lord, inHouse …, each with a …Hi twin) or from the chart summary.
   */
  why: string;
  whyHi: string;
  /** Grahas that form the yoga when it is checked on the whole chart. */
  grahas?: GrahaCode[];
  source: KundaliSource;
}

/** A yoga found in the chart. */
export interface KundaliYoga {
  code: string;
  category: YogaCategory;
  effect: YogaEffect;
  name: string;
  nameHi: string;
  /** The chart fact that forms it, e.g. "Jupiter in house 4 from the Moon". */
  why: string;
  whyHi: string;
  result: string;
  resultHi: string;
  grahas: GrahaCode[];
  /** False when a forming graha is combust or debilitated (without neecha bhanga). */
  strong: boolean;
  source: KundaliSource;
}

export type DoshaStatus = 'present' | 'mild' | 'reduced' | 'absent';

/** A Saturn period over the natal Moon: Sade Sati (12th, 1st, 2nd) or Dhaiya (4th, 8th). */
export interface SaturnPeriod {
  kind: 'sade-sati' | 'dhaiya';
  /** Signs from the Moon Saturn moves through, e.g. [12, 1, 2]. */
  houses: number[];
  /** YYYY-MM-DD in the birth time zone. */
  start: string;
  end: string;
  current: boolean;
}
