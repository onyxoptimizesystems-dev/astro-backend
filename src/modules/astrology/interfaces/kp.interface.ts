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
  /** Grahas placed in Placidus houses; each house labelled with its cusp sign. */
  chart: ChartView;
  /** Calculation choices to show next to the tables. */
  notes: string[];
}
