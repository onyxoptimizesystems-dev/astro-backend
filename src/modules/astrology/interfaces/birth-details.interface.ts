import { ChartCode, GrahaCode } from '../constants';
import { ChartView } from './kundali.interface';

/** Panchang at the moment of birth, at the birthplace. */
export interface Panchang {
  /** Weekday by the Hindu day, which starts at sunrise ("Wednesday"). */
  weekday: string;
  /** Sanskrit name of that day ("Budhavara"). */
  vara: string;
  /** 1..30; 1–15 Shukla, 16–30 Krishna. */
  tithiNumber: number;
  paksha: 'Shukla' | 'Krishna';
  /** "Shukla Panchami", "Krishna Amavasya" … */
  tithi: string;
  nakshatra: string;
  nakshatraPada: number;
  yoga: string;
  karana: string;
  /** HH:mm local time at the birthplace; null where the Sun does not rise or set that day. */
  sunrise: string | null;
  sunset: string | null;
  /** Lunar month, new moon to new moon (South and West India). */
  amantaMonth: string;
  /** Lunar month, full moon to full moon (North India). */
  purnimantaMonth: string;
  vikramSamvat: number;
  shakaSamvat: number;
}

/** Avakhada chakra: the Moon-based birth summary used for naming and matching. */
export interface Avakhada {
  varna: string;
  vashya: string;
  yoni: string;
  gana: string;
  nadi: string;
  /** Moon sign. */
  sign: string;
  signLord: string;
  nakshatra: string;
  nakshatraLord: string;
  /** Nakshatra pada, 1..4. */
  charan: number;
  tithi: string;
  yoga: string;
  karana: string;
  yunja: string;
  tatva: string;
  /** First syllable for a name (Namakshar). */
  nameAlphabet: string;
  paya: string;
}

/** Ghatak chakra for the Moon sign: what to avoid for important beginnings. */
export interface Ghatak {
  month: string;
  tithi: string;
  day: string;
  nakshatra: string;
  yoga: string;
  karana: string;
  prahar: number;
  /** Ghatak Chandra sign name. */
  moonSign: string;
}

export type Relation = 'great-friend' | 'friend' | 'neutral' | 'enemy' | 'great-enemy';

/**
 * Panchadha maitri between the seven grahas. Row = the graha judging, column = the other one;
 * the diagonal is null.
 */
export interface Friendship {
  grahas: GrahaCode[];
  /** Naisargika: friend, neutral or enemy. */
  natural: (Relation | null)[][];
  /** Tatkalika, from this chart's placements: friend or enemy. */
  temporary: (Relation | null)[][];
  /** Panchadha: natural and temporary combined, five grades. */
  compound: (Relation | null)[][];
}

/** One graha in transit today, read against the birth chart. */
export interface TransitPlanet {
  code: ChartCode;
  name: string;
  signNumber: number;
  sign: string;
  degree: string;
  nakshatra: string;
  retrograde: boolean;
  /** House counted from the natal lagna. */
  houseFromLagna: number;
  /** House counted from the natal Moon sign (what Gochar readings use). */
  houseFromMoon: number;
}

/** Gochar: where the grahas are at a moment, in the native's houses. */
export interface Transit {
  profileId: string;
  /** Instant of the positions, ISO 8601 UTC. */
  at: string;
  /** Calendar date of `at` at the birthplace, YYYY-MM-DD. */
  date: string;
  natalLagnaSign: string;
  natalMoonSign: string;
  /** Houses from the natal lagna, filled with the transit placements. */
  chart: ChartView;
  planets: TransitPlanet[];
}

/** A stretch of local clock time, HH:mm to HH:mm. */
export interface TimeRange {
  start: string;
  end: string;
}

/**
 * Panchang for a calendar day at a place, read at sunrise (udaya tithi, nakshatra, yoga …),
 * plus that day's Rahu Kaal.
 */
export interface DailyPanchang extends Panchang {
  /** YYYY-MM-DD at the place. */
  date: string;
  /** GeoNames id of the place. */
  placeId: string;
  /** "Jaipur, Rajasthan" */
  location: string;
  timezone: string;
  /** null where the Sun does not rise or set that day. */
  rahuKaal: TimeRange | null;
}
