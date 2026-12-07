/**
 * Classical Jyotish lookup tables (Parashari). Signs are numbered 1 = Mesha … 12 = Meena,
 * nakshatras 1 = Ashwini … 27 = Revati. Everything the engine needs to know about a graha
 * lives here, so adding a rule means adding data, not branches.
 */

export const SIGNS = [
  'Mesha',
  'Vrishabha',
  'Mithuna',
  'Karka',
  'Simha',
  'Kanya',
  'Tula',
  'Vrishchika',
  'Dhanu',
  'Makara',
  'Kumbha',
  'Meena',
] as const;

export const NAKSHATRAS = [
  'Ashwini',
  'Bharani',
  'Krittika',
  'Rohini',
  'Mrigashira',
  'Ardra',
  'Punarvasu',
  'Pushya',
  'Ashlesha',
  'Magha',
  'Purva Phalguni',
  'Uttara Phalguni',
  'Hasta',
  'Chitra',
  'Swati',
  'Vishakha',
  'Anuradha',
  'Jyeshtha',
  'Mula',
  'Purva Ashadha',
  'Uttara Ashadha',
  'Shravana',
  'Dhanishta',
  'Shatabhisha',
  'Purva Bhadrapada',
  'Uttara Bhadrapada',
  'Revati',
] as const;

export const NAKSHATRA_SPAN = 360 / 27;
export const PADA_SPAN = NAKSHATRA_SPAN / 4;
export const NAVAMSA_SPAN = 30 / 9;

export type GrahaCode = 'Su' | 'Mo' | 'Ma' | 'Me' | 'Ju' | 'Ve' | 'Sa' | 'Ra' | 'Ke';
export type ChartCode = GrahaCode | 'As';

export interface GrahaInfo {
  name: string;
  /** Vimshottari mahadasha length in years. */
  dashaYears: number;
  /** Sign of exaltation (debilitation is the 7th from it). Null for the nodes. */
  exaltedIn: number | null;
  ownSigns: number[];
  /** Natural (naisargika) friends and enemies; everyone else is neutral. */
  friends: GrahaCode[];
  enemies: GrahaCode[];
}

export const GRAHAS: Record<GrahaCode, GrahaInfo> = {
  Su: {
    name: 'Sun',
    dashaYears: 6,
    exaltedIn: 1,
    ownSigns: [5],
    friends: ['Mo', 'Ma', 'Ju'],
    enemies: ['Ve', 'Sa'],
  },
  Mo: {
    name: 'Moon',
    dashaYears: 10,
    exaltedIn: 2,
    ownSigns: [4],
    friends: ['Su', 'Me'],
    enemies: [],
  },
  Ma: {
    name: 'Mars',
    dashaYears: 7,
    exaltedIn: 10,
    ownSigns: [1, 8],
    friends: ['Su', 'Mo', 'Ju'],
    enemies: ['Me'],
  },
  Me: {
    name: 'Mercury',
    dashaYears: 17,
    exaltedIn: 6,
    ownSigns: [3, 6],
    friends: ['Su', 'Ve'],
    enemies: ['Mo'],
  },
  Ju: {
    name: 'Jupiter',
    dashaYears: 16,
    exaltedIn: 4,
    ownSigns: [9, 12],
    friends: ['Su', 'Mo', 'Ma'],
    enemies: ['Me', 'Ve'],
  },
  Ve: {
    name: 'Venus',
    dashaYears: 20,
    exaltedIn: 12,
    ownSigns: [2, 7],
    friends: ['Me', 'Sa'],
    enemies: ['Su', 'Mo'],
  },
  Sa: {
    name: 'Saturn',
    dashaYears: 19,
    exaltedIn: 7,
    ownSigns: [10, 11],
    friends: ['Me', 'Ve'],
    enemies: ['Su', 'Mo', 'Ma'],
  },
  Ra: { name: 'Rahu', dashaYears: 18, exaltedIn: null, ownSigns: [], friends: [], enemies: [] },
  Ke: { name: 'Ketu', dashaYears: 7, exaltedIn: null, ownSigns: [], friends: [], enemies: [] },
};

/** Chart and table order. */
export const GRAHA_ORDER: GrahaCode[] = ['Su', 'Mo', 'Ma', 'Me', 'Ju', 'Ve', 'Sa', 'Ra', 'Ke'];

/** Vimshottari sequence; nakshatra n (0-based) is ruled by DASHA_ORDER[n % 9]. */
export const DASHA_ORDER: GrahaCode[] = ['Ke', 'Ve', 'Su', 'Mo', 'Ma', 'Ra', 'Ju', 'Sa', 'Me'];
export const DASHA_TOTAL_YEARS = 120;

/** Lord of each sign, index 0 = Mesha. */
export const SIGN_LORDS: GrahaCode[] = [
  'Ma',
  'Ve',
  'Me',
  'Mo',
  'Su',
  'Me',
  'Ve',
  'Ma',
  'Ju',
  'Sa',
  'Sa',
  'Ju',
];

/** Houses from the lagna (or Moon) where Mars makes a chart Manglik. */
export const MANGLIK_HOUSES = [1, 2, 4, 7, 8, 12];

/** Tunable calculation choices, kept in one place. */
export const JYOTISH_SETTINGS = {
  /** Days in a dasha year (Julian year, the common convention). */
  dashaYearDays: 365.25,
};

/** Lal Kitab fixes the natural zodiac on the houses: Mesha is always house 1. */
export const LAL_KITAB_FIRST_SIGN = 1;

/**
 * Combustion (asta): a graha this close to the Sun, in degrees, is combust. [direct, retrograde]
 * orbs per Surya Siddhanta as used in BPHS commentaries. The nodes are never combust.
 */
export const COMBUST_ORBS: Partial<Record<GrahaCode, [number, number]>> = {
  Mo: [12, 12],
  Ma: [17, 17],
  Me: [14, 12],
  Ju: [11, 11],
  Ve: [10, 8],
  Sa: [15, 15],
};
