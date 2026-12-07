import { ChartCode, PredictionArea, PredictionTone } from '../constants';
import type { Avakhada, Friendship, Ghatak, Panchang } from './birth-details.interface';
import type { Ashtakavarga, Bhava, Jaimini, Shadbala, VargaChart } from './divisional.interface';

export type Dignity = 'exalted' | 'own' | 'friendly' | 'neutral' | 'enemy' | 'debilitated';

/** One graha (or the lagna) in the birth chart. */
export interface PlanetPosition {
  code: ChartCode;
  name: string;
  /** Sidereal (Lahiri) longitude, 0–360°. */
  longitude: number;
  /** 1 = Mesha … 12 = Meena. */
  signNumber: number;
  sign: string;
  /** 1..12, counted from the lagna. */
  house: number;
  /** Position inside the sign, e.g. 12°04′31″. */
  degree: string;
  nakshatra: string;
  /** 1..4 */
  nakshatraPada: number;
  /** Vimshottari lord of the nakshatra, e.g. "Venus". */
  nakshatraLord: string;
  /** D9 sign, 1..12. */
  navamsaSign: number;
  retrograde: boolean;
  /** Within its combustion orb of the Sun (asta). */
  combust: boolean;
  /** Same sign in D1 and D9. */
  vargottama: boolean;
  dignity: Dignity;
}

/** What one chart square needs: which graha sits in which house. */
export interface ChartPlacement {
  code: ChartCode;
  sign: number;
  house: number;
  retrograde: boolean;
}

/** A chart drawn from a given first house (lagna, Moon, or the D9 lagna). */
export interface ChartView {
  /** Sign number in house 1. */
  ascSign: number;
  ascSignName: string;
  /** Sign number (1 = Mesha) in each house 1..12. */
  houseSigns: number[];
  placements: ChartPlacement[];
}

export interface Antardasha {
  planet: string;
  start: string;
  end: string;
  current: boolean;
}

export interface DashaPeriod {
  planet: string;
  /** YYYY-MM-DD; the first mahadasha starts at birth (its balance). */
  start: string;
  end: string;
  current: boolean;
  antardashas: Antardasha[];
}

export interface Dosha {
  name: string;
  present: boolean;
  note: string;
}

export interface PredictionFactor {
  text: string;
  /** Points this fact added to the area score (negative = against). */
  points: number;
}

/** A rule-based reading for one life area. */
export interface Prediction {
  area: PredictionArea;
  title: string;
  tone: PredictionTone;
  score: number;
  text: string;
  /** The chart facts behind the score, strongest first. */
  factors: PredictionFactor[];
  /** The running maha or antar dasha lord rules or occupies this area. */
  activeNow: boolean;
  source: 'rule';
}

export interface Kundali {
  profileId: string;
  name: string;
  lagnaSign: string;
  moonSign: string;
  nakshatra: string;
  /** Lahiri ayanamsa used, degrees. */
  ayanamsa: number;
  planets: PlanetPosition[];
  charts: {
    /** D1 Rashi chart from the lagna. */
    lagna: ChartView;
    /** Chandra kundali: D1 placements from the Moon's sign. */
    moon: ChartView;
    /** D9 Navamsa. */
    navamsa: ChartView;
    /** Lal Kitab: D1 placements with Mesha fixed in house 1 (the Kaal Purush chart). */
    lalKitab: ChartView;
  };
  /** Panchang at the moment of birth. */
  panchang: Panchang;
  avakhada: Avakhada;
  ghatak: Ghatak;
  friendship: Friendship;
  /** Bhava Chalit houses (Sripati): sandhi, madhya, sandhi. */
  bhavas: Bhava[];
  /** Grahas placed by bhava rather than by sign. */
  chalit: ChartView;
  /** Shodashvarga: the 16 divisional charts, D1 … D60. */
  vargas: VargaChart[];
  jaimini: Jaimini;
  ashtakavarga: Ashtakavarga;
  /** Six-fold strength of the seven grahas. */
  shadbala: Shadbala;
  dashas: DashaPeriod[];
  doshas: Dosha[];
  /** Rule-based readings for career, marriage, health, finance and education. */
  predictions: Prediction[];
  predictionNotes: string[];
}
