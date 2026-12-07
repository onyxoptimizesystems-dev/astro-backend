/** Vimshottari dasha. Pure — no Nest, DB or HTTP. */
import {
  DASHA_ORDER,
  DASHA_TOTAL_YEARS,
  GRAHAS,
  JYOTISH_SETTINGS,
  NAKSHATRA_SPAN,
} from '../constants';
import { DashaPeriod } from '../interfaces/kundali.interface';
import { DAY_MS, zoneDate } from './time.utils';

const yearsMs = (years: number) => years * JYOTISH_SETTINGS.dashaYearDays * DAY_MS;

/**
 * The nine mahadashas from birth (120 years) with their antardashas. The first mahadasha is
 * ruled by the Moon's nakshatra lord and only its unfinished part (the balance) is shown.
 */
export function vimshottari(
  moonLongitude: number,
  birthMs: number,
  nowMs: number,
  timeZone: string,
): DashaPeriod[] {
  const nak = Math.floor(moonLongitude / NAKSHATRA_SPAN);
  const elapsed = (moonLongitude % NAKSHATRA_SPAN) / NAKSHATRA_SPAN;
  const first = nak % 9;
  const day = (ms: number) => zoneDate(ms, timeZone);
  const isNow = (s: number, e: number) => nowMs >= s && nowMs < e;

  let mdStart = birthMs - elapsed * yearsMs(GRAHAS[DASHA_ORDER[first]].dashaYears);
  return Array.from({ length: 9 }, (_, i) => {
    const lord = DASHA_ORDER[(first + i) % 9];
    const mdYears = GRAHAS[lord].dashaYears;
    const start = mdStart;
    const end = start + yearsMs(mdYears);
    mdStart = end;

    let adStart = start;
    const antardashas = Array.from({ length: 9 }, (_, j) => {
      const sub = DASHA_ORDER[(DASHA_ORDER.indexOf(lord) + j) % 9];
      const s = adStart;
      const e = s + yearsMs((mdYears * GRAHAS[sub].dashaYears) / DASHA_TOTAL_YEARS);
      adStart = e;
      return { s, e, sub };
    })
      .filter((a) => a.e > birthMs)
      .map((a) => ({
        planet: GRAHAS[a.sub].name,
        start: day(Math.max(a.s, birthMs)),
        end: day(a.e),
        current: isNow(a.s, a.e),
      }));

    return {
      planet: GRAHAS[lord].name,
      start: day(Math.max(start, birthMs)),
      end: day(end),
      current: isNow(start, end),
      antardashas,
    };
  });
}
