/**
 * Lal Kitab grammar tables. Sources: "Lal Kitab" English booklet (LKE) and
 * "Arun Sanhita – Lal Kitab" (AS, Hare Krishna Trust) — page cited per table.
 * Lal Kitab never reads signs: house 1 is always Aries; only the house a planet sits in matters.
 * Kept apart from the Vedic and KP tables on purpose.
 */
import type { GrahaCode } from './jyotish.constant';

export const LK_BOOK = { lke: 'Lal Kitab (English)', as: 'Arun Sanhita – Lal Kitab' } as const;

export type LkHouse = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12;
export const LK_HOUSES: LkHouse[] = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];

export interface LkPlanetInfo {
  /** Fixed homes (pakka ghar), AS p6, p14. */
  pakka: number[];
  /** Houses of the signs it rules, AS p14 (Rahu and Ketu per its note on 12 and 6). */
  own: number[];
  /** Exalted / debilitated houses, AS p14. */
  uchch: number[];
  neech: number[];
  /** Houses where the planet alone and unaspected is usually good / bad, AS p55. */
  good: number[];
  bad: number[];
  /** Friends / enemies / equals, AS p7. */
  friends: GrahaCode[];
  enemies: GrahaCode[];
  gender: 'male' | 'female' | 'neuter';
  sinful: boolean;
  /** Age at which the planet matures (years), AS p8–9, p27. */
  age: number;
  /** Event that wakes the planet when it sleeps, AS p27. */
  wakeEn: string;
  wakeHi: string;
}

/** Strength order, strongest first (AS p9–10). Also the tie-break order everywhere. */
export const LK_STRENGTH: GrahaCode[] = ['Su', 'Mo', 'Ve', 'Ju', 'Ma', 'Me', 'Sa', 'Ra', 'Ke'];

export const LK_PLANETS: Record<GrahaCode, LkPlanetInfo> = {
  Ju: {
    pakka: [2, 5, 9, 11, 12],
    own: [9, 12],
    uchch: [4],
    neech: [10],
    // AS p55 leaves 11 out; it is a pakka house, so it counts as good.
    good: [1, 2, 3, 4, 5, 8, 9, 11, 12],
    bad: [6, 7, 10],
    friends: ['Su', 'Ma', 'Mo'],
    enemies: ['Ve', 'Me'],
    gender: 'male',
    sinful: false,
    age: 16,
    wakeEn: 'starting a business, or after age 16',
    wakeHi: 'कारोबार शुरू करने पर या 16 साल के बाद',
  },
  Su: {
    pakka: [1],
    own: [5],
    uchch: [1],
    neech: [7],
    good: [1, 2, 3, 4, 5, 8, 9, 11, 12],
    bad: [6, 7, 10],
    friends: ['Ju', 'Ma', 'Mo'],
    enemies: ['Ve', 'Sa', 'Ra'],
    gender: 'male',
    sinful: false,
    age: 22,
    wakeEn: 'a government job, or after age 22',
    wakeHi: 'सरकारी नौकरी मिलने पर या 22 साल के बाद',
  },
  Mo: {
    pakka: [4],
    own: [4],
    uchch: [2],
    neech: [8],
    good: [1, 2, 3, 4, 5, 7, 9],
    bad: [6, 8, 10, 11, 12],
    friends: ['Su', 'Me'],
    enemies: ['Ke'],
    gender: 'female',
    sinful: false,
    age: 24,
    wakeEn: 'education, or after age 24',
    wakeHi: 'पढ़ाई के साथ या 24 साल के बाद',
  },
  Ve: {
    pakka: [7],
    own: [2, 7],
    uchch: [12],
    neech: [6],
    good: [2, 3, 4, 5, 7, 8, 10, 11, 12],
    bad: [1, 6, 9],
    friends: ['Sa', 'Me', 'Ke'],
    enemies: ['Su', 'Mo', 'Ra'],
    gender: 'female',
    sinful: false,
    age: 25,
    wakeEn: 'marriage, or after age 25',
    wakeHi: 'विवाह के बाद या 25 साल के बाद',
  },
  Ma: {
    pakka: [3, 8],
    own: [1, 8],
    uchch: [10],
    neech: [4],
    good: [1, 2, 3, 5, 6, 7, 9, 10, 11, 12],
    bad: [4, 8],
    friends: ['Su', 'Mo', 'Ju'],
    enemies: ['Me', 'Ke'],
    gender: 'male',
    sinful: false,
    age: 28,
    wakeEn: 'marriage (with the wife), or after age 28',
    wakeHi: 'पत्नी के आने पर या 28 साल के बाद',
  },
  Me: {
    pakka: [7],
    own: [3, 6],
    uchch: [6],
    neech: [12],
    good: [1, 2, 4, 5, 6, 7],
    bad: [3, 8, 9, 10, 11, 12],
    friends: ['Ve', 'Su', 'Ra'],
    enemies: ['Mo'],
    gender: 'neuter',
    sinful: false,
    age: 34,
    wakeEn: "business, or a sister's or daughter's marriage, or after age 34",
    wakeHi: 'कारोबार, बहन/बेटी की शादी या 34 साल के बाद',
  },
  Sa: {
    pakka: [8, 10],
    own: [10, 11],
    uchch: [7],
    neech: [1],
    good: [2, 3, 7, 8, 9, 10, 11, 12],
    bad: [1, 4, 5, 6],
    friends: ['Me', 'Ve', 'Ra'],
    enemies: ['Su', 'Mo', 'Ma'],
    gender: 'neuter',
    sinful: true,
    age: 36,
    wakeEn: 'building or buying a house, or after age 36',
    wakeHi: 'मकान बनाने/लेने पर या 36 साल के बाद',
  },
  Ra: {
    pakka: [12],
    own: [12],
    uchch: [3, 6],
    neech: [9, 12],
    good: [3, 4, 6],
    bad: [1, 2, 5, 7, 8, 9, 10, 11, 12],
    friends: ['Me', 'Sa', 'Ke'],
    enemies: ['Su', 'Ve', 'Ma'],
    gender: 'neuter',
    sinful: true,
    age: 42,
    wakeEn: 'ties with the in-laws, or after age 42',
    wakeHi: 'ससुराल से संबंध पर या 42 साल के बाद',
  },
  Ke: {
    pakka: [6],
    own: [6],
    uchch: [9, 12],
    neech: [3, 6],
    good: [1, 2, 7, 9, 10, 11, 12],
    bad: [3, 4, 5, 6, 8],
    friends: ['Ve', 'Ra'],
    enemies: ['Mo', 'Ma'],
    gender: 'neuter',
    sinful: true,
    age: 48,
    wakeEn: 'the birth of a son, or after age 48',
    wakeHi: 'पुत्र के जन्म पर या 48 साल के बाद',
  },
};

