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
  'Rahu and Ketu also signify the houses owned by their sign lord (the agent rule, simplified).',
];
