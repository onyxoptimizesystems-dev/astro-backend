/**
 * Avakhada and Ghatak chakra tables. Each entry is keyed by the Moon's nakshatra or sign, so a
 * different tradition's table is a data change only. Index 0 = Ashwini / Mesha.
 */

export interface NakshatraTraits {
  yoni: string;
  gana: 'Deva' | 'Manushya' | 'Rakshasa';
  nadi: 'Adi' | 'Madhya' | 'Antya';
  /** First syllable of a name for pada 1..4 (Namakshar). */
  syllables: [string, string, string, string];
}

export const NAKSHATRA_TRAITS: NakshatraTraits[] = [
  { yoni: 'Ashwa (horse)', gana: 'Deva', nadi: 'Adi', syllables: ['Chu', 'Che', 'Cho', 'La'] },
  {
    yoni: 'Gaja (elephant)',
    gana: 'Manushya',
    nadi: 'Madhya',
    syllables: ['Li', 'Lu', 'Le', 'Lo'],
  },
  { yoni: 'Mesha (goat)', gana: 'Rakshasa', nadi: 'Antya', syllables: ['A', 'I', 'U', 'E'] },
  { yoni: 'Sarpa (serpent)', gana: 'Manushya', nadi: 'Antya', syllables: ['O', 'Va', 'Vi', 'Vu'] },
  { yoni: 'Sarpa (serpent)', gana: 'Deva', nadi: 'Madhya', syllables: ['Ve', 'Vo', 'Ka', 'Ki'] },
  { yoni: 'Shwan (dog)', gana: 'Manushya', nadi: 'Adi', syllables: ['Ku', 'Gha', 'Ng', 'Chha'] },
  { yoni: 'Marjar (cat)', gana: 'Deva', nadi: 'Adi', syllables: ['Ke', 'Ko', 'Ha', 'Hi'] },
  { yoni: 'Mesha (goat)', gana: 'Deva', nadi: 'Madhya', syllables: ['Hu', 'He', 'Ho', 'Da'] },
  { yoni: 'Marjar (cat)', gana: 'Rakshasa', nadi: 'Antya', syllables: ['Di', 'Du', 'De', 'Do'] },
  { yoni: 'Mushak (rat)', gana: 'Rakshasa', nadi: 'Antya', syllables: ['Ma', 'Mi', 'Mu', 'Me'] },
  { yoni: 'Mushak (rat)', gana: 'Manushya', nadi: 'Madhya', syllables: ['Mo', 'Ta', 'Ti', 'Tu'] },
  { yoni: 'Gau (cow)', gana: 'Manushya', nadi: 'Adi', syllables: ['Te', 'To', 'Pa', 'Pi'] },
  { yoni: 'Mahisha (buffalo)', gana: 'Deva', nadi: 'Adi', syllables: ['Pu', 'Sha', 'Na', 'Tha'] },
  {
    yoni: 'Vyaghra (tiger)',
    gana: 'Rakshasa',
    nadi: 'Madhya',
    syllables: ['Pe', 'Po', 'Ra', 'Ri'],
  },
  { yoni: 'Mahisha (buffalo)', gana: 'Deva', nadi: 'Antya', syllables: ['Ru', 'Re', 'Ro', 'Ta'] },
  { yoni: 'Vyaghra (tiger)', gana: 'Rakshasa', nadi: 'Antya', syllables: ['Ti', 'Tu', 'Te', 'To'] },
  { yoni: 'Mriga (deer)', gana: 'Deva', nadi: 'Madhya', syllables: ['Na', 'Ni', 'Nu', 'Ne'] },
  { yoni: 'Mriga (deer)', gana: 'Rakshasa', nadi: 'Adi', syllables: ['No', 'Ya', 'Yi', 'Yu'] },
  { yoni: 'Shwan (dog)', gana: 'Rakshasa', nadi: 'Adi', syllables: ['Ye', 'Yo', 'Bha', 'Bhi'] },
  {
    yoni: 'Vanar (monkey)',
    gana: 'Manushya',
    nadi: 'Madhya',
    syllables: ['Bhu', 'Dha', 'Pha', 'Dha'],
  },
  {
    yoni: 'Nakul (mongoose)',
    gana: 'Manushya',
    nadi: 'Antya',
    syllables: ['Bhe', 'Bho', 'Ja', 'Ji'],
  },
  { yoni: 'Vanar (monkey)', gana: 'Deva', nadi: 'Antya', syllables: ['Khi', 'Khu', 'Khe', 'Kho'] },
  { yoni: 'Simha (lion)', gana: 'Rakshasa', nadi: 'Madhya', syllables: ['Ga', 'Gi', 'Gu', 'Ge'] },
  { yoni: 'Ashwa (horse)', gana: 'Rakshasa', nadi: 'Adi', syllables: ['Go', 'Sa', 'Si', 'Su'] },
  { yoni: 'Simha (lion)', gana: 'Manushya', nadi: 'Adi', syllables: ['Se', 'So', 'Da', 'Di'] },
  { yoni: 'Gau (cow)', gana: 'Manushya', nadi: 'Madhya', syllables: ['Du', 'Tha', 'Jha', 'Na'] },
  { yoni: 'Gaja (elephant)', gana: 'Deva', nadi: 'Antya', syllables: ['De', 'Do', 'Cha', 'Chi'] },
];