export const LK_PLANET_NAMES: Record<GrahaCode, { en: string; hi: string }> = {
  Su: { en: 'Sun', hi: 'सूर्य' },
  Mo: { en: 'Moon', hi: 'चंद्र' },
  Ma: { en: 'Mars', hi: 'मंगल' },
  Me: { en: 'Mercury', hi: 'बुध' },
  Ju: { en: 'Jupiter', hi: 'बृहस्पति' },
  Ve: { en: 'Venus', hi: 'शुक्र' },
  Sa: { en: 'Saturn', hi: 'शनि' },
  Ra: { en: 'Rahu', hi: 'राहु' },
  Ke: { en: 'Ketu', hi: 'केतु' },
};

/** Per house: karak (pakka) planets and the planet that wakes the house (AS p14, p26). */
export const LK_HOUSE_INFO: Record<number, { karak: GrahaCode[]; waker: GrahaCode }> = {
  1: { karak: ['Su'], waker: 'Ma' },
  2: { karak: ['Ju'], waker: 'Mo' },
  3: { karak: ['Ma'], waker: 'Me' },
  4: { karak: ['Mo'], waker: 'Mo' },
  5: { karak: ['Ju'], waker: 'Su' },
  6: { karak: ['Ke'], waker: 'Ra' },
  7: { karak: ['Ve', 'Me'], waker: 'Ve' },
  8: { karak: ['Ma', 'Sa', 'Mo'], waker: 'Mo' },
  9: { karak: ['Ju'], waker: 'Ju' },
  10: { karak: ['Sa'], waker: 'Sa' },
  11: { karak: ['Ju'], waker: 'Ju' },
  12: { karak: ['Ju', 'Ra'], waker: 'Ke' },
};

/** Aspect strengths (drishti), AS p27–29, p63: earlier houses look at later ones; 8 looks back at 2. */
export const LK_DRISHTI: { from: number; to: number; pct: 100 | 50 | 25 }[] = [
  { from: 1, to: 7, pct: 100 },
  { from: 4, to: 10, pct: 100 },
  { from: 3, to: 9, pct: 50 },
  { from: 3, to: 11, pct: 50 },
  { from: 5, to: 9, pct: 50 },
  { from: 2, to: 6, pct: 25 },
  { from: 6, to: 12, pct: 25 },
  { from: 8, to: 2, pct: 25 },
];

