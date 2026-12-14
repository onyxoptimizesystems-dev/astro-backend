import { AshtakavargaContributor, GrahaCode } from '../constants';
import { ChartView } from './kundali.interface';

/** A point on the zodiac, e.g. a bhava middle or boundary. */
export interface ZodiacPoint {
  /** Sidereal longitude, 0–360°. */
  longitude: number;
  sign: string;
  /** Position inside the sign, e.g. 11°13′12″. */
  degree: string;
}

/** One house of the Bhava Chalit (Sripati): from sandhi to sandhi, with its middle. */
export interface Bhava {
  house: number;
  start: ZodiacPoint;
  /** Bhava madhya. */
  middle: ZodiacPoint;
  end: ZodiacPoint;
}

/** One divisional chart of the Shodashvarga. */
export interface VargaChart {
  /** D1 … D60 */
  code: string;
  name: string;
  signifies: string;
  chart: ChartView;
}

export interface CharaKaraka {
  /** AK, AmK, BK, MK, PK, GK, DK */
  role: string;
  roleName: string;
  signifies: string;
  graha: GrahaCode;
  grahaName: string;
  /** Degree within the sign that ranked it. */
  degree: string;
}

/** Jaimini: chara karakas, Karakamsha (the Atmakaraka's navamsa sign) and its charts. */
export interface Jaimini {
  charaKarakas: CharaKaraka[];
  karakamshaSign: string;
  /** D1 placements with the Karakamsha sign as house 1. */
  karakamsha: ChartView;
  /** Swamsa: D9 placements with the Karakamsha sign as house 1. */
  swamsa: ChartView;
}

/** Bindus of one graha's Bhinnashtakavarga. */
export interface BhinnaAshtakavarga {
  graha: Exclude<GrahaCode, 'Ra' | 'Ke'>;
  /** Bindus in each sign, index 0 = Mesha. */
  bindus: number[];
  total: number;
  /** Prastara: which contributor gave a bindu in each sign (1 or 0), index 0 = Mesha. */
  prastara: { contributor: AshtakavargaContributor; bindus: number[] }[];
}

export interface Ashtakavarga {
  bhinna: BhinnaAshtakavarga[];
  /** Sarvashtakavarga: all seven grahas' bindus per sign, index 0 = Mesha (337 in all). */
  sarva: number[];
}

/** Shad Bala of one graha, each part in virupas. */
export interface ShadbalaRow {
  graha: Exclude<GrahaCode, 'Ra' | 'Ke'>;
  /** Positional: uchcha, saptavargaja, ojayugma, kendradi, drekkana. */
  sthana: number;
  /** Directional. */
  dig: number;
  /** Temporal: nathonnatha, paksha, tribhaga, abda / masa / vara / hora, ayana. */
  kala: number;
  /** Motional. */
  cheshta: number;
  /** Natural. */
  naisargika: number;
  /** Aspectual; negative when malefic aspects outweigh benefic ones. */
  drik: number;
  /** Sum of the six, virupas. */
  total: number;
  rupas: number;
  requiredRupas: number;
  /** rupas ÷ requiredRupas; ≥ 1 is strong. */
  ratio: number;
  /** 1 = strongest by ratio. */
  rank: number;
}

export interface Shadbala {
  rows: ShadbalaRow[];
  notes: string[];
  notesHi: string[];
}
