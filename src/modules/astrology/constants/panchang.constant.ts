/**
 * Panchang names: tithi, yoga, karana, vara and lunar months. Pure lookup data, indexed the way
 * engine/panchang.engine.ts counts them.
 */

/** Tithi 1..15 of a paksha; the 15th is Purnima (Shukla) or Amavasya (Krishna). */
export const TITHIS = [
  'Pratipada',
  'Dwitiya',
  'Tritiya',
  'Chaturthi',
  'Panchami',
  'Shashthi',
  'Saptami',
  'Ashtami',
  'Navami',
  'Dashami',
  'Ekadashi',
  'Dwadashi',
  'Trayodashi',
  'Chaturdashi',
] as const;
export const PURNIMA = 'Purnima';
export const AMAVASYA = 'Amavasya';
/** Moon–Sun elongation covered by one tithi, degrees. */
export const TITHI_SPAN = 12;

/** The 27 yogas, one per 13°20′ of the Sun + Moon sidereal sum. */
export const YOGAS = [
  'Vishkumbha',
  'Priti',
  'Ayushman',
  'Saubhagya',
  'Shobhana',
  'Atiganda',
  'Sukarma',
  'Dhriti',
  'Shula',
  'Ganda',
  'Vriddhi',
  'Dhruva',
  'Vyaghata',
  'Harshana',
  'Vajra',
  'Siddhi',
  'Vyatipata',
  'Variyan',
  'Parigha',
  'Shiva',
  'Siddha',
  'Sadhya',
  'Shubha',
  'Shukla',
  'Brahma',
  'Indra',
  'Vaidhriti',
] as const;

/** A karana is half a tithi (6° of elongation); 60 per lunar month. */
export const KARANA_SPAN = 6;
/** Seven movable karanas repeat eight times from the 2nd half-tithi to the 57th. */
export const MOVABLE_KARANAS = [
  'Bava',
  'Balava',
  'Kaulava',
  'Taitila',
  'Gara',
  'Vanija',
  'Vishti (Bhadra)',
] as const;
/** Fixed karanas by half-tithi index (0-based, 0..59). */
export const FIXED_KARANAS: Record<number, string> = {
  0: 'Kimstughna',
  57: 'Shakuni',
  58: 'Chatushpada',
  59: 'Naga',
};

/** Index 0 = Sunday (JavaScript getUTCDay order). */
export const WEEKDAYS = [
  { english: 'Sunday', vara: 'Ravivara' },
  { english: 'Monday', vara: 'Somavara' },
  { english: 'Tuesday', vara: 'Mangalavara' },
  { english: 'Wednesday', vara: 'Budhavara' },
  { english: 'Thursday', vara: 'Guruvara' },
  { english: 'Friday', vara: 'Shukravara' },
  { english: 'Saturday', vara: 'Shanivara' },
] as const;

/**
 * Lunar months from Chaitra. An amanta month (new moon to new moon) takes its name from the
 * Sun's sidereal sign at the new moon that starts it: Sun in Meena → Chaitra, Mesha → Vaishakha …
 * so the index is `sunSign % 12`.
 */
export const LUNAR_MONTHS = [
  'Chaitra',
  'Vaishakha',
  'Jyeshtha',
  'Ashadha',
  'Shravana',
  'Bhadrapada',
  'Ashwin',
  'Kartik',
  'Margashirsha',
  'Pausha',
  'Magha',
  'Phalguna',
] as const;

export const SAMVAT = {
  /** Vikram Samvat = Gregorian year + 57 from Chaitra Shukla Pratipada, + 56 before it. */
  vikramOffset: 57,
  /** Shaka year = Vikram Samvat − 135. */
  shakaFromVikram: 135,
  /**
   * In Jan–Apr, a lunar month from Ashwin onwards (Margashirsha can run into January, Phalguna
   * into April) still belongs to the previous Samvat year; Chaitra and Vaishakha start the new one.
   */
  lateMonthsFrom: 6,
  newYearByMonth: 4,
};

/** Days searched backwards for the new moon that started the lunar month. */
export const NEW_MOON_SEARCH_DAYS = 31;

/** Today's panchang for a place: default place and the daytime-segment tables (Rahu Kaal). */
export const DAILY_PANCHANG = {
  /** GeoNames id of Jaipur, used when the app sends no place. */
  defaultPlaceId: '1269515',
  /** Sunrise to sunset is split into eight equal parts. */
  daySegments: 8,
  /**
   * Which part (1..8) is Rahu Kaal on each weekday, index 0 = Sunday:
   * Sun 8th, Mon 2nd, Tue 7th, Wed 5th, Thu 6th, Fri 4th, Sat 3rd.
   */
  rahuKaalSegment: [8, 2, 7, 5, 6, 4, 3],
} as const;
