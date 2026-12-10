import type { GrahaCode } from '../constants';
import type { KundaliSource } from './yoga.interface';

export interface RemedyText {
  text: string;
  textHi: string;
}

/** Why a graha's remedies are suggested ("because …"). */
export interface RemedyReason extends RemedyText {
  code: string;
  kind: 'dosha' | 'weak' | 'dasha';
}

/** Remedies for one graha, with every reason that links it. */
export interface RemedyItem {
  graha: GrahaCode;
  name: string;
  nameHi: string;
  reasons: RemedyReason[];
  /** Beej mantra in Devanagari and transliteration, with the traditional japa count. */
  mantra: { deva: string; latin: string; count: number; text: string; textHi: string };
  daan: RemedyText;
  fast: RemedyText;
  practices: RemedyText[];
  /** Practices tied to a reason (e.g. a dosha). */
  extras: RemedyText[];
  /** Optional, only for a lord of the 1st, 5th or 9th that rules no 6th, 8th or 12th; never a node. */
  gemstone?: {
    name: string;
    nameHi: string;
    text: string;
    textHi: string;
    caution: string;
    cautionHi: string;
  };
  /** Why no gemstone is mentioned, when it is not. */
  gemstoneNote?: RemedyText;
}

export interface RemedyPlan {
  items: RemedyItem[];
  /** Shown when no item is linked. */
  general: RemedyText[];
  disclaimer: RemedyText;
  sources: Record<'mantra' | 'daan' | 'practice' | 'gemstone', KundaliSource>;
}
