/** Yogini dasha (8 yoginis, 36-year cycle) from the Moon's nakshatra. Pure — no Nest, DB or HTTP. */
import {
  JYOTISH_SETTINGS,
  NAKSHATRA_SPAN,
  YOGINI_OFFSET,
  YOGINI_SPAN_YEARS,
  YOGINI_TOTAL_YEARS,
  YOGINIS,
} from '../constants';
import type { YoginiPeriod } from '../interfaces/dasha.interface';
import { DAY_MS, zoneDate } from './time.utils';

const yearsMs = (years: number) => years * JYOTISH_SETTINGS.dashaYearDays * DAY_MS;

/** Index 0..7 into YOGINIS of the yogini running at birth. */
export function firstYogini(moonLongitude: number): number {
  const nakNumber = Math.floor(moonLongitude / NAKSHATRA_SPAN) + 1;
  return (((nakNumber + YOGINI_OFFSET) % 8) + 7) % 8;
}

export function yoginiDasha(
  moonLongitude: number,
  birthMs: number,
  nowMs: number,
  timeZone: string,
): YoginiPeriod[] {
  const elapsed = (moonLongitude % NAKSHATRA_SPAN) / NAKSHATRA_SPAN;
  const first = firstYogini(moonLongitude);
  const day = (ms: number) => zoneDate(ms, timeZone);
  const isNow = (s: number, e: number) => nowMs >= s && nowMs < e;
  const until = birthMs + yearsMs(YOGINI_SPAN_YEARS);

  const out: YoginiPeriod[] = [];
  let start = birthMs - elapsed * yearsMs(YOGINIS[first].years);
  for (let i = 0; start < until; i++) {
    const y = YOGINIS[(first + i) % 8];
    const end = start + yearsMs(y.years);
    const running = isNow(start, end);
    let at = start;
    const antardashas = Array.from({ length: 8 }, (_, j) => {
      const sub = YOGINIS[(first + i + j) % 8];
      const s = at;
      at = s + (yearsMs(y.years) * sub.years) / YOGINI_TOTAL_YEARS;
      return { sub, s, e: at };
    })
      .filter((a) => a.e > birthMs)
      .map(({ sub, s, e }) => ({
        yogini: sub.name,
        yoginiHi: sub.nameHi,
        lord: sub.lord,
        start: day(Math.max(s, birthMs)),
        end: day(e),
        current: isNow(s, e),
      }));
    out.push({
      yogini: y.name,
      yoginiHi: y.nameHi,
      lord: y.lord,
      years: y.years,
      start: day(Math.max(start, birthMs)),
      end: day(end),
      current: running,
      ...(running && { antardashas }),
    });
    start = end;
  }
  return out;
}
