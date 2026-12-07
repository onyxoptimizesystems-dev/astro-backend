/**
 * Pure panchang maths — no Nest, DB or HTTP. Positions use the low-precision
 * series from Meeus, "Astronomical Algorithms" (Sun ch. 25, Moon ch. 47),
 * accurate to well under a minute of arc, which is plenty for tithi and
 * nakshatra (each 12° / 13°20′ wide). Sidereal longitudes use the Lahiri
 * ayanamsa. Every value is taken at local sunrise, as a panchang does.
 */

export interface Place {
  lat: number;
  lon: number;
  /** Minutes east of UTC (IST = 330). */
  tzOffsetMinutes: number;
}

/** Numeric panchang for one civil day. Indexes are 0-based unless noted. */
export interface PanchangValues {
  /** YYYY-MM-DD (local civil date). */
  date: string;
  /** 0 = Sunday. */
  weekday: number;
  /** 1–30 counted from Shukla Pratipada; 15 = Purnima, 30 = Amavasya. */
  tithi: number;
  /** 1–27 (Ashwini = 1). */
  nakshatra: number;
  /** The Sun's nakshatra, 1–27. */
  sunNakshatra: number;
  /** 1–27 (Vishkambha = 1). */
  yoga: number;
  /** Sidereal sign of the Sun, 0 = Mesha. */
  sunSign: number;
  /** Sidereal sign of the Moon, 0 = Mesha. */
  moonSign: number;
  /** Amanta lunar month, 0 = Chaitra. */
  lunarMonth: number;
  adhikMaas: boolean;
  /** Local times, HH:MM. Null when the Sun does not rise or set that day. */
  sunrise: string | null;
  sunset: string | null;
  /** Local HH:MM when the tithi changes, if that happens before sunset; else null (lasts all daytime). */
  tithiEndsAt: string | null;
  /** Local HH:MM when the nakshatra changes, if before sunset; else null. */
  nakshatraEndsAt: string | null;
  rahuKaal: { start: string; end: string } | null;
}

const RAD = Math.PI / 180;
const DAY_MS = 86_400_000;
const NAKSHATRA_SPAN = 360 / 27;
const SYNODIC_MONTH = 29.530588;
/** Mean daily gain of the Moon over the Sun, degrees. */
const MEAN_ELONGATION_RATE = 360 / SYNODIC_MONTH;
/** Standard altitude of the Sun's upper limb at rise/set, with refraction. */
const SUNRISE_ALTITUDE = -0.833;

const norm360 = (x: number) => ((x % 360) + 360) % 360;
const norm180 = (x: number) => norm360(x + 180) - 180;
const sin = (deg: number) => Math.sin(deg * RAD);
const cos = (deg: number) => Math.cos(deg * RAD);

const julianDay = (ms: number) => ms / DAY_MS + 2440587.5;
const centuries = (ms: number) => (julianDay(ms) - 2451545) / 36525;

/** Nutation in longitude, degrees (main term only). */
const nutation = (T: number) => -0.00478 * sin(125.04 - 1934.136 * T);

/** Apparent tropical longitude of the Sun, degrees. */
export function sunLongitude(ms: number): number {
  const T = centuries(ms);
  const L0 = 280.46646 + 36000.76983 * T + 0.0003032 * T * T;
  const M = 357.52911 + 35999.05029 * T - 0.0001537 * T * T;
  const C =
    (1.914602 - 0.004817 * T - 0.000014 * T * T) * sin(M) +
    (0.019993 - 0.000101 * T) * sin(2 * M) +
    0.000289 * sin(3 * M);
  return norm360(L0 + C - 0.00569 + nutation(T));
}

/** [coefficient (1e-6 °), D, M, M′, F] — the largest periodic terms of Meeus table 47.A. */
const MOON_TERMS: readonly (readonly [number, number, number, number, number])[] = [
  [6288774, 0, 0, 1, 0],
  [1274027, 2, 0, -1, 0],
  [658314, 2, 0, 0, 0],
  [213618, 0, 0, 2, 0],
  [-185116, 0, 1, 0, 0],
  [-114332, 0, 0, 0, 2],
  [58793, 2, 0, -2, 0],
  [57066, 2, -1, -1, 0],
  [53322, 2, 0, 1, 0],
  [45758, 2, -1, 0, 0],
  [-40923, 0, 1, -1, 0],
  [-34720, 1, 0, 0, 0],
  [-30383, 0, 1, 1, 0],
  [15327, 2, 0, 0, -2],
  [-12528, 0, 0, 1, 2],
  [10980, 0, 0, 1, -2],
  [10675, 4, 0, -1, 0],
  [10034, 0, 0, 3, 0],
  [8548, 4, 0, -2, 0],
  [-7888, 2, 1, -1, 0],
  [-6766, 2, 1, 0, 0],
  [-5163, 1, 0, -1, 0],
  [4987, 1, 1, 0, 0],
  [4036, 2, -1, 1, 0],
  [3994, 2, 0, 2, 0],
  [3861, 4, 0, 0, 0],
  [3665, 2, 0, -3, 0],
  [-2689, 0, 1, -2, 0],
  [-2602, 2, 0, -1, 2],
  [2390, 2, -1, -2, 0],
  [-2348, 1, 0, 1, 0],
  [2236, 2, -2, 0, 0],
  [-2120, 0, 1, 2, 0],
  [-2069, 0, 2, 0, 0],
];