export type LkRelationKind =
  'help' | 'ordinary' | 'takkar' | 'buniyad' | 'dhokha' | 'wall' | 'sudden';

export const LK_RELATION_KINDS: LkRelationKind[] = [
  'help',
  'ordinary',
  'takkar',
  'buniyad',
  'dhokha',
  'wall',
  'sudden',
];

/**
 * House-to-house relations, the "अ" rows of the AS p31 table: from each house, which houses it
 * helps (5th), meets ordinarily (7th), clashes with (8th), founds (9th), deceives (10th),
 * shares a wall with, and strikes suddenly.
 */
export const LK_HOUSE_RELATIONS: Record<number, Record<LkRelationKind, number[]>> = {
  1: {
    help: [5],
    ordinary: [7],
    takkar: [8],
    buniyad: [9],
    dhokha: [10],
    wall: [2, 4],
    sudden: [3, 7, 11],
  },
  2: { help: [6], ordinary: [8], takkar: [9], buniyad: [10], dhokha: [11], wall: [3], sudden: [4] },
  3: {
    help: [7],
    ordinary: [9],
    takkar: [10],
    buniyad: [11],
    dhokha: [12],
    wall: [4],
    sudden: [1],
  },
  4: {
    help: [8],
    ordinary: [10],
    takkar: [11],
    buniyad: [12],
    dhokha: [1],
    wall: [5, 7],
    sudden: [10, 6, 2],
  },
  5: { help: [9], ordinary: [11], takkar: [12], buniyad: [1], dhokha: [2], wall: [6], sudden: [7] },
  6: { help: [10], ordinary: [12], takkar: [1], buniyad: [2], dhokha: [3], wall: [7], sudden: [4] },
  7: {
    help: [11],
    ordinary: [1],
    takkar: [2],
    buniyad: [3],
    dhokha: [4],
    wall: [8, 10],
    sudden: [1, 5, 9],
  },
  8: { help: [12], ordinary: [2], takkar: [3], buniyad: [4], dhokha: [5], wall: [9], sudden: [10] },
  9: { help: [1], ordinary: [3], takkar: [4], buniyad: [5], dhokha: [6], wall: [10], sudden: [7] },
  10: {
    help: [2],
    ordinary: [4],
    takkar: [5],
    buniyad: [6],
    dhokha: [7],
    wall: [11, 1],
    sudden: [4, 8, 12],
  },
  11: { help: [3], ordinary: [5], takkar: [6], buniyad: [7], dhokha: [8], wall: [12], sudden: [1] },
  12: { help: [4], ordinary: [6], takkar: [7], buniyad: [8], dhokha: [9], wall: [1], sudden: [10] },
};

export const LK_RELATION_TEXT: Record<LkRelationKind, { en: string; hi: string }> = {
  help: { en: 'mutual help', hi: 'आपसी मदद' },
  ordinary: { en: 'ordinary', hi: 'आम हालत' },
  takkar: { en: 'clash (strikes the root)', hi: 'टकराव (जड़ पर चोट)' },
  buniyad: { en: 'foundation', hi: 'बुनियाद' },
  dhokha: { en: 'deceit', hi: 'धोखा' },
  wall: { en: 'shared wall', hi: 'साझी दीवार' },
  sudden: { en: 'sudden hit', hi: 'अचानक चोट' },
};

/** Masnui (artificial) planets: two planets together act as a third (AS p6, p49–50). */
export const LK_MASNUI: {
  of: [GrahaCode, GrahaCode];
  acts: GrahaCode;
  noteEn: string;
  noteHi: string;
}[] = [
  { of: ['Su', 'Ve'], acts: 'Ju', noteEn: 'Jupiter (childbirth)', noteHi: 'बृहस्पति (संतान जन्म)' },
  { of: ['Me', 'Ve'], acts: 'Su', noteEn: 'Sun (health)', noteHi: 'सूर्य (सेहत)' },
  { of: ['Su', 'Ju'], acts: 'Mo', noteEn: 'Moon (parents)', noteHi: 'चंद्र (माता-पिता)' },
  { of: ['Ra', 'Ke'], acts: 'Ve', noteEn: 'Venus (worldly comfort)', noteHi: 'शुक्र (संसारी सुख)' },
  { of: ['Su', 'Me'], acts: 'Ma', noteEn: 'Mars, good (children)', noteHi: 'मंगल नेक (संतान)' },
  { of: ['Su', 'Sa'], acts: 'Ma', noteEn: 'Mars, bad', noteHi: 'मंगल बद' },
  { of: ['Ju', 'Ra'], acts: 'Me', noteEn: 'Mercury (honour)', noteHi: 'बुध (इज़्ज़त)' },
  { of: ['Ju', 'Ve'], acts: 'Sa', noteEn: 'Saturn, Ketu-like', noteHi: 'शनि (केतु स्वभाव)' },
  { of: ['Ma', 'Me'], acts: 'Sa', noteEn: 'Saturn, Rahu-like', noteHi: 'शनि (राहु स्वभाव)' },
  { of: ['Ma', 'Sa'], acts: 'Ra', noteEn: 'Rahu, exalted', noteHi: 'राहु उच्च' },
  { of: ['Ve', 'Sa'], acts: 'Ke', noteEn: 'Ketu, exalted', noteHi: 'केतु उच्च' },
  { of: ['Mo', 'Sa'], acts: 'Ke', noteEn: 'Ketu, debilitated', noteHi: 'केतु नीच' },
];

