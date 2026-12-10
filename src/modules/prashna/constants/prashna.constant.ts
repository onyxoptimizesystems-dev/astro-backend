/**
 * Prashna (horary) lookup tables. Two books drive the engine:
 *  - Prasna Tantra (PT, B. V. Raman) — Tajaka aspects and yogas decide WHETHER a matter happens;
 *  - Jyotish Prashna Kundali Vichar (PKV, S. K. Jha) — Parashari house strength decides HOW WELL.
 * Tunable numbers live here so changing the engine means changing data, not branches.
 */
import type { GrahaCode } from '../../astrology/constants';

export const PT_BOOK = 'Prasna Tantra (B. V. Raman)';
export const PKV_BOOK = 'Jyotish Prashna Kundali Vichar (S. K. Jha)';

/** The seven grahas Tajaka works with (the nodes cast no Tajaka aspect). */
export const TAJAKA_GRAHAS: GrahaCode[] = ['Su', 'Mo', 'Ma', 'Me', 'Ju', 'Ve', 'Sa'];

/** Deeptamsa orbs, PT p.196 st.52-53 (final values: Ma 8, Sa 9). */
export const TAJAKA_ORBS: Record<string, number> = {
  Su: 15,
  Mo: 12,
  Ma: 8,
  Me: 7,
  Ju: 9,
  Ve: 7,
  Sa: 9,
};

/** Natural speed, slowest first (PT p.196). Index = slowness rank. */
export const TAJAKA_SPEED_ORDER: GrahaCode[] = ['Sa', 'Ju', 'Ma', 'Su', 'Ve', 'Me', 'Mo'];

export type TajakaAspectName = 'conjunction' | 'sextile' | 'square' | 'trine' | 'opposition';
export type TajakaNature = 'friendly' | 'secretly friendly' | 'unfriendly' | 'hostile';

export interface TajakaAspect {
  name: TajakaAspectName;
  nature: TajakaNature;
  /** Strength in percent (PT p.195-196 st.49-51). */
  strength: number;
  /** Friendly aspects help; square and opposition bring strife or effort. */
  favourable: boolean;
}

/** Tajaka aspects by sign count (house of B from A). 2, 6, 8 and 12 cast none. */
export const TAJAKA_ASPECTS: Record<number, TajakaAspect> = {
  1: { name: 'conjunction', nature: 'hostile', strength: 100, favourable: true },
  3: { name: 'sextile', nature: 'secretly friendly', strength: 40, favourable: true },
  4: { name: 'square', nature: 'unfriendly', strength: 75, favourable: false },
  5: { name: 'trine', nature: 'friendly', strength: 75, favourable: true },
  7: { name: 'opposition', nature: 'hostile', strength: 100, favourable: false },
  9: { name: 'trine', nature: 'friendly', strength: 75, favourable: true },
  10: { name: 'square', nature: 'unfriendly', strength: 75, favourable: false },
  11: { name: 'sextile', nature: 'secretly friendly', strength: 10, favourable: true },
};

/** Within this many degrees an Ithasala is "Poorna" (complete); separating past it = Easarapha. */
export const POORNA_ORB = 1;

/** Natural benefics and malefics. Mercury and the Moon are judged per chart (see engine). */
export const NATURAL_BENEFICS: GrahaCode[] = ['Ju', 'Ve'];
export const NATURAL_MALEFICS: GrahaCode[] = ['Su', 'Ma', 'Sa', 'Ra', 'Ke'];

/** Signs: 1 = Mesha … 12 = Meena. */
export const MOVABLE_SIGNS = [1, 4, 7, 10];
export const FIXED_SIGNS = [2, 5, 8, 11];
export const DUAL_SIGNS = [3, 6, 9, 12];
/** PT Ch. III st.18 (p.99): a dual lagna acts as fixed before this degree and as movable after it. */
export const DUAL_SIGN_SPLIT_DEGREE = 15;
/** Head-rising signs help success (PT p.16 st.2). */
export const SIRSHODAYA_SIGNS = [3, 5, 6, 7, 8, 11];
/** Back-rising signs (PT p.16 lists Ar Ta Cn Sg Cp Pi). */
export const PRISHTODAYA_SIGNS = [1, 2, 4, 9, 10, 12];

export const KENDRAS = [1, 4, 7, 10];
export const TRIKONAS = [1, 5, 9];
export const DUSTHANAS = [6, 8, 12];
export const UPACHAYAS = [3, 6, 10, 11];

/** Parashari special aspects (houses counted from the planet). Everyone aspects the 7th. */
export const PARASHARI_SPECIAL_ASPECTS: Partial<Record<GrahaCode, number[]>> = {
  Ma: [4, 8],
  Ju: [5, 9],
  Sa: [3, 10],
};

