/**
 * The aroodha sign. PKV reads it from a sign the querent touches or faces (p.105-107); the user
 * may choose one in the app. Without it the Moon's sign is the fallback PKV allows.
 * Pure — no Nest, DB or HTTP.
 */
import { SIGNS } from '../../astrology/constants';
import { houseFrom } from '../../astrology/engine/chart.utils';
import { Aroodha, PrashnaChart } from '../interfaces/prashna.interface';

export function aroodhaOf(c: PrashnaChart, chosenSign?: number): Aroodha {
  const sign = chosenSign ?? c.grahas.Mo.sign;
  return { sign, signName: SIGNS[sign - 1], source: chosenSign ? 'chosen' : 'moon' };
}

/** House of a sign counted from the aroodha (aroodha = 1). */
export const houseFromAroodha = (a: Aroodha, sign: number) => houseFrom(a.sign, sign);
