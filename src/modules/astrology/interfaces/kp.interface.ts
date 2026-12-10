import { ChartCode, GrahaCode } from '../constants';
import { ChartView } from './kundali.interface';

/** The four KP lords of a longitude. */
export interface KpLords {
  sign: GrahaCode;
  star: GrahaCode;
  sub: GrahaCode;
  subSub: GrahaCode;
}

/** One Placidus cusp. */
export interface KpCusp {
  house: number;
  /** KP sidereal longitude, 0–360°. */
  longitude: number;
  sign: string;
  degree: string;
  lords: KpLords;
}

/** One graha (or the lagna) with its KP lords and Placidus house. */
export interface KpPlanet {
  code: ChartCode;
  name: string;
  longitude: number;
  sign: string;
  degree: string;
  nakshatra: string;
  /** Placidus house it occupies, 1..12. */
  house: number;
  retrograde: boolean;
  lords: KpLords;
}

/** Houses a graha signifies at each level, A strongest. */
export interface KpPlanetSignificator {
  graha: GrahaCode;
  a: number[];
  b: number[];
  c: number[];
  d: number[];
  /** No graha sits in its stars, so it gives its own houses strongly (KP1 p.22–24). */
  noneInStar: boolean;
}

/** Why a node acts for another graha, in the book's order of strength. */
export type KpAgencyVia = 'conjunction' | 'aspect' | 'star-lord' | 'sign-lord';

/** One graha a node acts for, and the houses (occupied + owned) it hands to the node. */
export interface KpNodeAgent {
  via: KpAgencyVia;
  graha: GrahaCode;
  houses: number[];
}

/** Rahu or Ketu with the grahas it acts for, strongest first (KP1 p.162, 269–272; KP2 p.312–313). */
export interface KpNodeAgency {
  node: 'Ra' | 'Ke';
  agents: KpNodeAgent[];
}

/** One link of a graha's four-fold chain and the houses that link signifies. */
export interface KpChainLink {
  level: 'planet' | 'star' | 'sub' | 'subSub';
  graha: GrahaCode;
  houses: number[];
}

/** A graha read through itself, its star lord, sub lord and sub-sub lord (KP4). */
export interface KpFourFold {
  graha: GrahaCode;
  chain: KpChainLink[];
}

/** Book reference for a KP rule. */
export interface KpSource {
  book: string;
  part: number;
  pages: string;
}

/** Extra line shown when the cusp sub lord signifies `house`, e.g. 6 → paid job. */
export interface KpHouseHint {
  house: number;
  text: string;
  textHi: string;
}

/** Houses that favour or negate one life matter, read from its main cusp's sub lord. */
export interface KpHouseGroup {
  matter: string;
  title: string;
  titleHi: string;
  /** Main cusp whose sub lord decides the promise. */
  cusp: number;
  favourable: number[];
  /** Houses that help but are not required (e.g. 3 for marriage talks). */
  supporting: number[];
  negating: number[];
  /** Graha that must also link in, e.g. Mars for land. */
  karaka: GrahaCode | null;
  /** Youngest age at which a timing window is shown for this matter. */
  minAge: number;
  note: string;
  noteHi: string;
  hints: KpHouseHint[];
  source: KpSource;
}

export type KpPromiseStatus = 'promised' | 'mixed' | 'not-promised';

export interface KpText {
  text: string;
  textHi: string;
}

/** The natal promise of one matter, read from its cusp sub lord (CSL). */
export interface KpPromise {
  matter: string;
  title: string;
  titleHi: string;
  cusp: number;
  /** Sub lord of the matter's cusp. */
  cuspSubLord: GrahaCode;
  /** Star lord the CSL sits in: the first and strongest source of its results. */
  starLord: GrahaCode;
  /** The CSL's own sub lord, which shows whether it can deliver. */
  subLord: GrahaCode;
  /** Houses the CSL signifies through its star lord (occupied, owned). */
  starHouses: number[];
  /** Houses the CSL signifies by itself (occupied, owned). */
  ownHouses: number[];
  subLordHouses: number[];
  favourable: number[];
  negating: number[];
  status: KpPromiseStatus;
  summary: string;
  summaryHi: string;
  reasons: KpText[];
  hints: KpText[];
  source: KpSource;
}

/** All matter promises for a profile. */
export interface KpPromises {
  profileId: string;
  name: string;
  promises: KpPromise[];
  notes: KpText[];
}

/** Grahas that signify a house at each level, A strongest. */
export interface KpHouseSignificator {
  house: number;
  a: GrahaCode[];
  b: GrahaCode[];
  c: GrahaCode[];
  d: GrahaCode[];
}

