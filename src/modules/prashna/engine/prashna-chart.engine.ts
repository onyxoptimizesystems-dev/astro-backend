/**
 * The prashna chart for the moment of asking: Lahiri sidereal grahas, the lagna with whole-sign
 * houses, D9, panchang, kaal hora and Gulika. Pure — no Nest, DB or HTTP.
 * Reuses the birth-chart engines so both charts always agree.
 */
import { GRAHA_ORDER, GrahaCode, SIGN_LORDS, WEEKDAYS } from '../../astrology/constants';
import { chart, houseFrom, navamsaOf, position, signOf, withCombustion } from '../../astrology/engine/chart.utils';
import { grahaState, norm360 } from '../../astrology/engine/ephemeris.engine';
import { siderealAscendant } from '../../astrology/engine/lagna.engine';
import { panchangAt, sunTimes } from '../../astrology/engine/panchang.engine';
import { DAY_MS, previousDate, zoneDate } from '../../astrology/engine/time.utils';
import {
  DUAL_SIGN_SPLIT_DEGREE,
  DUAL_SIGNS,
  FIXED_SIGNS,
  HORA_SEQUENCE,
  NATURAL_BENEFICS,
  NATURAL_MALEFICS,
  WEEKDAY_LORDS,
} from '../constants';
import { LagnaSource, PrashnaChart, PrashnaGraha } from '../interfaces/prashna.interface';

export interface PrashnaMoment {
  utcMs: number;
  latitude: number;
  longitude: number;
  timeZone: string;
}

interface DayFrame {
  /** Start and end of the day or night half the moment falls in. */
  start: number;
  end: number;
  isDay: boolean;
  /** 0 = Sunday, by the Hindu day (sunrise to sunrise). */
  weekday: number;
}

/** Which half (day or night) the moment falls in, from the local sunrises and sunsets. */
function dayFrame(m: PrashnaMoment, weekdayName: string): DayFrame | null {
  const place = { latitude: m.latitude, longitude: m.longitude, timeZone: m.timeZone };
  const date = zoneDate(m.utcMs, m.timeZone);
  const today = sunTimes(date, place);
  const weekday = WEEKDAYS.findIndex((w) => w.english === weekdayName);
  if (today.rise === null || today.set === null) return null;
  if (m.utcMs >= today.rise && m.utcMs < today.set) {
    return { start: today.rise, end: today.set, isDay: true, weekday };
  }
  if (m.utcMs < today.rise) {
    const prev = sunTimes(previousDate(date), place);
    if (prev.set === null) return null;
    return { start: prev.set, end: today.rise, isDay: false, weekday };
  }
  const next = sunTimes(zoneDate(m.utcMs + DAY_MS, m.timeZone), place);
  if (next.rise === null) return null;
  return { start: today.set, end: next.rise, isDay: false, weekday };
}

/** Kaal hora: twelve equal hours by day and by night, the first ruled by the weekday lord. */
function horaLord(frame: DayFrame, utcMs: number): GrahaCode {
  const hour = Math.floor(((utcMs - frame.start) / (frame.end - frame.start)) * 12);
  const index = (frame.isDay ? 0 : 12) + Math.min(11, Math.max(0, hour));
  const first = HORA_SEQUENCE.indexOf(WEEKDAY_LORDS[frame.weekday]);
  return HORA_SEQUENCE[(first + index) % 7];
}

/**
 * Gulika: the day (or night) is split into eight parts ruled in weekday order, starting with
 * the weekday lord by day and the fifth lord from it by night; Gulika is the lagna rising at the
 * start of Saturn's part.
 */
function gulikaLongitude(frame: DayFrame, m: PrashnaMoment): number {
  const first = frame.isDay ? frame.weekday : (frame.weekday + 4) % 7;
  const part = (6 - first + 7) % 7;
  const start = frame.start + ((frame.end - frame.start) / 8) * part;
  return siderealAscendant(start, m.latitude, m.longitude);
}

/** A lagna chosen by number or letter (P4) instead of the one rising at the moment. */
export interface LagnaOverride {
  longitude: number;
  source: Exclude<LagnaSource, 'time'>;
  label: string;
}

