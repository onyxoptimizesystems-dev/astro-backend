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
  step: 'exalted' | 'home' | 'fist' | 'fallback' | 'none';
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
  /** Acts from the birthday planet's pakka house, not the house it sits in (AS p11, p44–45). */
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
  /** Book remedies for this chart left out for safety or respect (animals, ingestion, cremation grounds…). */
  omitted: number;
  notes: LkNote[];
}

/** P4: a planet's place in the year chart. */
export interface LkYearPlanet {
  planet: GrahaCode;
  birthHouse: number;
  house: number;
  tone: LkTone;
}

/** P4: Lal Kitab varshphal — one year of life (birthday to birthday), from the 120-year table. */
export interface LkVarshphal {
  profileId: string;
  name: string;
  /** Year of life shown, 1–120 (year 1 = birth to first birthday). */
  age: number;
  /** Year of life running today. */
  currentAge: number;
  /** ISO dates "YYYY-MM-DD": this year runs from `from` up to the day before `to`. */
  from: string;
  to: string;
  /** Birth house K → year house `houseMap[K - 1]` (AS p71–73). */
  houseMap: number[];
  planets: LkYearPlanet[];
  houses: { house: number; planets: GrahaCode[] }[];
  /** Planet ruling this year in the 35-year cycle (AS p67). */
  ruler: { planet: GrahaCode; from: number; to: number; text: LkText };
  /** Month the year's effect peaks: the Sun's year-chart house, counted from the birthday (AS p68). */
  peakMonth: { month: number; from: string; to: string; indian: LkText; text: LkText };
  fortune: LkFortune;
  moonChart: { planet: GrahaCode; house: number }[];
  /** Deceit planet(s) of the year (AS p42). */
  deceit: { planets: GrahaCode[]; notes: LkNote[] };
  /** Planets the book says may run a Lal Kitab mahadasha (AS p38–41), shown as a watch, not a verdict. */
  mahadasha: {
    immune: boolean;
    reasons: LkNote[];
    watch: {
      planet: GrahaCode;
      years: number;
      /** Years of life the period covers, and the weaker ones inside it. */
      from: number;
      to: number;
      ages: number[];
      text: LkText;
    }[];
  };
  travel: {
    ketuHouse: number;
    text: LkText;
    avoid: { weekdays: number[]; days: LkText; direction: LkText } | null;
    source: string;
  };
  tithi: LkNote;
  /** Remedies for this year's chart, in the §C order. */
  remedies: { active: LkRemedyPick[]; quick: LkRemedyPick[]; notes: LkNote[] };
  notes: LkNote[];
}

/** P5: one pair of planets sharing a house, read in its good or troubled state. */
export interface LkPairReading {
  planets: [GrahaCode, GrahaCode];
  friendship: 'friend' | 'enemy' | 'equal';
  /** Good when neither planet is troubled in this chart. */
  state: 'good' | 'troubled';
  title: LkText;
  text: LkText;
  /** P5b: the book's line for this pair in this house; falls back to the other side when only that is given. */
  houseLine: { side: 'good' | 'troubled'; text: LkText } | null;
  things: LkText | null;
  source: string;
}

/** P5b: a raj yoga from the book's table that this chart matches in full (AS p351). */
export interface LkRajYoga {
  no: number;
  houses: { house: number; planets: GrahaCode[] }[];
  /** Houses holding all the other planets, when the row asks for it. */
  rest: number[] | null;
}

/** Three or more planets sharing a house, read for that house (AS p325–336). */
export interface LkGroupReading {
  planets: GrahaCode[];
  state: 'good' | 'mixed' | 'troubled';
  lines: LkText[];
  source: string;
}

/** P5: planets sharing one house (AS p257–336). */
export interface LkCombo {
  house: number;
  planets: GrahaCode[];
  /** Empty for two planets, or when the book does not describe the group. */
  groups: LkGroupReading[];
  pairs: LkPairReading[];
  /** Rule for three or more planets together. */
  note: LkText | null;
}

/** P5: Lal Kitab combinations and life areas (marriage, children, wealth, health). */
export interface LkLife {
  profileId: string;
  name: string;
  combos: LkCombo[];
  /** P5b: raj yogas matched; empty for most charts. */
  rajYoga: { matched: LkRajYoga[]; total: number; notes: LkNote[] };
  marriage: {
    /** Years of life (18–45) the yearly chart marks as favourable (AS p392). */
    years: number[];
    lines: LkNote[];
  };
  /** Gentle only: never a child's sex, never a childlessness verdict. */
  children: { lines: LkNote[]; practices: LkText[] };
  wealth: {
    /** Money sources from good planets, strongest first; weight is relative (0–100), not money. */
    sources: { planet: GrahaCode; house: number; source: LkText; weight: number }[];
    work: { planet: GrahaCode; area: LkText }[];
    notes: LkNote[];
  };
  /** Areas to look after for troubled planets — not medical advice. */
  health: {
    areas: { planet: GrahaCode; house: number; area: LkText }[];
    practices: LkText[];
    notes: LkNote[];
  };
  notes: LkNote[];
}

/* ---------- P6 makaan (house / dwelling) ---------- */

export type LkDoorDir = 'east' | 'west' | 'north' | 'south';
/** The eight directions of the home and its centre. */
export type LkSeatDir = 'nw' | 'n' | 'ne' | 'w' | 'c' | 'e' | 'sw' | 's' | 'se';
export type LkPlotShapeKind = 'regular' | 'bulge' | 'armless';

