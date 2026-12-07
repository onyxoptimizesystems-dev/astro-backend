/**
 * Optional P4 inputs that replace the time-based lagna: a number from 1 to 108, or the first
 * letter of the question. The grahas stay where they are at the moment of asking; only the
 * lagna moves. Pure — no Nest, DB or HTTP.
 */
import { NAVAMSA_SPAN } from '../../astrology/constants';
import { LETTER_LAGNA_GROUPS, NUMBER_LAGNA_MAX } from '../constants';
import type { LagnaOverride } from './prashna-chart.engine';

export interface LagnaInput {
  number?: number;
  firstLetter?: string;
}

/**
 * Uttara Kalamrita (PKV p.107): n - 1 = 9q + r → sign q + 1 from Aries, navamsa r + 1.
 * The lagna is put in the middle of that navamsa.
 */
export function numberLagnaLongitude(n: number): number {
  if (!Number.isInteger(n) || n < 1 || n > NUMBER_LAGNA_MAX) throw new RangeError(`Number ${n} is not 1–${NUMBER_LAGNA_MAX}`);
  const sign = Math.floor((n - 1) / 9);
  const navamsa = (n - 1) % 9;
  return sign * 30 + (navamsa + 0.5) * NAVAMSA_SPAN;
}

/** PT Ch. IV st.21-24 / PKV p.123-124: the letter's group and its place in it give the sign (middle degree). */
export function letterLagnaLongitude(letter: string): number | null {
  for (const g of LETTER_LAGNA_GROUPS) {
    const i = g.letters.indexOf(letter);
    if (i >= 0) return ((i % 2 === 0 ? g.oddSign : g.evenSign) - 1) * 30 + 15;
  }
  return null;
}

/** The lagna the input asks for, or null to keep the lagna rising at the moment. */
export function inputLagna(input: LagnaInput): LagnaOverride | null {
  if (input.number !== undefined) {
    return { longitude: numberLagnaLongitude(input.number), source: 'number', label: String(input.number) };
  }
  if (input.firstLetter !== undefined) {
    const longitude = letterLagnaLongitude(input.firstLetter);
    if (longitude === null) throw new RangeError(`Unknown letter ${input.firstLetter}`);
    return { longitude, source: 'letter', label: input.firstLetter };
  }
  return null;
}
