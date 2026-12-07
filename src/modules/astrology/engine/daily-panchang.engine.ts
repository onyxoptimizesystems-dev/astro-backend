/**
 * Panchang for a calendar day at a place: the elements prevailing at sunrise (udaya tithi), plus
 * Rahu Kaal. Pure — no Nest, DB or HTTP.
 */
import { DAILY_PANCHANG } from '../constants';
import { DailyPanchang, TimeRange } from '../interfaces/birth-details.interface';
import { panchangAt, sunTimes } from './panchang.engine';
import { localToUtc, weekdayOf, zoneTime } from './time.utils';

export interface DailyPanchangInput {
  /** YYYY-MM-DD at the place. */
  date: string;
  placeId: string;
  location: string;
  latitude: number;
  longitude: number;
  timeZone: string;
}

/** Rahu Kaal: the weekday's 1/8th of daytime from DAILY_PANCHANG.rahuKaalSegment. */
export function rahuKaal(
  riseMs: number,
  setMs: number,
  weekday: number,
  timeZone: string,
): TimeRange {
  const part = (setMs - riseMs) / DAILY_PANCHANG.daySegments;
  const start = riseMs + part * (DAILY_PANCHANG.rahuKaalSegment[weekday] - 1);
  return { start: zoneTime(start, timeZone), end: zoneTime(start + part, timeZone) };
}

export function dailyPanchang(input: DailyPanchangInput): DailyPanchang {
  const { date, timeZone } = input;
  const sun = sunTimes(date, input);
  // Polar day or night: no sunrise to read at, so use local noon.
  const at = sun.rise ?? localToUtc(`${date}T12:00`, timeZone);
  const panchang = panchangAt({ ...input, utcMs: at });
  return {
    ...panchang,
    date,
    placeId: input.placeId,
    location: input.location,
    timezone: timeZone,
    rahuKaal:
      sun.rise !== null && sun.set !== null
        ? rahuKaal(sun.rise, sun.set, weekdayOf(date), timeZone)
        : null,
  };
}
