import { GrahaCode } from '../constants';
import { ChartView, PlanetPosition } from './kundali.interface';

/** One of the five Tajika office-bearers (Panchadhikari) of the year. */
export interface VarshphalOfficer {
  /** "Muntha lord", "Birth lagna lord" … */
  role: string;
  roleHi: string;
  graha: GrahaCode;
  grahaName: string;
  /** Why this graha holds the office, e.g. "Lord of Kumbha". */
  basis: string;
  basisHi: string;
}

export interface Muntha {
  signNumber: number;
  sign: string;
  /** House from the annual lagna. */
  house: number;
  lord: GrahaCode;
  lordName: string;
}

/** Varshphal: the Tajika annual chart from one birthday to the next. */
export interface Varshphal {
  profileId: string;
  name: string;
  /** Gregorian year the solar return falls in. */
  year: number;
  /** Completed years at the return. */
  age: number;
  /** Solar return instant, ISO 8601 UTC. */
  pravesh: string;
  /** Same instant at the birthplace, "YYYY-MM-DD HH:mm". */
  praveshLocal: string;
  /** Sun above the horizon at the return (a day birth of the year). */
  dayReturn: boolean;
  lagnaSign: string;
  muntha: Muntha;
  planets: PlanetPosition[];
  chart: ChartView;
  officers: VarshphalOfficer[];
  notes: string[];
  notesHi: string[];
}
