import type { ChartCode, GrahaCode } from '../../astrology/constants';
import type { Panchang } from '../../astrology/interfaces/birth-details.interface';
import type { ChartView, Dignity, PlanetPosition } from '../../astrology/interfaces/kundali.interface';
import type { RuleSource } from '../../../shared/rule-engine/rule-engine.types';
import type { TajakaAspectName, TajakaNature } from '../constants';

// ── Chart ────────────────────────────────────────────────────

export type LagnaSource = 'time' | 'number' | 'letter';

/** One graha in the prashna chart, with what the Tajaka and house engines need. */
export interface PrashnaGraha {
  code: GrahaCode;
  /** Sidereal (Lahiri) longitude, 0–360°. */
  longitude: number;
  /** 1 = Mesha … 12 = Meena. */
  sign: number;
  /** Degrees inside the sign, 0–30. */
  degree: number;
  /** Degrees per day; negative = retrograde. */
  speed: number;
  retrograde: boolean;
  combust: boolean;
  dignity: Dignity;
  /** Whole-sign house from the prashna lagna. */
  house: number;
}

export interface PrashnaChart {
  utcMs: number;
  latitude: number;
  longitude: number;
  timeZone: string;
  /** Sidereal ascendant longitude and its sign. */
  ascendant: number;
  ascSign: number;
  /** Where the lagna came from: the moment (default), a number 1–108 or a first letter (P4). */
  lagnaSource: LagnaSource;
  /** The number or letter given, when the lagna came from one. */
  lagnaInput: string | null;
  grahas: Record<GrahaCode, PrashnaGraha>;
  /** Lagna + grahas, the same rows the birth chart uses (for the table). */
  positions: PlanetPosition[];
  d1: ChartView;
  d9: ChartView;
  panchang: Panchang;
  /** Lord of the planetary hour (kaal hora) at the moment of asking. */
  hora: GrahaCode;
  /** Gulika (Saturn's part of the day or night), null where the Sun does not rise or set. */
  gulika: { longitude: number; sign: number; house: number } | null;
  /** Between sunrise and sunset. */
  isDay: boolean;
  /** Moon ahead of the Sun by less than 180° (Shukla paksha). */
  moonWaxing: boolean;
}

// ── Pieces of the reading ────────────────────────────────────

export type ReasonEffect = 'supports' | 'opposes' | 'neutral';

export interface PrashnaReason {
  ruleCode: string;
  text: string;
  textHi: string | null;
  effect: ReasonEffect;
  source: RuleSource;
}

export type TajakaYogaCode =
  | 'ITHASALA'
  | 'POORNA_ITHASALA'
  | 'EASARAPHA'
  | 'NAKTA'
  | 'YAMAYA'
  | 'KAMBOOLA'
  | 'DURDHURA';

export interface TajakaYoga {
  code: TajakaYogaCode;
  name: string;
  nameHi: string;
  /** Planets taking part; the first two are the ones being connected. */
  planets: ChartCode[];
  aspect: TajakaAspectName | null;
  nature: TajakaNature | null;
  /** Degrees still to go (applying) or already past (separating). */
  orb: number | null;
  /** Kamboola grade, e.g. "Uttama". */
  grade: string | null;
  effect: ReasonEffect;
  text: string;
  textHi: string;
  source: RuleSource;
}

export interface HouseFactor {
  text: string;
  textHi: string;
  points: number;
}

export interface HouseScore {
  house: number;
  /** 0..100 */
  score: number;
  label: 'strong' | 'moderate' | 'weak';
  factors: HouseFactor[];
  source: RuleSource;
}

export interface SuccessScale {
  /** 25 / 50 / 75 / 100 */
  percent: number;
  text: string;
  textHi: string;
  source: RuleSource;
}

export interface QuerentState {
  planet: GrahaCode;
  dignity: Dignity;
  combust: boolean;
  text: string;
  textHi: string;
  source: RuleSource;
}

export interface AskTimeNote {
  codes: string[];
  text: string;
  textHi: string;
  /** One line per reason found. */
  items: { code: string; text: string; textHi: string }[];
  source: RuleSource;
}

export interface PrashnaTiming {
  /** YYYY-MM-DD */
  from: string;
  to: string;
  methods: string[];
  text: string;
  textHi: string;
}

export interface Disclaimer {
  code: string;
  text: string;
  textHi: string;
}

/**
 * The aroodha (the sign the querent is drawn to, PKV p.105-107). The user may choose one; without
 * it the Moon's sign stands in, as PKV allows, and the answer says so. The aroodha-only overlays
 * (sutra, week check) run only for a chosen sign.
 */
export interface Aroodha {
  sign: number;
  signName: string;
  source: 'moon' | 'chosen';
}