export function buildPrashnaChart(m: PrashnaMoment, lagna: LagnaOverride | null = null): PrashnaChart {
  const states = GRAHA_ORDER.map((c) => grahaState(c, m.utcMs));
  const ascendant = lagna?.longitude ?? siderealAscendant(m.utcMs, m.latitude, m.longitude);
  const ascSign = signOf(ascendant);
  const positions = withCombustion([
    position('As', ascendant, ascSign, false),
    ...states.map((s) => position(s.code, s.longitude, ascSign, s.speed < 0)),
  ]);

  const grahas = {} as Record<GrahaCode, PrashnaGraha>;
  for (const s of states) {
    const p = positions.find((x) => x.code === s.code)!;
    grahas[s.code] = {
      code: s.code,
      longitude: s.longitude,
      sign: p.signNumber,
      degree: norm360(s.longitude) % 30,
      speed: s.speed,
      retrograde: s.speed < 0,
      combust: p.combust,
      dignity: p.dignity,
      house: p.house,
    };
  }

  const panchang = panchangAt(m);
  const frame = dayFrame(m, panchang.weekday);
  const gulikaLon = frame ? gulikaLongitude(frame, m) : null;
  const items = positions
    .filter((p) => p.code !== 'As')
    .map((p) => ({ code: p.code, sign: p.signNumber, retrograde: p.retrograde }));
  const d9Items = positions
    .filter((p) => p.code !== 'As')
    .map((p) => ({ code: p.code, sign: p.navamsaSign, retrograde: p.retrograde }));

  return {
    ...m,
    ascendant,
    ascSign,
    lagnaSource: lagna?.source ?? 'time',
    lagnaInput: lagna?.label ?? null,
    grahas,
    positions,
    d1: chart(ascSign, items),
    d9: chart(navamsaOf(ascendant), d9Items),
    panchang,
    hora: frame
      ? horaLord(frame, m.utcMs)
      : WEEKDAY_LORDS[Math.max(0, WEEKDAYS.findIndex((w) => w.english === panchang.weekday))],
    gulika:
      gulikaLon === null
        ? null
        : {
            longitude: gulikaLon,
            sign: signOf(gulikaLon),
            house: houseFrom(ascSign, signOf(gulikaLon)),
          },
    isDay: frame?.isDay ?? true,
    moonWaxing: norm360(grahas.Mo.longitude - grahas.Su.longitude) < 180,
  };
}

// ── Small chart questions every engine asks ──────────────────

/** Lord of the sign in a given house from the lagna. */
export const lordOfHouse = (c: PrashnaChart, house: number): GrahaCode =>
  SIGN_LORDS[((c.ascSign - 1 + house - 1) % 12 + 12) % 12];

/** Sign in a given house from the lagna. */
export const signOfHouse = (c: PrashnaChart, house: number) => ((c.ascSign - 1 + house - 1) % 12) + 1;

/**
 * Benefic by nature, with the two chart-dependent ones: a waxing Moon is benefic, and Mercury is
 * benefic unless it shares a sign with a malefic.
 */
export function isBenefic(c: PrashnaChart, code: GrahaCode): boolean {
  if (NATURAL_BENEFICS.includes(code)) return true;
  if (code === 'Mo') return c.moonWaxing;
  if (code === 'Me') {
    return !NATURAL_MALEFICS.some((x) => c.grahas[x].sign === c.grahas.Me.sign);
  }
  return false;
}

export const isMalefic = (c: PrashnaChart, code: GrahaCode) => !isBenefic(c, code);

/**
 * The lagna's pace for questions of staying or moving (PT Ch. III st.17-18, p.99): a dual lagna acts
 * as a fixed sign in its first half and as a movable sign in its second half. Only the rules from those
 * stanzas use this; everything else keeps the three-way sign type.
 */
export function lagnaPace(c: PrashnaChart): 'movable' | 'fixed' {
  const type = signType(c.ascSign);
  if (type !== 'dual') return type;
  return c.ascendant % 30 < DUAL_SIGN_SPLIT_DEGREE ? 'fixed' : 'movable';
}

export function signType(sign: number): 'movable' | 'fixed' | 'dual' {
  if (FIXED_SIGNS.includes(sign)) return 'fixed';
  if (DUAL_SIGNS.includes(sign)) return 'dual';
  return 'movable';
}

/**
 * Urdhvamukha (PKV p.171-172): the sign the Sun has just left is rising, the Sun's own sign is
 * falling, the sign ahead of the Sun is sideways; the rest follow the same cycle of three.
 */
export function signFacing(sunSign: number, sign: number): 'rising' | 'falling' | 'sideways' {
  const fromSun = (sign - sunSign + 12) % 3;
  return fromSun === 0 ? 'falling' : fromSun === 1 ? 'sideways' : 'rising';
}
