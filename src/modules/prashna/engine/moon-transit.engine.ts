/**
 * Moon-transit timing (PKV p.221, 245; marriage p.320-321): the matter moves when the Moon
 * reaches a given sign. Finds when the Moon next enters a sign. Pure — no Nest, DB or HTTP.
 */
import { signOf } from '../../astrology/engine/chart.utils';
import { grahaState, norm180, norm360 } from '../../astrology/engine/ephemeris.engine';
import { DAY_MS } from '../../astrology/engine/time.utils';
import { MOON_TRANSIT_MAX_DAYS } from '../constants';

const NEWTON_STEPS = 6;
const DONE_DEGREES = 0.01;

/**
 * UTC ms when the Moon next enters `sign` (1–12), or `fromMs` if it is already there.
 * Newton steps on the Moon's own speed; null if not found within MOON_TRANSIT_MAX_DAYS.
 */
export function moonEntersSign(fromMs: number, sign: number): number | null {
  const start = grahaState('Mo', fromMs);
  if (signOf(start.longitude) === sign) return fromMs;
  const target = (sign - 1) * 30;
  let t = fromMs + (norm360(target - start.longitude) / start.speed) * DAY_MS;
  for (let i = 0; i < NEWTON_STEPS; i++) {
    const s = grahaState('Mo', t);
    const delta = norm180(target - s.longitude);
    if (Math.abs(delta) < DONE_DEGREES) break;
    t += (delta / s.speed) * DAY_MS;
  }
  return t - fromMs <= MOON_TRANSIT_MAX_DAYS * DAY_MS ? t : null;
}

/** Whole days from `fromMs` until the Moon enters `sign` (0 when it is there now). */
export function daysUntilMoonIn(fromMs: number, sign: number): number | null {
  const t = moonEntersSign(fromMs, sign);
  return t === null ? null : (t - fromMs) / DAY_MS;
}
