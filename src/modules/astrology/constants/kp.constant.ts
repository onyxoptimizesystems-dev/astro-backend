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

export const KP_NOTES = [
  'Krishnamurti ayanamsa and Placidus cusps.',
  'Rahu and Ketu act for grahas conjoined with or aspecting them, then their star lord and sign lord (Ketu: no conjunction, only special aspects of Mars, Jupiter and Saturn).',
  'A graha with no planet in its stars gives its own houses strongly.',
];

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