/**
 * First kind of rin pitri (AS p34): a planet in house 9 while Mercury sits in one of its root
 * houses. The table's "3–6" row is left out: it is Mercury's own pair and can never occur.
 */
export const LK_RIN_PITRI_MERCURY: Partial<Record<GrahaCode, number[]>> = {
  Ju: [12],
  Su: [5],
  Mo: [4],
  Ve: [2, 7],
  Ma: [1, 8],
  Sa: [10, 11],
  Ra: [12],
  Ke: [6],
};

/**
 * Second kind of rin pitri (ancestral debt) triggers (AS p33–35): the planet's root houses hold one of the
 * listed planets. Birth chart only.
 */
export const LK_RIN_PITRI: {
  planet: GrahaCode;
  houses: number[];
  by: GrahaCode[];
  /** No debt while the planet itself sits in one of these (AS p34 table, "बाहर हो"). */
  outside: number[];
  en: string;
  hi: string;
}[] = [
  {
    planet: 'Ju',
    houses: [2, 5, 9, 12],
    by: ['Ve', 'Me', 'Ra'],
    outside: [2, 3, 5, 6, 9, 12],
    en: 'Ancestral debt (pitri rin)',
    hi: 'पितृ ऋण',
  },
  {
    planet: 'Su',
    houses: [5],
    by: ['Ve', 'Sa', 'Ra', 'Ke'],
    outside: [1, 11],
    en: 'Debt of self',
    hi: 'स्वयं ऋण',
  },
  { planet: 'Mo', houses: [4], by: ['Ke'], outside: [4], en: "Mother's debt", hi: 'मातृ ऋण' },
  {
    planet: 'Ve',
    houses: [2, 7],
    by: ['Su', 'Mo', 'Ra'],
    outside: [1, 8],
    en: "Wife's debt",
    hi: 'स्त्री ऋण',
  },
  {
    planet: 'Ma',
    houses: [1, 8],
    by: ['Me', 'Ke'],
    outside: [7],
    en: "Relatives' debt",
    hi: 'रिश्तेदारी ऋण',
  },
  {
    planet: 'Me',
    houses: [3, 6],
    by: ['Mo'],
    outside: [2, 12],
    en: 'Sister / daughter debt',
    hi: 'बहन/बेटी ऋण',
  },
  {
    planet: 'Sa',
    houses: [10, 11],
    by: ['Su', 'Mo', 'Ma'],
    outside: [3, 4],
    en: 'Debt of cruelty',
    hi: 'निर्दयता ऋण',
  },
  {
    planet: 'Ra',
    houses: [12],
    by: ['Su', 'Ve', 'Ma'],
    outside: [6],
    en: "Unborn's debt",
    hi: 'अजन्मे का ऋण',
  },
  {
    planet: 'Ke',
    houses: [6],
    by: ['Mo', 'Ma'],
    outside: [2],
    en: 'Debt of the dog (natural debt)',
    hi: 'कुत्ते का ऋण',
  },
];

