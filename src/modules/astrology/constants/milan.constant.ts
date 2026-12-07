/**
 * Kundli Milan (Ashtakoota guna matching) as data. The traits each koota compares (varna,
 * vashya, yoni, gana, nadi) come from the avakhada tables; this file holds only the scoring.
 * The point tables are the standard ones printed in North Indian almanacs; where traditions
 * differ (Gana, Vashya) the common almanac values are used, so a change is a data edit here.
 * Explanations are in our own words.
 */

export type MilanRole = 'boy' | 'girl';

export type KootaKey =
  'varna' | 'vashya' | 'tara' | 'yoni' | 'grahaMaitri' | 'gana' | 'bhakoot' | 'nadi';

export interface KootaInfo {
  key: KootaKey;
  name: string;
  max: number;
  /** What the koota is about, shown under its score. */
  meaning: string;
}

/** In the classical order, 1 to 8 points. */
export const KOOTAS: KootaInfo[] = [
  { key: 'varna', name: 'Varna', max: 1, meaning: 'Temperament and work ethic' },
  { key: 'vashya', name: 'Vashya', max: 2, meaning: 'Mutual attraction and influence' },
  { key: 'tara', name: 'Tara', max: 3, meaning: 'Health and well-being of the couple' },
  { key: 'yoni', name: 'Yoni', max: 4, meaning: 'Physical and intimate compatibility' },
  { key: 'grahaMaitri', name: 'Graha Maitri', max: 5, meaning: 'Mental wavelength and friendship' },
  { key: 'gana', name: 'Gana', max: 6, meaning: 'Nature: divine, human or fierce' },
  { key: 'bhakoot', name: 'Bhakoot', max: 7, meaning: 'Family welfare, prosperity and growth' },
  { key: 'nadi', name: 'Nadi', max: 8, meaning: 'Health of progeny and constitution' },
];

export const MILAN_MAX = 36;

/** Varna rank: the boy's varna should be equal to or higher than the girl's for the point. */
export const VARNA_RANK: Record<string, number> = {
  Brahmin: 4,
  Kshatriya: 3,
  Vaishya: 2,
  Shudra: 1,
};

/** Vashya points, boy's class (row) against girl's class (column). */
export const VASHYA_POINTS: Record<string, Record<string, number>> = {
  Chatushpada: { Chatushpada: 2, Manava: 1, Jalachara: 1, Vanachara: 0.5, Keeta: 1 },
  Manava: { Chatushpada: 1, Manava: 2, Jalachara: 0.5, Vanachara: 0, Keeta: 1 },
  Jalachara: { Chatushpada: 1, Manava: 0.5, Jalachara: 2, Vanachara: 1, Keeta: 1 },
  Vanachara: { Chatushpada: 0.5, Manava: 0, Jalachara: 1, Vanachara: 2, Keeta: 0 },
  Keeta: { Chatushpada: 1, Manava: 1, Jalachara: 1, Vanachara: 0, Keeta: 2 },
};

/**
 * Tara: count from one person's nakshatra to the other's, reduce to 1..9. Vipat (3),
 * Pratyari (5) and Vadha (7) are unfavourable. Each favourable direction earns half the points.
 */
export const TARA_NAMES = [
  'Janma',
  'Sampat',
  'Vipat',
  'Kshema',
  'Pratyari',
  'Sadhaka',
  'Vadha',
  'Mitra',
  'Ati-mitra',
];
export const BAD_TARAS = [3, 5, 7];

/** Yoni animals in table order; the avakhada label's first word ("Ashwa (horse)") is the key. */
export const YONI_ORDER = [
  'Ashwa',
  'Gaja',
  'Mesha',
  'Sarpa',
  'Shwan',
  'Marjar',
  'Mushak',
  'Gau',
  'Mahisha',
  'Vyaghra',
  'Mriga',
  'Vanar',
  'Nakul',
  'Simha',
];

