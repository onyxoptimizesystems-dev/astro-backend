/**
 * Shad Bala: the six strengths of the seven grahas (BPHS ch. 27, as tabulated by B. V. Raman).
 * Pure — no Nest, DB or HTTP. Simplifications are listed in SHADBALA_NOTES.
 */
import {
  CHESHTA_CLASSES,
  DAY_STRONG,
  DIG_STRONG_AT,
  DREKKANA_FAVOURED,
  DREKKANA_POINTS,
  EVEN_SIGN_GRAHAS,
  EXALTATION_POINT,
  HORA_ORDER,
  KALA_LORD_POINTS,
  KALI_EPOCH_JD,
  KENDRADI_POINTS,
  MEAN_MOTION,
  MOOLATRIKONA,
  NAISARGIKA,
  NATURAL_BENEFICS,
  NIGHT_STRONG,
  OJAYUGMA_POINTS,
  REQUIRED_RUPAS,
  RETROGRADE_CHESHTA,
  SAPTAVARGA_CODES,
  SAPTAVARGA_POINTS,
  SHADBALA_GRAHAS,
  SHADBALA_NOTES,
  SHADBALA_NOTES_HI,
  ShadbalaGraha,
  SIGN_LORDS,
  SPECIAL_ASPECTS,
  TRIBHAGA_LORDS,
  WEEKDAY_LORDS,
} from '../constants';
import { Friendship } from '../interfaces/birth-details.interface';
import { Bhava, Shadbala, ShadbalaRow } from '../interfaces/divisional.interface';
import { bhavaOf } from './bhava.engine';
import { signOf } from './chart.utils';
import { lahiriAyanamsa, norm180, norm360 } from './ephemeris.engine';
import { gmst, meanObliquity } from './lagna.engine';
import { sunTimes } from './panchang.engine';
import { DAY_MS, julianDay, previousDate, zoneDate } from './time.utils';
import { vargaByCode, vargaSign } from './varga.engine';

const RAD = Math.PI / 180;
const HOUR_MS = 3_600_000;

export interface ShadbalaInput {
  utcMs: number;
  latitude: number;
  longitude: number;
  timeZone: string;
  /** Sidereal lagna and MC. */
  ascendant: number;
  midheaven: number;
  /** Sidereal longitude and daily speed (negative = retrograde) of each of the seven. */
  grahas: { code: ShadbalaGraha; longitude: number; speed: number }[];
  bhavas: Bhava[];
  friendship: Friendship;
}

type Lon = Record<ShadbalaGraha, number>;

// ── Sthana bala ───────────────────────────────────────────────────────────────────────────

const uchcha = (g: ShadbalaGraha, lon: number) =>
  Math.abs(norm180(lon - (EXALTATION_POINT[g] + 180))) / 3;

function saptavargaja(g: ShadbalaGraha, lon: number, friendship: Friendship): number {
  const row = friendship.grahas.indexOf(g);
  return SAPTAVARGA_CODES.reduce((sum, code) => {
    const sign = vargaSign(vargaByCode(code)!, lon);
    const mt = MOOLATRIKONA[g];
    const deg = norm360(lon) % 30;
    if (code === 'D1' && sign === mt.sign && deg >= mt.from && deg < mt.to) {
      return sum + SAPTAVARGA_POINTS.moolatrikona;
    }
    const lord = SIGN_LORDS[sign - 1];
    if (lord === g) return sum + SAPTAVARGA_POINTS.own;
    const relation = friendship.compound[row][friendship.grahas.indexOf(lord)];
    return sum + (relation ? SAPTAVARGA_POINTS[relation] : 0);
  }, 0);
}

function ojayugma(g: ShadbalaGraha, lon: number): number {
  const wantsEven = EVEN_SIGN_GRAHAS.includes(g);
  return [signOf(lon), vargaSign(vargaByCode('D9')!, lon)].reduce(
    (sum, sign) => sum + ((sign % 2 === 0) === wantsEven ? OJAYUGMA_POINTS : 0),
    0,
  );
}

function kendradi(bhavas: Bhava[], lon: number): number {
  const house = bhavaOf(bhavas, lon);
  if (house % 3 === 1) return KENDRADI_POINTS.kendra;
  if (house % 3 === 2) return KENDRADI_POINTS.panapara;
  return KENDRADI_POINTS.apoklima;
}

const drekkana = (g: ShadbalaGraha, lon: number) =>
  Math.floor((norm360(lon) % 30) / 10) === DREKKANA_FAVOURED[g] ? DREKKANA_POINTS : 0;

