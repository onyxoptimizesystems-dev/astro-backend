import { GrahaCode, LkRelationKind } from '../constants';

/** Bilingual note with its book source. */
export interface LkNote {
  code: string;
  en: string;
  hi: string;
  /** "AS p54", "LKE p3" … */
  source: string;
}

/** Overall tone of a planet's placement before remedies. */
export type LkTone = 'good' | 'bad' | 'mixed';

export interface LkPlanet {
  code: GrahaCode;
  house: number;
  /** Planets sharing the house. */
  with: GrahaCode[];
  pakka: boolean;
  uchch: boolean;
  neech: boolean;
  /** House is in the planet's usual good / bad list (AS p55). */
  goodHouse: boolean;
  /** Fixed result (grahphal) — not changed by remedies; otherwise rashiphal (remediable). */
  grahphal: boolean;
  /** No enemy shares the house or aspects it (kayam = steady). */
  kayam: boolean;
  /** Its sight falls only on empty houses. */
  sleeping: boolean;
  /** An enemy sits in one of its pakka houses → it spoils the house it occupies (LKE p3). */
  enemyInPakka: GrahaCode[];
  /** Exalted / ruined by a special placement elsewhere (AS p54). */
  exaltedBy: GrahaCode[];
  ruinedBy: GrahaCode[];
  tone: LkTone;
  reasons: LkNote[];
  /** Age the planet matures, and what wakes it if asleep. */
  age: number;
  wakeEn: string;
  wakeHi: string;
}

export interface LkHouseState {
  house: number;
  planets: GrahaCode[];
  karak: GrahaCode[];
  waker: GrahaCode;
  /** No planet and no aspect falls on it. */
  sleeping: boolean;
  /** Planets of other houses that aspect it, with strength. */
  aspectedBy: { planet: GrahaCode; from: number; pct: number }[];
}

export interface LkAspect {
  from: number;
  to: number;
  pct: number;
  planets: GrahaCode[];
  targets: GrahaCode[];
}

/** Relation from one planet to a planet in another house, per the AS p31 table. */
export interface LkRelation {
  from: GrahaCode;
  fromHouse: number;
  to: GrahaCode;
  toHouse: number;
  kinds: LkRelationKind[];
  friendship: 'friend' | 'enemy' | 'equal';
}

export interface LkMasnui {
  of: [GrahaCode, GrahaCode];
  house: number;
  acts: GrahaCode;
  en: string;
  hi: string;
}

export interface LkRinPitri {
  planet: GrahaCode;
  house: number;
  by: GrahaCode[];
  en: string;
  hi: string;
  source: string;
}

export interface LkFortune {
  planet: GrahaCode | null;
  house: number | null;
  /** Which step of the AS p389–390 order picked it. */
  step: 'jupiter-saturn' | 'exalted' | 'fist' | 'fallback' | 'none';
  en: string;
  hi: string;
}

export interface LkChart {
  profileId: string;
  name: string;
  /** Planets by Lal Kitab house (house 1 = Aries; signs ignored). */
  houses: LkHouseState[];
  planets: LkPlanet[];
  aspects: LkAspect[];
  relations: LkRelation[];
  masnui: LkMasnui[];
  mars: { kind: 'nek' | 'bad'; reasons: LkNote[] };
  /** Planets in each other's pakka ghar. */
  sathi: [GrahaCode, GrahaCode][];
  /** Friends set against each other by a shared enemy in the same house. */
  binmukabil: { pair: [GrahaCode, GrahaCode]; enemy: GrahaCode }[];
  /** Enemy pairs: the earlier-house planet acts on the later one (AS p32). */
  earlierLater: {
    earlier: GrahaCode;
    later: GrahaCode;
    earlierHouse: number;
    laterHouse: number;
  }[];
  /** Who feels the harm of a troubled planet (shown softly). */
  scapegoats: { planet: GrahaCode; passesTo: GrahaCode[] }[];
  chartKinds: LkNote[];
  eclipses: LkNote[];
  houseGroups: LkNote[];
  emptyHouseRules: LkNote[];
  rinPitri: LkRinPitri[];
  fist: { planets: GrahaCode[]; empty: boolean };
  fortune: { birth: LkFortune; moonChart: LkFortune };
  /** Moon chart: Moon's house becomes house 1 (AS p39). */
  moonChart: { planet: GrahaCode; house: number }[];
  birthday: { planet: GrahaCode; weekday: number };
  birthTime: { planet: GrahaCode; actsFromHouse: number };
  /** Minor chart: planet-ruling house for each year 1–12, when the chart is minor. */
  minorYears: { year: number; house: number; planets: GrahaCode[] }[] | null;
  notes: LkNote[];
}

