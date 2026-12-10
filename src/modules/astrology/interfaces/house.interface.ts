import type { GrahaCode } from '../constants';
import type { KundaliSource } from './yoga.interface';

/** A short bilingual sentence. */
export interface HouseNote {
  text: string;
  textHi: string;
}

/** A graha placed in a house, with its reading and any modifiers (dignity, combustion…). */
export interface HouseOccupant {
  graha: GrahaCode;
  name: string;
  nameHi: string;
  text: string;
  textHi: string;
  notes: HouseNote[];
}

/** Bhava phal for one house: where its lord sits, and the grahas in it. */
export interface HouseReading {
  house: number;
  /** Classical name: Tanu, Dhana … */
  name: string;
  nameHi: string;
  theme: string;
  themeHi: string;
  sign: number;
  signName: string;
  signNameHi: string;
  lord: GrahaCode;
  lordName: string;
  lordNameHi: string;
  /** House the lord occupies, 1..12. */
  lordHouse: number;
  lordText: string;
  lordTextHi: string;
  lordNotes: HouseNote[];
  occupants: HouseOccupant[];
}

export interface HouseReadings {
  houses: HouseReading[];
  sources: { planets: KundaliSource; lords: KundaliSource };
  notes: HouseNote[];
}