/** Krishnamurti Paddhati chart for a profile. */
export interface KpChart {
  profileId: string;
  name: string;
  /** Krishnamurti ayanamsa, degrees. */
  ayanamsa: number;
  cusps: KpCusp[];
  planets: KpPlanet[];
  planetSignificators: KpPlanetSignificator[];
  houseSignificators: KpHouseSignificator[];
  nodeAgency: KpNodeAgency[];
  fourFold: KpFourFold[];
  /** Grahas placed in Placidus houses; each house labelled with its cusp sign. */
  chart: ChartView;
  /** Calculation choices to show next to the tables. */
  notes: KpText[];
}

/** A graha that signifies the matter's favourable houses, and how strongly. */
export interface KpTimingSignificator {
  graha: GrahaCode;
  /** Favourable houses it signifies. */
  houses: number[];
  /** Strongest level it reaches them by: a (strongest) … d. */
  level: 'a' | 'b' | 'c' | 'd';
}

/** One dasa › bhukti › antara period in which the matter can happen. */
export interface KpTimingWindow {
  dasa: GrahaCode;
  bhukti: GrahaCode;
  antara: GrahaCode;
  /** YYYY-MM-DD in the birth time zone. */
  start: string;
  end: string;
  /** Favourable houses the three lords cover together. */
  covers: number[];
  /** All favourable houses covered, and no lord signifies a negating house. */
  strength: 'strong' | 'partial';
  /** First day in the window when the Sun's sign and star lords both signify the matter. */
  sunDate: string | null;
  /** Period lords retrograde in transit at the window's start (results after they turn direct). */
  retrograde: GrahaCode[];
  text: string;
  textHi: string;
}

/** Timing of one matter: significators, the running period and the next windows. */
export interface KpTimeline {
  profileId: string;
  name: string;
  matter: string;
  title: string;
  titleHi: string;
  status: KpPromiseStatus;
  significators: KpTimingSignificator[];
  /** The period running today and whether all three lords signify the matter. */
  now: {
    dasa: GrahaCode;
    bhukti: GrahaCode;
    antara: GrahaCode;
    active: boolean;
    end: string;
  } | null;
  windows: KpTimingWindow[];
  notes: KpText[];
  source: KpSource;
}

/** Where a graha comes in among the Ruling Planets. */
export type KpRulerRole =
  'lagna-star' | 'lagna-sign' | 'moon-star' | 'moon-sign' | 'day' | 'lagna-sub';

/** One Ruling Planet at the moment of judgement. */
export interface KpRuler {
  graha: GrahaCode;
  /** Roles it holds, strongest first; holding two or more makes it stronger. */
  roles: KpRulerRole[];
  /** For Rahu or Ketu: the Ruling Planet it stands for and how it is linked. */
  node: { for: GrahaCode; via: 'conjunction' | 'sign' | 'aspect' } | null;
  /** Retrograde now: gives results only after it turns direct. */
  retrograde: boolean;
  /** In the star of a retrograde planet: rejected (KSK). */
  rejected: boolean;
}

/** A coming day whose weekday lord, Moon star lord and Moon sign lord are all Ruling Planets. */
export interface KpRulingDay {
  date: string;
  dayLord: GrahaCode;
  moonStar: GrahaCode;
  moonSign: GrahaCode;
  /** Local time (HH:MM) from which the Moon is in that star and sign on that day. */
  from: string;
}

/** A stretch of time when the lagna's sign, star and sub lords are all Ruling Planets. */
export interface KpLagnaWindow {
  /** Local date and time, YYYY-MM-DDTHH:MM. */
  start: string;
  end: string;
  sign: GrahaCode;
  star: GrahaCode;
  sub: GrahaCode;
}

/** Ruling Planets at one moment and place, with the days and lagna times they point to. */
export interface KpRulingPlanets {
  /** Local date and time of judgement, YYYY-MM-DDTHH:MM. */
  at: string;
  timeZone: string;
  place: { id: string; name: string };
  /** Weekday counted sunrise to sunrise. */
  weekday: string;
  lagna: { longitude: number; sign: string; lords: KpLords };
  moon: { longitude: number; sign: string; nakshatra: string; lords: KpLords };
  /** Strongest first: lagna star, lagna sign, Moon star, Moon sign, day lord, lagna sub. */
  rulers: KpRuler[];
  /** Usable rulers (not rejected), in order. */
  set: GrahaCode[];
  days: KpRulingDay[];
  lagnaWindows: KpLagnaWindow[];
  notes: KpText[];
  source: KpSource;
}

/** How one possible birth lagna agrees with the Ruling Planets and the native's birth star. */
export interface KpRectifyChecks {
  /** Lagna sign lord is a Ruling Planet. */
  sign: boolean;
  /** Lagna star lord is a Ruling Planet. */
  star: boolean;
  /** Lagna sub lord is a Ruling Planet. */
  sub: boolean;
  /** Lagna sub-sub lord is a Ruling Planet (tie-breaker). */
  subSub: boolean;
  /** Lagna sub lord shows the Moon's star or sign lord, itself or through its star lord. */
  birthStar: boolean;
  /** Lagna sub lord sits in a retrograde planet's star: such a lagna is rejected. */
  retrograde: boolean;
}