/** Bilingual text (prediction output). */
export interface LkText {
  en: string;
  hi: string;
}

/** P2 Grah phal: one planet's reading in its house. */
export interface LkGrahPhal {
  code: GrahaCode;
  house: number;
  tone: LkTone;
  /** Fixed result (grahphal); otherwise remediable. */
  fixed: boolean;
  title: LkText;
  /** The variant that applies (good, or troubled). */
  text: LkText;
  /** For a mixed planet, the other variant ("if troubled"). */
  alt: LkText | null;
  source: string;
  /** What adjusts the house text: sleep, aspects, masnui, sathi, enemies, fortune. */
  notes: LkNote[];
  timing: LkText;
  relatives: LkText;
  things: LkText;
  trades: LkText;
}

/** P2 Khana phal: one house's reading. */
export interface LkKhanaPhal {
  house: number;
  planets: GrahaCode[];
  karak: GrahaCode[];
  waker: GrahaCode;
  sleeping: boolean;
  lines: LkNote[];
}

export interface LkPredictions {
  profileId: string;
  name: string;
  /** Kundali saar: the chart in a few lines. */
  saar: LkNote[];
  grahPhal: LkGrahPhal[];
  khanaPhal: LkKhanaPhal[];
  kismat: LkNote[];
  dhokha: LkNote[];
  soya: LkNote[];
  drishti: LkNote[];
  notes: LkNote[];
}

/** P3: one remedy suggested for the chart (a planet × house set, a combination, or a quick remedy). */
export interface LkRemedyPick {
  /** Catalogue code, e.g. "cell-Sa-7", "pair-Ju-Ra", "quick-Sa". */
  code: string;
  planets: GrahaCode[];
  house: number | null;
  /** §C order: wake a sleeper → enemy in its house → sinful planets → other troubled → Mercury last. */
  step: 'wake' | 'enemy' | 'sinful' | 'troubled' | 'mercury' | 'combo' | 'quick';
  title: LkText;
  steps: { en: string[]; hi: string[] };
  reason: LkText;
  /** Days to keep it up (40–43); 1 for one-day family remedies. */
  days: number;
  source: string;
}

/** P3: an ancestral debt found in the chart, with its whole-family remedy. */
export interface LkRinRemedy {
  planet: GrahaCode;
  house: number;
  by: GrahaCode[];
  debt: LkText;
  steps: { en: string[]; hi: string[] };
  source: string;
}

export interface LkRemedies {
  profileId: string;
  name: string;
  /** How to do remedies: one at a time, 40–43 days, sunrise to sunset… */
  rules: LkNote[];
  /** At most 3, in §C order. Start with the first. */
  active: LkRemedyPick[];
  /** Further remedies, for after the active ones. */
  more: LkRemedyPick[];
  /** Remedies for planets sharing a house. */
  combos: LkRemedyPick[];
  /** Quick remedies (effect in hours) and signs a planet has turned bad. */
  quick: LkRemedyPick[];
  donts: LkNote[];
  rinPitri: LkRinRemedy[];
  marriage: LkNote[];
  forEveryone: { en: string[]; hi: string[] };
  /** Catalogue lines for this chart held back until the owner decides (plan §H0). */
  heldForReview: number;
  notes: LkNote[];
}
