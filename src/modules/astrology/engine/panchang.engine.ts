/**
 * Panchang at one moment and place: tithi, nakshatra, yoga, karana, vara, sunrise and sunset,
 * lunar month and Samvat years. Pure — no Nest, DB or HTTP.
 */
import { Body, MakeTime, Observer, SearchMoonPhase, SearchRiseSet } from 'astronomy-engine';
import {
  AMAVASYA,
  FIXED_KARANAS,
  KARANA_SPAN,
  LUNAR_MONTHS,
  MOVABLE_KARANAS,
  NAKSHATRA_SPAN,
  NAKSHATRAS,
  NEW_MOON_SEARCH_DAYS,
  PADA_SPAN,
  PURNIMA,
  SAMVAT,
  TITHI_SPAN,
  TITHIS,
  WEEKDAYS,
  YOGAS,
} from '../constants';
import { Panchang } from '../interfaces/birth-details.interface';
import { signOf } from './chart.utils';
import { norm360, siderealLongitude } from './ephemeris.engine';
import { previousDate, weekdayOf, zoneDate, zoneMidnight, zoneTime } from './time.utils';

export interface PanchangInput {
  utcMs: number;
  latitude: number;
  longitude: number;
  timeZone: string;
}

/** Tithi name from its number 1..30. */
export function tithiName(n: number): { paksha: Panchang['paksha']; name: string } {
  const paksha = n <= 15 ? 'Shukla' : 'Krishna';
  const inPaksha = n <= 15 ? n : n - 15;
  const name = inPaksha === 15 ? (n === 15 ? PURNIMA : AMAVASYA) : TITHIS[inPaksha - 1];
  return { paksha, name: `${paksha} ${name}` };
}

/** Karana from the Moon–Sun elongation. */
export function karanaName(elongation: number): string {
  const half = Math.floor(elongation / KARANA_SPAN);
  return FIXED_KARANAS[half] ?? MOVABLE_KARANAS[(half - 1) % MOVABLE_KARANAS.length];
}

/** Sunrise and sunset (UTC ms) on a calendar date at a place; null in polar day or night. */
export function sunTimes(date: string, input: Omit<PanchangInput, 'utcMs'>) {
  const observer = new Observer(input.latitude, input.longitude, 0);
  const start = MakeTime(new Date(zoneMidnight(date, input.timeZone)));
  const rise = SearchRiseSet(Body.Sun, observer, +1, start, 1);
  const set = SearchRiseSet(Body.Sun, observer, -1, start, 1);
  return { rise: rise?.date.getTime() ?? null, set: set?.date.getTime() ?? null };
}

/** Amanta month index (0 = Chaitra): from the Sun's sign at the new moon that began it. */
function amantaMonthIndex(utcMs: number): number {
  const newMoon = SearchMoonPhase(0, MakeTime(new Date(utcMs)), -NEW_MOON_SEARCH_DAYS);
  const at = newMoon?.date.getTime() ?? utcMs;
  return signOf(siderealLongitude('Su', at)) % 12;
}

export function panchangAt(input: PanchangInput): Panchang {
  const { utcMs, timeZone } = input;
  const sun = siderealLongitude('Su', utcMs);
  const moon = siderealLongitude('Mo', utcMs);
  const elongation = norm360(moon - sun);

  const tithiNumber = Math.floor(elongation / TITHI_SPAN) + 1;
  const tithi = tithiName(tithiNumber);
  const nak = Math.floor(moon / NAKSHATRA_SPAN);

  // The Hindu day runs sunrise to sunrise: a birth before sunrise belongs to the previous vara.
  const date = zoneDate(utcMs, timeZone);
  const today = sunTimes(date, input);
  const varaDate = today.rise !== null && utcMs < today.rise ? previousDate(date) : date;
  const weekday = WEEKDAYS[weekdayOf(varaDate)];

  const month = amantaMonthIndex(utcMs);
  const purnimanta = tithi.paksha === 'Krishna' ? (month + 1) % 12 : month;
  const gregorianYear = Number(date.slice(0, 4));
  const gregorianMonth = Number(date.slice(5, 7));
  const beforeNewYear = month >= SAMVAT.lateMonthsFrom && gregorianMonth <= SAMVAT.newYearByMonth;
  const vikramSamvat = gregorianYear + SAMVAT.vikramOffset - (beforeNewYear ? 1 : 0);

  return {
    weekday: weekday.english,
    vara: weekday.vara,
    tithiNumber,
    paksha: tithi.paksha,
    tithi: tithi.name,
    nakshatra: NAKSHATRAS[nak],
    nakshatraPada: Math.floor((moon % NAKSHATRA_SPAN) / PADA_SPAN) + 1,
    yoga: YOGAS[Math.floor(norm360(sun + moon) / NAKSHATRA_SPAN)],
    karana: karanaName(elongation),
    sunrise: today.rise === null ? null : zoneTime(today.rise, timeZone),
    sunset: today.set === null ? null : zoneTime(today.set, timeZone),
    amantaMonth: LUNAR_MONTHS[month],
    purnimantaMonth: LUNAR_MONTHS[purnimanta],
    vikramSamvat,
    shakaSamvat: vikramSamvat - SAMVAT.shakaFromVikram,
  };
}
