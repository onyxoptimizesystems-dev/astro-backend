/**
 * Krishnamurti Paddhati settings. The sub-lord division itself is the Vimshottari table
 * (DASHA_ORDER, GRAHAS[x].dashaYears), so it is not repeated here.
 */

/** Significator levels, strongest first (KS Krishnamurti, Reader 1). */
export const KP_LEVELS = [
  { key: 'a', label: 'Occupies the star lord’s house' },
  { key: 'b', label: 'Occupies the house' },
  { key: 'c', label: 'Star lord owns the house' },
  { key: 'd', label: 'Owns the house' },
] as const;

export type KpLevel = (typeof KP_LEVELS)[number]['key'];

/** Calculation choices shown under the KP tables (English and Hindi). */
export const KP_NOTES = [
  {
    text: 'Krishnamurti ayanamsa and Placidus cusps.',
    textHi: 'कृष्णमूर्ति अयनांश और प्लेसिडस भाव-संधि।',
  },
  {
    text: 'Rahu and Ketu act for grahas conjoined with or aspecting them, then their star lord and sign lord (Ketu: no conjunction, only special aspects of Mars, Jupiter and Saturn).',
    textHi:
      'राहु और केतु पहले अपने साथ बैठे या दृष्टि डालने वाले ग्रहों का, फिर अपने नक्षत्र-स्वामी और राशि-स्वामी का फल देते हैं (केतु: युति नहीं, केवल मंगल, गुरु और शनि की विशेष दृष्टि)।',
  },
  {
    text: 'A graha with no planet in its stars gives its own houses strongly.',
    textHi: 'जिस ग्रह के नक्षत्रों में कोई ग्रह नहीं, वह अपने भावों का फल प्रबलता से देता है।',
  },
] as const;

/** KP timing search: how far ahead to look, how many windows to return, Sun scan step. */
export const KP_TIMELINE = {
  horizonYears: 25,
  maxWindows: 8,
  sunStepDays: 1,
} as const;

/** Ruling Planets: how far ahead to look for matching days and lagna times. */
export const KP_RULING = {
  dayHorizon: 30,
  maxDays: 7,
  /** Moon sampled every this many hours through a day (sunrise to sunrise). */
  moonStepHours: 2,
  lagnaHorizonHours: 24,
  lagnaStepMinutes: 1,
  maxLagnaWindows: 12,
  /** A device location is named after the nearest known place within this many degrees. */
  nearestPlaceDegrees: 1.5,
} as const;

/** Birth-time rectification by Ruling Planets: how wide and how finely to search. */
export const KP_RECTIFY = {
  /** Minutes either side of the recorded time. */
  windowMinutes: 30,
  minWindowMinutes: 5,
  maxWindowMinutes: 120,
  /** Lagna sampled this often; a sub-sub lord lasts roughly 20 s to a minute. */
  stepSeconds: 5,
  maxCandidates: 5,
  /**
   * War time: Indian clocks ran one hour ahead (+06:30) from 1 Sep 1942 to 14 Oct 1945
   * (KP4 pp.71–73; KP6 PDF111–113). The saved time is read on that war clock; families
   * sometimes wrote standard IST instead, so both readings are tested.
   */
  warTime: [
    {
      zones: ['Asia/Kolkata', 'Asia/Calcutta'],
      from: '1942-09-01',
      to: '1945-10-14',
      standardOffsetMinutes: 330,
    },
  ],
} as const;

/** KP horary by number (KP1 pp.260–261). */
export const KP_HORARY = {
  /** 27 stars × 9 subs = 243, plus 6 subs split where they cross a sign. */
  count: 249,
  /** Search step when finding the moment the horary lagna rises at the place. */
  riseStepMinutes: 4,
  /** Halvings of that step; 30 brings it under a millisecond. */
  riseBisections: 30,
} as const;
