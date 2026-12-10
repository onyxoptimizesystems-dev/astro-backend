/** Vimshottari dasha. Pure — no Nest, DB or HTTP. */
import {
  DASHA_ORDER,
  DASHA_TOTAL_YEARS,
  GRAHAS,
  GrahaCode,
  JYOTISH_SETTINGS,
  NAKSHATRA_SPAN,
} from '../constants';
import { DashaPeriod } from '../interfaces/kundali.interface';
import { DAY_MS, zoneDate } from './time.utils';

const yearsMs = (years: number) => years * JYOTISH_SETTINGS.dashaYearDays * DAY_MS;

export interface Span {
  lord: GrahaCode;
  s: number;
  e: number;
}

/** The nine sub-periods of a period ruled by `lord`, starting with that lord itself. */
export function subPeriods(lord: GrahaCode, start: number, end: number): Span[] {
  const total = end - start;
  let at = start;
  const first = DASHA_ORDER.indexOf(lord);
  return Array.from({ length: 9 }, (_, j) => {
    const sub = DASHA_ORDER[(first + j) % 9];
    const s = at;
    at = s + (total * GRAHAS[sub].dashaYears) / DASHA_TOTAL_YEARS;
    return { lord: sub, s, e: at };
  });
}

/** The nine mahadasha spans from the dasha running at birth (its full span, starting before birth). */
export function mahaSpans(moonLongitude: number, birthMs: number): Span[] {
  const nak = Math.floor(moonLongitude / NAKSHATRA_SPAN);
  const elapsed = (moonLongitude % NAKSHATRA_SPAN) / NAKSHATRA_SPAN;
  const first = nak % 9;
  let at = birthMs - elapsed * yearsMs(GRAHAS[DASHA_ORDER[first]].dashaYears);
  return Array.from({ length: 9 }, (_, i) => {
    const lord = DASHA_ORDER[(first + i) % 9];
    const s = at;
    at = s + yearsMs(GRAHAS[lord].dashaYears);
    return { lord, s, e: at };
  });
}

/**
 * The nine mahadashas from birth (120 years) with their antardashas. The first mahadasha is
 * ruled by the Moon's nakshatra lord and only its unfinished part (the balance) is shown.
 * Pratyantars (third level) are added only inside the running mahadasha, to keep the payload light.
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
  const view = ({ lord, s, e }: Span) => ({
    lord,
    planet: GRAHAS[lord].name,
    start: day(Math.max(s, birthMs)),
    end: day(e),
    current: isNow(s, e),
  });

  let mdStart = birthMs - elapsed * yearsMs(GRAHAS[DASHA_ORDER[first]].dashaYears);
  return Array.from({ length: 9 }, (_, i) => {
    const lord = DASHA_ORDER[(first + i) % 9];
    const start = mdStart;
    const end = start + yearsMs(GRAHAS[lord].dashaYears);
    mdStart = end;
    const runningMaha = isNow(start, end);

    const antardashas = subPeriods(lord, start, end)
      .filter((a) => a.e > birthMs)
      .map((a) => ({
        ...view(a),
        ...(runningMaha && {
          pratyantars: subPeriods(a.lord, a.s, a.e)
            .filter((p) => p.e > birthMs)
            .map(view),
        }),
      }));

    return { ...view({ lord, s: start, e: end }), antardashas };
  });
}