// ── Dig bala ──────────────────────────────────────────────────────────────────────────────

function dig(g: ShadbalaGraha, lon: number, asc: number, mc: number): number {
  const point = { asc, mc, desc: asc + 180, ic: mc + 180 }[DIG_STRONG_AT[g]];
  return (180 - Math.abs(norm180(lon - point))) / 3;
}

// ── Kala bala ─────────────────────────────────────────────────────────────────────────────

/** Where the birth falls: day or night, which third of it, and the hours since sunrise. */
function dayPart(input: ShadbalaInput) {
  const { utcMs, timeZone } = input;
  const place = { latitude: input.latitude, longitude: input.longitude, timeZone };
  const date = zoneDate(utcMs, timeZone);
  const today = sunTimes(date, place);
  if (today.rise === null || today.set === null) return null;
  const nextDate = zoneDate(today.rise + DAY_MS, timeZone);

  if (utcMs < today.rise) {
    const yesterday = sunTimes(previousDate(date), place);
    if (yesterday.rise === null || yesterday.set === null) return null;
    return {
      day: false,
      third: Math.floor((3 * (utcMs - yesterday.set)) / (today.rise - yesterday.set)),
      sunrise: yesterday.rise,
      varaDate: previousDate(date),
    };
  }
  if (utcMs < today.set) {
    return {
      day: true,
      third: Math.floor((3 * (utcMs - today.rise)) / (today.set - today.rise)),
      sunrise: today.rise,
      varaDate: date,
    };
  }
  const nextRise = sunTimes(nextDate, place).rise;
  if (nextRise === null) return null;
  return {
    day: false,
    third: Math.floor((3 * (utcMs - today.set)) / (nextRise - today.set)),
    sunrise: today.rise,
    varaDate: date,
  };
}

/** Lords of the Kali-epoch year, month, weekday and hora of the birth. */
function kalaLords(input: ShadbalaInput, part: NonNullable<ReturnType<typeof dayPart>>) {
  const ahargana = Math.round(julianDay(Date.parse(`${part.varaDate}T00:00:00Z`)) - KALI_EPOCH_JD);
  // The epoch was a Friday (index 5 from Sunday).
  const weekdayOfDay = (n: number) => (n + 5) % 7;
  const vara = WEEKDAY_LORDS[weekdayOfDay(ahargana)];
  const hours = Math.floor((input.utcMs - part.sunrise) / HOUR_MS);
  return {
    abda: WEEKDAY_LORDS[weekdayOfDay(Math.floor(ahargana / 360) * 360)],
    masa: WEEKDAY_LORDS[weekdayOfDay(Math.floor(ahargana / 30) * 30)],
    vara,
    hora: HORA_ORDER[(HORA_ORDER.indexOf(vara) + hours) % 7],
  };
}

/** Declination of an ecliptic point with zero latitude, degrees. */
function declination(siderealLon: number, ms: number): number {
  const lambda = (siderealLon + lahiriAyanamsa(ms)) * RAD;
  return Math.asin(Math.sin(meanObliquity(ms) * RAD) * Math.sin(lambda)) / RAD;
}

/** The Sun's hour angle, degrees, −180..180 (0 = local noon). */
function sunHourAngle(sunLon: number, input: ShadbalaInput): number {
  const lambda = (sunLon + lahiriAyanamsa(input.utcMs)) * RAD;
  const eps = meanObliquity(input.utcMs) * RAD;
  const ra = Math.atan2(Math.cos(eps) * Math.sin(lambda), Math.cos(lambda)) / RAD;
  return norm180(gmst(input.utcMs) + input.longitude - ra);
}

function ayana(g: ShadbalaGraha, lon: number, ms: number): number {
  const d = declination(lon, ms);
  const kranti = g === 'Me' ? Math.abs(d) : ['Mo', 'Sa'].includes(g) ? -d : d;
  const bala = ((24 + kranti) / 48) * 60;
  return g === 'Su' ? bala * 2 : bala;
}

/** Moon–Sun distance either way, 0..180. */
const moonSunArc = (lon: Lon) => {
  const e = norm360(lon.Mo - lon.Su);
  return e > 180 ? 360 - e : e;
};

function paksha(g: ShadbalaGraha, lon: Lon): number {
  const x = moonSunArc(lon) / 3;
  const bala = NATURAL_BENEFICS.includes(g) ? x : 60 - x;
  return g === 'Mo' ? bala * 2 : bala;
}

