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
  notes: string[];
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