/** Natural significators (karakas) of each house, PKV p.231. */
export const HOUSE_KARAKAS: Record<number, GrahaCode[]> = {
  1: ['Su'],
  2: ['Ju'],
  3: ['Ma'],
  4: ['Mo'],
  5: ['Ju'],
  6: ['Ma', 'Sa'],
  7: ['Ve'],
  8: ['Sa'],
  9: ['Ju', 'Su'],
  10: ['Su', 'Me', 'Ju', 'Sa'],
  11: ['Ju'],
  12: ['Sa'],
};

/**
 * House-strength score (PKV p.231-236): start at the base and add or take away points per
 * factor, then clamp to 0..100.
 */
export const HOUSE_STRENGTH = {
  base: 50,
  lordJoinsOrAspects: 12,
  beneficJoinsOrAspects: 7,
  beneficInHouse: 8,
  beneficAround: 4,
  maleficInHouse: -10,
  maleficAround: -4,
  dusthanaLordInvolved: -6,
  hemmedByMalefics: -10,
  lordWeak: -8,
  lordStrong: 6,
  lordInDusthana: -8,
  karakaWeak: -4,
  /** Houses counted from the karya bhava where a benefic helps / a malefic hurts. */
  beneficAroundHouses: [2, 12, 4, 7, 10],
  maleficAroundHouses: [4, 8, 12],
} as const;

/** General success scale (PT p.18-19 st.5-8). */
export const SUCCESS_SCALE = [25, 50, 75, 100] as const;

/** How the verdict and the 0..100 "chart support" are put together. */
export const VERDICT_SCORING = {
  /** Weight of the PT success scale vs the PKV house score in chart support. */
  successWeight: 0.6,
  houseWeight: 0.4,
  /** Points per rule weight unit, and the cap on the total rule adjustment. */
  rulePoint: 2,
  ruleCap: 15,
  /** Below this support an Ithasala reads as "mixed"; above it a missing link reads as "mixed". */
  weakSupport: 35,
  strongSupport: 75,
  /** Delayed connections (Nakta, Yamaya, retrograde significator) lose this much support. */
  delayPenalty: 5,
  /** Kamboola (the Moon joins the link) adds this much support. */
  kamboolaBonus: 5,
  /** With no link between the significators, chart support counts at this fraction. */
  noLinkFactor: 0.6,
} as const;

/** Timing (PT p.xiv-xv, examples VI, VII, XII): degrees → days per unit by lagna type. */
export const TIMING = {
  /** Days per degree: movable = days, dual = weeks, fixed = months. */
  daysPerDegree: { movable: 1, dual: 7, fixed: 30 },
  /** Krishneeya: nakshatras between lagna and karyesha → days ×1 fixed, ×2 dual, ×3 movable. */
  daysPerNakshatra: { fixed: 1, dual: 2, movable: 3 },
  /** Three or more estimates agree when the largest is within this ratio of the smallest. */
  agreementRatio: 2.5,
  /** Just two estimates must sit closer: with six methods a loose pair turns up by chance. */
  pairRatio: 1.25,
  /** Window shown around the agreed estimates, as a fraction. */
  windowPadding: 0.2,
} as const;

/** "Weak moment to ask" (PKV p.108-109, 154-156). */
export const ASK_TIME = {
  riktaTithis: [4, 9, 14],
  badYogas: ['Vyatipata', 'Vaidhriti'],
  bhadraKarana: 'Vishti (Bhadra)',
  /** Degrees on each side of a water/fire sign junction that count as gandanta. */
  gandantaOrb: 360 / 27 / 4,
  /** Sun this close to a sign boundary = sankranti day. */
  sankrantiOrb: 1,
  /** Minutes either side of local midnight. */
  midnightMinutes: 48,
  /** Hours either side of an eclipse maximum. */
  eclipseHours: 12,
} as const;

/** Water-sign ends where gandanta falls (end of Karka, Vrishchika, Meena). */
export const GANDANTA_JUNCTIONS = [120, 240, 360];

/** Day / night eighth-part ruled by Saturn gives Gulika. Weekday 0 = Sunday. */
export const WEEKDAY_LORDS: GrahaCode[] = ['Su', 'Mo', 'Ma', 'Me', 'Ju', 'Ve', 'Sa'];
/** Hora sequence (each hour's lord is the next one down this list). */
export const HORA_SEQUENCE: GrahaCode[] = ['Su', 'Ve', 'Me', 'Mo', 'Sa', 'Ju', 'Ma'];

/** Same topic asked again within this many hours is refused (both books: one sincere question). */
export const REPEAT_QUESTION_HOURS = 24;
/** Nearest known place used for the timezone and the place name must lie within this many degrees. */
export const NEAREST_PLACE_MAX_DEGREES = 1.5;