/** Yoni points (symmetric): 4 same, 3 friendly, 2 neutral, 1 unfriendly, 0 sworn enemies. */
export const YONI_POINTS: number[][] = [
  [4, 2, 2, 3, 2, 2, 2, 1, 0, 1, 1, 3, 2, 1],
  [2, 4, 3, 3, 2, 2, 2, 2, 3, 1, 2, 3, 2, 0],
  [2, 3, 4, 2, 1, 2, 1, 3, 3, 1, 2, 0, 3, 1],
  [3, 3, 2, 4, 2, 1, 1, 1, 1, 2, 2, 2, 0, 2],
  [2, 2, 1, 2, 4, 2, 1, 2, 2, 1, 0, 2, 1, 1],
  [2, 2, 2, 1, 2, 4, 0, 2, 2, 1, 3, 3, 2, 1],
  [2, 2, 1, 1, 1, 0, 4, 2, 2, 2, 2, 2, 1, 2],
  [1, 2, 3, 1, 2, 2, 2, 4, 3, 0, 3, 2, 2, 1],
  [0, 3, 3, 1, 2, 2, 2, 3, 4, 1, 2, 2, 2, 1],
  [1, 1, 1, 2, 1, 1, 2, 0, 1, 4, 1, 1, 2, 1],
  [1, 2, 2, 2, 0, 3, 2, 3, 2, 1, 4, 2, 2, 1],
  [3, 3, 0, 2, 2, 3, 2, 2, 2, 1, 2, 4, 3, 2],
  [2, 2, 3, 0, 1, 2, 1, 2, 2, 2, 2, 3, 4, 2],
  [1, 0, 1, 2, 1, 1, 2, 1, 1, 1, 1, 2, 2, 4],
];

/**
 * Graha Maitri: the natural friendship of the two Moon-sign lords, each seen from its own side.
 * Key = the two views sorted, e.g. "friend+neutral".
 */
export const MAITRI_POINTS: Record<string, number> = {
  'friend+friend': 5,
  'friend+neutral': 4,
  'neutral+neutral': 3,
  'enemy+friend': 1,
  'enemy+neutral': 0.5,
  'enemy+enemy': 0,
};

/** Gana points, boy's gana (row) against girl's gana (column). */
export const GANA_POINTS: Record<string, Record<string, number>> = {
  Deva: { Deva: 6, Manushya: 6, Rakshasa: 0 },
  Manushya: { Deva: 5, Manushya: 6, Rakshasa: 0 },
  Rakshasa: { Deva: 1, Manushya: 0, Rakshasa: 6 },
};

/**
 * Bhakoot: the Moon signs' distance pair (counted both ways). 2/12, 5/9 and 6/8 are the dosha
 * pairs and score 0; every other pair scores the full 7.
 */
export const BHAKOOT_DOSHA_PAIRS = ['2/12', '12/2', '5/9', '9/5', '6/8', '8/6'];

export interface MilanBand {
  from: number;
  band: 'excellent' | 'good' | 'average' | 'low';
  label: string;
  text: string;
}

/** Verdict by total gunas, highest band first. */
export const MILAN_BANDS: MilanBand[] = [
  {
    from: 33,
    band: 'excellent',
    label: 'Excellent match',
    text: 'The charts agree on almost every count. This is considered a very good match.',
  },
  {
    from: 25,
    band: 'good',
    label: 'Good match',
    text: 'The charts agree well. Traditionally this is a good basis for marriage.',
  },
  {
    from: 18,
    band: 'average',
    label: 'Acceptable match',
    text: '18 or more gunas is the traditional minimum. Check the doshas below before deciding.',
  },
  {
    from: 0,
    band: 'low',
    label: 'Below the usual minimum',
    text: 'Fewer than 18 gunas match. Traditionally this match is not advised without a fuller chart reading.',
  },
];

export const MILAN_NOTES = [
  'Guna Milan compares the two Moon positions only. A full match also reads the 7th house, Venus, the dashas and the Navamsa of both charts.',
  'Dosha cancellations follow the commonly used almanac rules; astrologers differ on them, so treat a cancelled dosha as reduced, not removed.',
];