/** Which clock a time was read on: as saved, or (war-time India) as standard IST. */
export type KpRectifyClock = 'recorded' | 'war-standard';

/** A stretch of birth time whose lagna lords fit the Ruling Planets. */
export interface KpRectifyCandidate {
  clock: KpRectifyClock;
  /** Wall-clock times on that clock, YYYY-MM-DDTHH:mm:ss. */
  start: string;
  end: string;
  /** The suggested moment: the middle of the best sub-sub inside the stretch (an RP not already used). */
  suggested: string;
  /** The suggested moment as it would be saved on the profile (the place's own clock). */
  profileTime: string;
  /** Suggested minus recorded, in minutes, on the same clock. */
  offsetMinutes: number;
  /** The saved time falls inside this stretch (same sign, star and sub lords). */
  includesRecorded: boolean;
  lords: KpLords;
  /** Lagna degree at the suggested moment. */
  lagnaLongitude: number;
  lagnaSign: string;
  checks: KpRectifyChecks;
  /** Sign, star and sub RPs count 1 each; the sub-sub RP and the birth-star link 0.5 each. */
  score: number;
}

/** "Is my birth time right?" by the Ruling Planets at the moment of asking. */
export interface KpRectification {
  profileId: string;
  name: string;
  recorded: {
    /** As saved, YYYY-MM-DDTHH:mm:ss. */
    time: string;
    lagnaLongitude: number;
    lagnaSign: string;
    lords: KpLords;
    checks: KpRectifyChecks;
    score: number;
    /** fits: no candidate scores higher; doubtful: a nearby time fits better. */
    verdict: 'fits' | 'doubtful';
  };
  /** Ruling Planets used for the judgement. */
  judgement: Pick<KpRulingPlanets, 'at' | 'timeZone' | 'place' | 'weekday' | 'rulers' | 'set'>;
  windowMinutes: number;
  /** Set when the birth fell in war-time India and both clocks were tested. */
  warTime: KpText | null;
  candidates: KpRectifyCandidate[];
  notes: KpText[];
  source: KpSource;
}

/** One of the 249 horary parts: a sub of a star, split again where it crosses a sign. */
export interface KpHoraryPart {
  number: number;
  /** KP sidereal longitude where the part starts (the horary lagna), 0–360°. */
  start: number;
  /** Where it ends. */
  end: number;
  sign: string;
  /** Sign, star and sub lords of the part (the sub-sub lord at its start). */
  lords: KpLords;
}

/** Whose question it is: the houses are counted from this house (1 = the querent). */
export interface KpHoraryRelation {
  key: string;
  title: string;
  titleHi: string;
  /** House of the chart that stands for this person. */
  house: number;
  source: KpSource;
}

/** yes: promised; delayed: promised with delay or obstacles; no: denied; unclear: the chart is not fit to judge. */
export type KpHoraryVerdict = 'yes' | 'delayed' | 'no' | 'unclear';

/** KP horary: a question answered from a number 1–249 and the sky at the moment of asking. */
export interface KpHorary {
  number: number;
  topic: { matter: string; title: string; titleHi: string };
  relation: Pick<KpHoraryRelation, 'key' | 'title' | 'titleHi' | 'house'>;
  /** Local date and time of judgement, YYYY-MM-DDTHH:MM. */
  at: string;
  timeZone: string;
  place: { id: string; name: string };
  /** The lagna the number gives. */
  lagna: KpHoraryPart;
  /** Cusps from the number at the place; grahas for the moment of judgement. */
  chart: KpChart;
  /** Main cusp and houses after counting from the person's house. */
  cusp: number;
  favourable: number[];
  negating: number[];
  /** Does the Moon reflect the question? (radicality) */
  radical: {
    ok: boolean;
    /** Moon and its star lord. */
    lords: GrahaCode[];
    /** Houses of the question they signify. */
    houses: number[];
    text: string;
    textHi: string;
  };
  /** The cusp sub lord read as in a natal promise. */
  promise: KpPromise;
  /** Horary test: the cusp sub lord is retrograde (delay) or in a retrograde planet's star (fails). */
  retrograde: { csl: boolean; star: boolean };
  verdict: KpHoraryVerdict;
  summary: string;
  summaryHi: string;
  reasons: KpText[];
  /** Ruling Planets at judgement. */
  rulers: KpRuler[];
  set: GrahaCode[];
  /** Significators of the favourable houses that are also Ruling Planets, strongest RP first. */
  fruitful: GrahaCode[];
  notes: KpText[];
  source: KpSource;
}

/** Topics and relations the horary screen offers, bundled into the app. */
export interface KpHoraryOptions {
  count: number;
  topics: Pick<KpHouseGroup, 'matter' | 'title' | 'titleHi' | 'note' | 'noteHi'>[];
  relations: KpHoraryRelation[];
}