/** Special effects (AS p54): a placement makes another planet exalted or ruins it. */
export const LK_SPECIAL_EFFECTS: {
  planet: GrahaCode;
  house: number;
  target: GrahaCode;
  effect: 'exalts' | 'ruins';
  /** Effect is cancelled when this planet sits in this house. */
  unless?: { planet: GrahaCode; house: number };
}[] = [
  { planet: 'Ke', house: 1, target: 'Su', effect: 'exalts' },
  { planet: 'Ma', house: 6, target: 'Su', effect: 'exalts' },
  { planet: 'Ma', house: 6, target: 'Ke', effect: 'ruins' },
  { planet: 'Me', house: 2, target: 'Ju', effect: 'ruins' },
  { planet: 'Me', house: 4, target: 'Mo', effect: 'ruins' },
  { planet: 'Ra', house: 11, target: 'Ju', effect: 'ruins' },
  { planet: 'Ke', house: 11, target: 'Mo', effect: 'ruins', unless: { planet: 'Me', house: 9 } },
  { planet: 'Mo', house: 12, target: 'Ke', effect: 'ruins' },
  { planet: 'Ra', house: 1, target: 'Su', effect: 'ruins' },
];

/** Who takes the harm when a planet is troubled ("bali ka bakra", AS p12). Shown softly. */
export const LK_SCAPEGOAT: Record<GrahaCode, GrahaCode[]> = {
  Sa: ['Ra', 'Ke'],
  Ra: ['Ve'],
  Ke: ['Ve'],
  Me: ['Ve'],
  Ma: ['Ke'],
  Ve: ['Mo'],
  Ju: ['Ke'],
  Su: ['Ke'],
  Mo: ['Ju', 'Su', 'Ma'],
};

/** Relatives / life areas each planet stands for (AS p50, p66) — used to soften harm wording. */
export const LK_PLANET_RELATIVE: Record<GrahaCode, { en: string; hi: string }> = {
  Ju: { en: 'father, grandfather, teachers', hi: 'पिता, दादा, गुरु' },
  Su: { en: 'self, government, father', hi: 'स्वयं, सरकार, पिता' },
  Mo: { en: 'mother, mother-like women', hi: 'माता, माँ समान स्त्रियाँ' },
  Ve: { en: 'spouse, household comfort', hi: 'जीवनसाथी, गृहस्थ सुख' },
  Ma: { en: 'brothers, courage', hi: 'भाई, हिम्मत' },
  Me: { en: 'sister, daughter, aunts, speech', hi: 'बहन, बेटी, बुआ, वाणी' },
  Sa: { en: 'work, house, machines', hi: 'काम, मकान, मशीनें' },
  Ra: { en: 'in-laws, sudden events', hi: 'ससुराल, अचानक घटनाएँ' },
  Ke: { en: 'son, travel, dogs', hi: 'पुत्र, यात्रा, कुत्ते' },
};

/** Weekday of birth → birthday planet (AS p11). Index 0 = Sunday. */
export const LK_WEEKDAY_PLANET: GrahaCode[] = ['Su', 'Mo', 'Ma', 'Me', 'Ju', 'Ve', 'Sa'];
/**
 * The one pakka house of each birthday planet, from the AS p11 table made for this rule. The
 * birth-time planet acts from here, wherever the birthday planet sits. Index 0 = Sunday.
 */
export const LK_WEEKDAY_HOUSE: number[] = [1, 4, 3, 7, 9, 7, 10];

/**
 * Daytime hours of the birth-time planet, in minutes of the local day (AS p7). The book leaves
 * 3–4 pm unnamed; it goes to Mercury, whose table entry is "4 pm" (owner's decision, 12 Dec 2026).
 * Ketu, Jupiter, Rahu and Saturn follow the Sun: see `birthTimePlanet`.
 */
export const LK_DAY_HOURS: { until: number; planet: GrahaCode }[] = [
  { until: 8 * 60, planet: 'Ju' },
  { until: 10 * 60, planet: 'Su' },
  { until: 11 * 60, planet: 'Mo' },
  { until: 13 * 60, planet: 'Ma' },
  { until: 15 * 60, planet: 'Ve' },
  { until: 18 * 60, planet: 'Me' },
];
/** Ketu's time starts this long before sunrise (AS p7). */
export const LK_DAWN_MINUTES = 120;
/** Saturn's night starts when the stars are out (AS p7); taken as 2 ghati after sunset. */
export const LK_DUSK_MINUTES = 48;

/** Closed fist (band mutthi): treasure brought from birth (AS p63, p388). */
export const LK_FIST = [1, 4, 7, 10];
/** Fortune fallback order when the fist is empty (AS p389–390). */
export const LK_FORTUNE_FALLBACK = [9, 3, 11, 6, 12, 8];

/** Minor (nabalig) chart: house whose planet rules each year 1–12 (AS p13). */
export const LK_MINOR_YEAR_HOUSE = [7, 4, 9, 10, 11, 3, 2, 5, 6, 12, 1, 8];
