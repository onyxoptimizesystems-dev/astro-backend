import type { GrahaCode } from '../constants';
import type { KundaliSource } from './yoga.interface';

export interface YoginiAntardasha {
  yogini: string;
  yoginiHi: string;
  lord: GrahaCode;
  start: string;
  end: string;
  current: boolean;
}

/** One Yogini mahadasha; the first starts at birth (its balance). */
export interface YoginiPeriod {
  yogini: string;
  yoginiHi: string;
  lord: GrahaCode;
  /** Full length of this yogini, 1..8 years. */
  years: number;
  start: string;
  end: string;
  current: boolean;
  /** Only inside the running Yogini (kept light); other periods omit it. */
  antardashas?: YoginiAntardasha[];
}

export type DashaTone = 'supportive' | 'mixed' | 'testing';

/** What a graha's dasha tends to bring in this chart, from its houses and dignity. */
export interface DashaLordMeaning {
  lord: GrahaCode;
  name: string;
  nameHi: string;
  tone: DashaTone;
  text: string;
  textHi: string;
}

/**
 * How a sub-period lord works with its parent, by the house it occupies counted from the
 * parent lord's sign (`houses`). The app looks up the group for a pair from the planets' signs.
 */
export interface DashaRelation {
  code: string;
  houses: number[];
  tone: DashaTone;
  text: string;
  textHi: string;
}

export interface DashaMeanings {
  lords: DashaLordMeaning[];
  relations: DashaRelation[];
  source: KundaliSource;
  notes: { text: string; textHi: string }[];
}