export interface SignTraits {
  varna: 'Brahmin' | 'Kshatriya' | 'Vaishya' | 'Shudra';
  /** Vashya for the first and second 15° of the sign (they differ only for Dhanu and Makara). */
  vashya: [string, string];
  tatva: 'Agni (fire)' | 'Prithvi (earth)' | 'Vayu (air)' | 'Jala (water)';
}

export const SIGN_TRAITS: SignTraits[] = [
  { varna: 'Kshatriya', vashya: ['Chatushpada', 'Chatushpada'], tatva: 'Agni (fire)' },
  { varna: 'Vaishya', vashya: ['Chatushpada', 'Chatushpada'], tatva: 'Prithvi (earth)' },
  { varna: 'Shudra', vashya: ['Manava', 'Manava'], tatva: 'Vayu (air)' },
  { varna: 'Brahmin', vashya: ['Jalachara', 'Jalachara'], tatva: 'Jala (water)' },
  { varna: 'Kshatriya', vashya: ['Vanachara', 'Vanachara'], tatva: 'Agni (fire)' },
  { varna: 'Vaishya', vashya: ['Manava', 'Manava'], tatva: 'Prithvi (earth)' },
  { varna: 'Shudra', vashya: ['Manava', 'Manava'], tatva: 'Vayu (air)' },
  { varna: 'Brahmin', vashya: ['Keeta', 'Keeta'], tatva: 'Jala (water)' },
  { varna: 'Kshatriya', vashya: ['Manava', 'Chatushpada'], tatva: 'Agni (fire)' },
  { varna: 'Vaishya', vashya: ['Chatushpada', 'Jalachara'], tatva: 'Prithvi (earth)' },
  { varna: 'Shudra', vashya: ['Manava', 'Manava'], tatva: 'Vayu (air)' },
  { varna: 'Brahmin', vashya: ['Jalachara', 'Jalachara'], tatva: 'Jala (water)' },
];

/**
 * Yunja by nakshatra (0-based): Purva = Revati to Mrigashira, Madhya = Ardra to Jyeshtha,
 * Antya = Mula to Uttara Bhadrapada.
 */
export const YUNJA = [
  { name: 'Purva', nakshatras: [26, 0, 1, 2, 3, 4] },
  { name: 'Madhya', nakshatras: [5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17] },
  { name: 'Antya', nakshatras: [18, 19, 20, 21, 22, 23, 24, 25] },
];

/** Paya (the "foot" of the birth) from the Moon's house counted from the lagna. */
export const PAYA_BY_MOON_HOUSE: Record<number, string> = {
  1: 'Swarna (gold)',
  6: 'Swarna (gold)',
  11: 'Swarna (gold)',
  2: 'Rajat (silver)',
  5: 'Rajat (silver)',
  9: 'Rajat (silver)',
  3: 'Tamra (copper)',
  7: 'Tamra (copper)',
  10: 'Tamra (copper)',
  4: 'Loha (iron)',
  8: 'Loha (iron)',
  12: 'Loha (iron)',
};