function kala(g: ShadbalaGraha, lon: Lon, input: ShadbalaInput): number {
  const h = Math.abs(sunHourAngle(lon.Su, input));
  const nathonnatha = DAY_STRONG.includes(g)
    ? (180 - h) / 3
    : NIGHT_STRONG.includes(g)
      ? h / 3
      : 60;

  const part = dayPart(input);
  let tribhaga = g === 'Ju' ? 60 : 0;
  let lordBala = 0;
  if (part) {
    const lords = part.day ? TRIBHAGA_LORDS.day : TRIBHAGA_LORDS.night;
    if (lords[Math.min(part.third, 2)] === g) tribhaga += 60;
    const k = kalaLords(input, part);
    lordBala =
      (k.abda === g ? KALA_LORD_POINTS.abda : 0) +
      (k.masa === g ? KALA_LORD_POINTS.masa : 0) +
      (k.vara === g ? KALA_LORD_POINTS.vara : 0) +
      (k.hora === g ? KALA_LORD_POINTS.hora : 0);
  }
  return nathonnatha + paksha(g, lon) + tribhaga + lordBala + ayana(g, lon[g], input.utcMs);
}

// ── Cheshta bala ──────────────────────────────────────────────────────────────────────────

function cheshta(g: ShadbalaGraha, lon: Lon, speed: number, ms: number): number {
  if (g === 'Su') return ayana('Su', lon.Su, ms) / 2;
  if (g === 'Mo') return paksha('Mo', lon) / 2;
  if (speed < 0) return RETROGRADE_CHESHTA;
  const ratio = speed / MEAN_MOTION[g];
  return CHESHTA_CLASSES.find(([below]) => ratio < below)![1];
}

// ── Drik bala ─────────────────────────────────────────────────────────────────────────────

/** Aspect strength (virupas) of `from` on a point `arc` degrees ahead of it. */
export function aspectValue(from: ShadbalaGraha, arc: number): number {
  const d = norm360(arc);
  if (SPECIAL_ASPECTS[from]?.some(([a, b]) => d >= a && d < b)) return 60;
  if (d < 30 || d >= 300) return 0;
  if (d < 60) return (d - 30) / 2;
  if (d < 90) return d - 60 + 15;
  if (d < 120) return (120 - d) / 2 + 30;
  if (d < 150) return 150 - d;
  if (d < 180) return (d - 150) * 2;
  return (300 - d) / 2;
}

function drik(g: ShadbalaGraha, lon: Lon): number {
  return (
    SHADBALA_GRAHAS.filter((a) => a !== g).reduce((sum, a) => {
      const v = aspectValue(a, lon[g] - lon[a]);
      return sum + (NATURAL_BENEFICS.includes(a) ? v : -v);
    }, 0) / 4
  );
}

// ── Total ─────────────────────────────────────────────────────────────────────────────────

const r2 = (x: number) => Math.round(x * 100) / 100;

export function shadbala(input: ShadbalaInput): Shadbala {
  const lon = Object.fromEntries(input.grahas.map((g) => [g.code, g.longitude])) as Lon;
  const rows = input.grahas.map((g): Omit<ShadbalaRow, 'rank'> => {
    const l = g.longitude;
    const parts = {
      sthana:
        uchcha(g.code, l) +
        saptavargaja(g.code, l, input.friendship) +
        ojayugma(g.code, l) +
        kendradi(input.bhavas, l) +
        drekkana(g.code, l),
      dig: dig(g.code, l, input.ascendant, input.midheaven),
      kala: kala(g.code, lon, input),
      cheshta: cheshta(g.code, lon, g.speed, input.utcMs),
      naisargika: NAISARGIKA[g.code],
      drik: drik(g.code, lon),
    };
    const total = Object.values(parts).reduce((a, b) => a + b, 0);
    const rupas = total / 60;
    return {
      graha: g.code,
      sthana: r2(parts.sthana),
      dig: r2(parts.dig),
      kala: r2(parts.kala),
      cheshta: r2(parts.cheshta),
      naisargika: r2(parts.naisargika),
      drik: r2(parts.drik),
      total: r2(total),
      rupas: r2(rupas),
      requiredRupas: REQUIRED_RUPAS[g.code],
      ratio: r2(rupas / REQUIRED_RUPAS[g.code]),
    };
  });
  const order = [...rows].sort((a, b) => b.ratio - a.ratio).map((r) => r.graha);
  return {
    rows: rows.map((r) => ({ ...r, rank: order.indexOf(r.graha) + 1 })),
    notes: SHADBALA_NOTES,
    notesHi: SHADBALA_NOTES_HI,
  };
}