/** Apparent tropical longitude of the Moon, degrees. */
export function moonLongitude(ms: number): number {
  const T = centuries(ms);
  const Lp = 218.3164477 + 481267.88123421 * T;
  const D = 297.8501921 + 445267.1114034 * T;
  const M = 357.5291092 + 35999.0502909 * T;
  const Mp = 134.9633964 + 477198.8675055 * T;
  const F = 93.272095 + 483202.0175233 * T;
  const E = 1 - 0.002516 * T;
  let sum = 0;
  for (const [c, d, m, mp, f] of MOON_TERMS) {
    const eFactor = Math.abs(m) === 2 ? E * E : m !== 0 ? E : 1;
    sum += c * eFactor * sin(d * D + m * M + mp * Mp + f * F);
  }
  const A1 = 119.75 + 131.849 * T;
  const A2 = 53.09 + 479264.29 * T;
  sum += 3958 * sin(A1) + 1962 * sin(Lp - F) + 318 * sin(A2);
  return norm360(Lp + sum / 1e6 + nutation(T));
}

/** Lahiri (Chitrapaksha) ayanamsa, degrees — linear fit, good to about 1′ this century. */
export function lahiriAyanamsa(ms: number): number {
  return 23.85306 + 1.39688 * centuries(ms);
}

const sidereal = (tropical: number, ms: number) => norm360(tropical - lahiriAyanamsa(ms));

/** Moon minus Sun, 0–360°. */
const elongation = (ms: number) => norm360(moonLongitude(ms) - sunLongitude(ms));

/** The new moon nearest before `ms` (or after, with direction 1). */
function newMoon(ms: number, direction: -1 | 1): number {
  let t = direction < 0 ? ms - (elongation(ms) / MEAN_ELONGATION_RATE) * DAY_MS : ms + ((360 - elongation(ms)) / MEAN_ELONGATION_RATE) * DAY_MS;
  for (let i = 0; i < 4; i++) {
    t -= (norm180(elongation(t)) / MEAN_ELONGATION_RATE) * DAY_MS;
  }
  return t;
}

/** Mean daily motion of the Moon, degrees. */
const MOON_DAILY_MOTION = 13.176;

/** When the tithi current at `ms` ends (elongation reaches the next multiple of 12°). */
function tithiEnd(ms: number): number {
  const target = (Math.floor(elongation(ms) / 12) + 1) * 12;
  let t = ms;
  for (let i = 0; i < 5; i++) t += (norm180(target - elongation(t)) / MEAN_ELONGATION_RATE) * DAY_MS;
  return t;
}

/** When the nakshatra current at `ms` ends (the Moon reaches the next 13°20′ boundary). */
function nakshatraEnd(ms: number): number {
  const moonAt = (t: number) => sidereal(moonLongitude(t), t);
  const target = (Math.floor(moonAt(ms) / NAKSHATRA_SPAN) + 1) * NAKSHATRA_SPAN;
  let t = ms;
  for (let i = 0; i < 5; i++) t += (norm180(target - moonAt(t)) / MOON_DAILY_MOTION) * DAY_MS;
  return t;
}

const signAt = (ms: number) => Math.floor(sidereal(sunLongitude(ms), ms) / 30);

/**
 * Amanta month: named from the Sun's sign at the new moon that starts it
 * (Sun in Meena → Chaitra). If the next new moon finds the Sun in the same
 * sign, no sankranti fell in the month and it is adhik (extra).
 */
function lunarMonthAt(ms: number): { month: number; adhik: boolean } {
  const start = newMoon(ms, -1);
  const end = newMoon(start + 2 * DAY_MS, 1);
  const startSign = signAt(start);
  const adhik = startSign === signAt(end);
  return { month: (startSign + 1) % 12, adhik };
}