export interface GhatakEntry {
  month: string;
  tithi: string;
  day: string;
  nakshatra: string;
  yoga: string;
  karana: string;
  prahar: number;
  /** Ghatak Chandra: the sign the transiting Moon makes unfavourable. */
  moonSign: number;
}

/**
 * Ghatak chakra by the natal Moon sign — the month, tithi, weekday and so on to avoid for
 * important beginnings. This is the table most North Indian almanacs print; some traditions
 * differ in the yoga, karana and prahar columns.
 */
export const GHATAK: GhatakEntry[] = [
  {
    month: 'Kartik',
    tithi: 'Nanda (1, 6, 11)',
    day: 'Sunday',
    nakshatra: 'Magha',
    yoga: 'Vishkumbha',
    karana: 'Bava',
    prahar: 1,
    moonSign: 1,
  },
  {
    month: 'Margashirsha',
    tithi: 'Purna (5, 10, 15)',
    day: 'Saturday',
    nakshatra: 'Hasta',
    yoga: 'Shula',
    karana: 'Shakuni',
    prahar: 4,
    moonSign: 6,
  },
  {
    month: 'Ashadha',
    tithi: 'Bhadra (2, 7, 12)',
    day: 'Monday',
    nakshatra: 'Swati',
    yoga: 'Parigha',
    karana: 'Kaulava',
    prahar: 3,
    moonSign: 11,
  },
  {
    month: 'Pausha',
    tithi: 'Bhadra (2, 7, 12)',
    day: 'Wednesday',
    nakshatra: 'Anuradha',
    yoga: 'Vyaghata',
    karana: 'Naga',
    prahar: 1,
    moonSign: 5,
  },
  {
    month: 'Jyeshtha',
    tithi: 'Jaya (3, 8, 13)',
    day: 'Saturday',
    nakshatra: 'Mula',
    yoga: 'Dhriti',
    karana: 'Bava',
    prahar: 1,
    moonSign: 10,
  },
  {
    month: 'Bhadrapada',
    tithi: 'Purna (5, 10, 15)',
    day: 'Saturday',
    nakshatra: 'Shravana',
    yoga: 'Shula',
    karana: 'Kaulava',
    prahar: 1,
    moonSign: 3,
  },
  {
    month: 'Magha',
    tithi: 'Rikta (4, 9, 14)',
    day: 'Thursday',
    nakshatra: 'Shatabhisha',
    yoga: 'Shukla',
    karana: 'Taitila',
    prahar: 4,
    moonSign: 9,
  },
  {
    month: 'Ashwin',
    tithi: 'Nanda (1, 6, 11)',
    day: 'Friday',
    nakshatra: 'Revati',
    yoga: 'Vyatipata',
    karana: 'Gara',
    prahar: 1,
    moonSign: 2,
  },
  {
    month: 'Shravana',
    tithi: 'Bhadra (2, 7, 12)',
    day: 'Friday',
    nakshatra: 'Bharani',
    yoga: 'Vajra',
    karana: 'Taitila',
    prahar: 1,
    moonSign: 12,
  },
  {
    month: 'Vaishakha',
    tithi: 'Rikta (4, 9, 14)',
    day: 'Tuesday',
    nakshatra: 'Rohini',
    yoga: 'Vyatipata',
    karana: 'Shakuni',
    prahar: 4,
    moonSign: 5,
  },
  {
    month: 'Chaitra',
    tithi: 'Jaya (3, 8, 13)',
    day: 'Thursday',
    nakshatra: 'Ardra',
    yoga: 'Ganda',
    karana: 'Kimstughna',
    prahar: 3,
    moonSign: 9,
  },
  {
    month: 'Phalguna',
    tithi: 'Purna (5, 10, 15)',
    day: 'Friday',
    nakshatra: 'Ashlesha',
    yoga: 'Vajra',
    karana: 'Chatushpada',
    prahar: 4,
    moonSign: 11,
  },
];

/** Panchadha maitri: houses from a graha whose occupants are its temporary friends. */
export const TEMPORARY_FRIEND_HOUSES = [2, 3, 4, 10, 11, 12];