/** One row of a category panel, e.g. "Direction: North-east". */
export interface InsightItem {
  code: string;
  label: string;
  labelHi: string;
  value: string;
  valueHi: string;
  text: string;
  textHi: string;
  source: RuleSource;
}

/** Extra answers for one category: where to look, how they travel, which approach, when. */
export interface CategoryInsight {
  title: string;
  titleHi: string;
  items: InsightItem[];
  note: string | null;
  noteHi: string | null;
}

/** The querent's own birth sign (Moon sign), from their saved profile, if any. */
export interface NatalContext {
  moonSign: number | null;
  /** 0..26 — the birth nakshatra, for the nakshatra sutra (PKV p.150). */
  moonNakshatra: number | null;
}

/** The optional inputs (P4, P5), as the reading needs them. */
export interface PrashnaInputs {
  /** 1..12, the sign the querent chose; absent = the Moon's sign stands in. */
  aroodhaSign?: number;
  /** Ritual mode: three numbers 1–8 (left, middle, right heap). */
  ashtamangala?: number[];
}

/** Who may come by soon, from the lord of the hour (PKV p.175). */
export interface HoraVisitor {
  planet: GrahaCode;
  text: string;
  textHi: string;
  source: RuleSource;
}

export type Verdict = 'yes' | 'no' | 'delayed' | 'mixed';

/** Chart block of the answer: enough to draw the chart and the planet table. */
export interface PrashnaChartView {
  lagna: string;
  moonSign: string;
  moonNakshatra: string;
  hora: string;
  ascendantDegree: string;
  d1: ChartView;
  d9: ChartView;
  planets: PlanetPosition[];
  panchang: Pick<Panchang, 'vara' | 'tithi' | 'nakshatra' | 'yoga' | 'karana' | 'paksha'>;
  gulikaSign: number | null;
  signType: 'movable' | 'fixed' | 'dual';
  /** urdhvamukha = rising, adhomukha = falling, tiryakmukha = sideways. */
  lagnaFacing: 'rising' | 'falling' | 'sideways';
  /** Where the lagna came from (answers saved before P4 are 'time'). */
  lagnaSource: LagnaSource;
  lagnaInput: string | null;
}

/** Everything computed for one question (stored with it). */
export interface PrashnaReading {
  verdict: Verdict;
  /** "Chart support" for the matter, 0..100. */
  confidence: number;
  summary: string;
  summaryHi: string;
  significators: { lagnaLord: GrahaCode; karyesha: GrahaCode; house: number };
  chart: PrashnaChartView;
  yogas: TajakaYoga[];
  houseScore: HouseScore;
  successScale: SuccessScale;
  querentState: QuerentState;
  askTimeNote: AskTimeNote | null;
  timing: PrashnaTiming | null;
  aroodha: Aroodha;
  /** Category panel (lost item, missing person, marriage, dispute, health); null for the others. */
  insight: CategoryInsight | null;
  /** Last week and the coming week by weekday (PKV p.118-120); only when the user chose an aroodha. */
  weekCheck: CategoryInsight | null;
  /** Ritual mode (ashtamangala), only when the user cast the three numbers. */
  ashtamangala: CategoryInsight | null;
  /** Who may come by soon (answers saved before P5 have none). */
  horaVisitor: HoraVisitor | null;
  reasons: PrashnaReason[];
  disclaimers: Disclaimer[];
}

/** The API answer, as the app shows it. Answers saved before P2 have no aroodha. */
export interface PrashnaAnswer extends Omit<PrashnaReading, 'significators' | 'aroodha'> {
  aroodha: Aroodha | null;
  id: string;
  categoryId: string;
  categoryTitle: string;
  categoryTitleHi: string;
  question: string;
  askedAt: string;
  location: string;
  locationSource: 'device' | 'profile';
  status: 'ready';
}

// ── Categories and excluded topics (static data) ─────────────

/** Another pair of house lords whose applying link the books also accept for this question. */
export interface AlternateLink {
  houses: [number, number];
  text: string;
  textHi: string;
  source: RuleSource;
}

export interface PrashnaCategory {
  id: string;
  title: string;
  titleHi: string;
  /** House the question is judged from (karya bhava). */
  karyaBhava: number;
  /** Other houses the books also read for this question. */
  relatedHouses: number[];
  examples: string[];
  examplesHi: string[];
  /** Disclaimer code added to every answer in this category, if any. */
  topicNote: string | null;
  /** Read when the lagna lord and the karyesha do not connect (verdict "delayed" at best). */
  alternateLinks: AlternateLink[];
  /** Sensitive topics (children, health): a "no" is shown as "mixed" — the books' "unlikely" is never said flatly. */
  neverNo: boolean;
}

export interface ExcludedTopic {
  code: string;
  title: string;
  titleHi: string;
  reason: string;
  reasonHi: string;
  /** Where we point the user instead, if anywhere. */
  redirect: string | null;
  redirectHi: string | null;
}