/** Sunrise and sunset in UTC ms for the local civil date, or null in polar day/night. */
export function sunTimes(date: string, place: Place): { rise: number; set: number } | null {
  const [y, m, d] = date.split('-').map(Number);
  const localNoonUtc = Date.UTC(y, m - 1, d, 12) - place.tzOffsetMinutes * 60_000;
  const T = centuries(localNoonUtc);
  const lambda = sunLongitude(localNoonUtc);
  const eps = 23.439291 - 0.0130042 * T;
  const decl = Math.asin(sin(eps) * sin(lambda)) / RAD;
  const ra = norm360(Math.atan2(cos(eps) * sin(lambda), cos(lambda)) / RAD);
  const L0 = norm360(280.46646 + 36000.76983 * T);
  const eqTimeMin = 4 * norm180(L0 - 0.0057183 - ra);
  const cosH = (sin(SUNRISE_ALTITUDE) - sin(place.lat) * sin(decl)) / (cos(place.lat) * cos(decl));
  if (cosH < -1 || cosH > 1) return null;
  const H = Math.acos(cosH) / RAD;
  const noonUtcMin = 720 - 4 * place.lon - eqTimeMin;
  const midnightUtc = Date.UTC(y, m - 1, d);
  return {
    rise: midnightUtc + (noonUtcMin - 4 * H) * 60_000,
    set: midnightUtc + (noonUtcMin + 4 * H) * 60_000,
  };
}

/** HH:MM local time for a UTC instant. */
export function localClock(ms: number, tzOffsetMinutes: number): string {
  const d = new Date(ms + tzOffsetMinutes * 60_000);
  return `${String(d.getUTCHours()).padStart(2, '0')}:${String(d.getUTCMinutes()).padStart(2, '0')}`;
}

/** Today's local civil date, YYYY-MM-DD. */
export function localDate(ms: number, tzOffsetMinutes: number): string {
  return new Date(ms + tzOffsetMinutes * 60_000).toISOString().slice(0, 10);
}

/** YYYY-MM-DD plus n days. */
export function addDays(date: string, n: number): string {
  const [y, m, d] = date.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10);
}

/** Rahu Kaal: one eighth of the daytime, which eighth depends on the weekday. */
function rahuKaal(rise: number, set: number, weekday: number, parts: readonly number[], tz: number) {
  const eighth = (set - rise) / 8;
  const start = rise + (parts[weekday] - 1) * eighth;
  return { start: localClock(start, tz), end: localClock(start + eighth, tz) };
}

/**
 * The panchang of one civil day at `place`, taken at local sunrise (local
 * 06:00 if the Sun does not rise).
 */
export function computePanchang(date: string, place: Place, rahuKaalParts: readonly number[]): PanchangValues {
  const [y, m, d] = date.split('-').map(Number);
  const times = sunTimes(date, place);
  const at = times?.rise ?? Date.UTC(y, m - 1, d, 6) - place.tzOffsetMinutes * 60_000;
  const weekday = new Date(Date.UTC(y, m - 1, d)).getUTCDay();

  const sun = sidereal(sunLongitude(at), at);
  const moon = sidereal(moonLongitude(at), at);
  const { month, adhik } = lunarMonthAt(at);
  const sunsetAt = times?.set ?? at + DAY_MS / 2;
  const endsInDaylight = (end: number) => (end < sunsetAt ? localClock(end, place.tzOffsetMinutes) : null);

  return {
    date,
    weekday,
    tithi: Math.floor(norm360(moon - sun) / 12) + 1,
    nakshatra: Math.floor(moon / NAKSHATRA_SPAN) + 1,
    sunNakshatra: Math.floor(sun / NAKSHATRA_SPAN) + 1,
    yoga: Math.floor(norm360(sun + moon) / NAKSHATRA_SPAN) + 1,
    sunSign: Math.floor(sun / 30),
    moonSign: Math.floor(moon / 30),
    lunarMonth: month,
    adhikMaas: adhik,
    sunrise: times ? localClock(times.rise, place.tzOffsetMinutes) : null,
    sunset: times ? localClock(times.set, place.tzOffsetMinutes) : null,
    tithiEndsAt: endsInDaylight(tithiEnd(at)),
    nakshatraEndsAt: endsInDaylight(nakshatraEnd(at)),
    rahuKaal: times ? rahuKaal(times.rise, times.set, weekday, rahuKaalParts, place.tzOffsetMinutes) : null,
  };
}