/** Answers about the person's house; every field is optional. */
export interface LkMakaanInput {
  door?: LkDoorDir;
  corners?: number;
  shape?: LkPlotShapeKind;
  beams?: number;
  /** Inner room sizes in the owner's own hand-lengths. */
  rooms?: { length: number; width: number }[];
  /** Ticked checklist codes (see `checklist`). */
  signs?: string[];
}

export interface LkMakaanMeasure {
  length: number;
  width: number;
  /** (length + width) × 3 − 1 */
  value: number;
  remainder: number;
  good: boolean;
  effect: LkText;
}

export interface LkMakaanSeat {
  dir: LkSeatDir;
  place: LkText;
  /** Planet whose fixed seat this is. */
  ruler: GrahaCode;
  /** Chart houses that fall in this part of the home. */
  houses: number[];
  /** What the part suits, where the book says so. */
  suits: LkText | null;
  /** Allowed here although a hostile planet rules them (gold and silver in the south-west). */
  allows: LkText | null;
  /** Planets hostile to the ruler: their things do not belong here. */
  hostile: GrahaCode[];
  /** This chart's planets that fall here. */
  planets: { code: GrahaCode; house: number; tone: LkTone }[];
}

export interface LkMakaanCourtyard {
  house: number;
  planets: GrahaCode[];
  courtyard: number;
  courtyardPlanets: GrahaCode[];
  judges: { code: GrahaCode; house: number; tone: LkTone }[];
  text: LkText;
}

export interface LkMakaan {
  profileId: string;
  name: string;
  /** Saturn's house in the birth chart and what it says about building (AS p420–421). */
  saturn: { house: number; text: LkText; note: LkText; source: string };
  /** Where each occupied chart house sits as you enter the home (AS p419). */
  rooms: { house: number; side: 'right' | 'left'; planets: { code: GrahaCode; tone: LkTone }[] }[];
  roomNote: LkText;
  /** The home as a 3 × 3 plan (north at the top): who sits where (AS p65, p424). */
  seats: LkMakaanSeat[];
  /** What to keep out of which part, for the troubled planets of this chart (AS p65). */
  seatLines: LkNote[];
  /** The courtyard house of each occupied house and the planet that judges it (AS p64–65). */
  courtyards: LkMakaanCourtyard[];
  /** Own built house (house 1) and ancestral house (house 9) planets (AS p64). */
  chartLines: LkNote[];
  checklistSource: string;
  /** The house-signs checklist to show (AS p370–371). */
  checklist: { code: string; planet: GrahaCode; text: LkText }[];
  /** Planets whose signs were ticked, read against the chart. */
  signs: { planet: GrahaCode; house: number; tone: LkTone; signs: LkText[]; text: LkText }[];
  door: { dir: LkDoorDir; rank: number; text: LkText; remedy: LkText | null } | null;
  plot: {
    corners: number | null;
    shape: LkPlotShapeKind;
    good: boolean | null;
    lines: LkText[];
  } | null;
  measures: LkMakaanMeasure[];
  beams: { count: number; remainder: number; text: LkText; direction: LkText } | null;
  practices: { text: LkText; source: string }[];
  notes: LkNote[];
}

/* ---------- P7 chart correction (palm and life) ---------- */

export type LkLifeAnswer = 'good' | 'bad';
export type LkPalmLine = 'fish' | 'crow';

export interface LkCorrectionInput {
  life?: Partial<Record<GrahaCode, LkLifeAnswer>>;
  marks?: string[];
  line?: LkPalmLine;
}

export interface LkCorrectionQuestion {
  planet: GrahaCode;
  /** Relatives and life areas the planet stands for. */
  areas: LkText;
  /** Signs that the planet has turned troubled (AS p55). */
  signs: LkText | null;
}

export interface LkPalmMark {
  code: string;
  name: LkText;
  place: { planet: GrahaCode; houses: number[] }[];
  meaning: LkText;
}

export interface LkCorrectionCheck {
  kind: 'life' | 'mark' | 'line';
  /** Answer or mark code that produced the check. */
  code: string;
  planet: GrahaCode;
  house: number;
  ok: boolean;
}

export interface LkCorrectionCandidate {
  /** Signs the lagna is moved: + later, − earlier, 0 = the birth chart. */
  shift: number;
  matched: number;
  checked: number;
  houses: { planet: GrahaCode; house: number }[];
  checks: LkCorrectionCheck[];
}

export interface LkCorrection {
  source: string;
  questions: LkCorrectionQuestion[];
  marks: LkPalmMark[];
  lines: { code: LkPalmLine; text: LkText }[];
  /** Empty until something is answered. Ordered by shift −3…+3. */
  candidates: LkCorrectionCandidate[];
  best: number | null;
  verdict: LkText | null;
  /** Meanings of the ticked marks. */
  readings: { code: string; name: LkText; meaning: LkText }[];
  notes: LkNote[];
}

/* ---------- P8 mind profile (brain houses) ---------- */

export interface LkMindQuality {
  /** Brain house number, 1–42 (37 is not in the book). */
  no: number;
  house: number;
  planets: GrahaCode[];
  quality: LkText;
  text: LkText;
  /** One of the brain house's own planets sits in that chart house. */
  strong: boolean;
  /** Brain houses 27–42 are results of 1–26. */
  result: boolean;
}

export interface LkMind {
  source: string;
  /** Occupied chart houses, in order, with their brain houses. */
  houses: { house: number; planets: GrahaCode[]; qualities: LkMindQuality[] }[];
  /** Every ★ quality, in brain-house order. */
  strong: LkMindQuality[];
  notes: LkNote[];
}
