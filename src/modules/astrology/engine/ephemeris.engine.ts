/**
 * Sidereal graha longitudes. Pure — no Nest, DB or HTTP.
 *
 * Positions come from astronomy-engine (VSOP87 planets, full ELP lunar series; accurate to
 * well under an arcminute), as geocentric apparent longitudes on the true ecliptic of date.
 * Nutation is removed so they refer to the mean equinox, then the Lahiri ayanamsa is
 * subtracted — the same convention as Swiss Ephemeris' SIDM_LAHIRI.
 */
import { Body, Ecliptic, EclipticGeoMoon, GeoVector, MakeTime } from 'astronomy-engine';
import { GrahaCode } from '../constants';
import { centuries, DAY_MS } from './time.utils';

const RAD = Math.PI / 180;
export const norm360 = (x: number) => ((x % 360) + 360) % 360;
export const norm180 = (x: number) => norm360(x + 180) - 180;

/** Lahiri reference: 23.245524743° at JD 2435553.5 (21 Mar 1956), precessed with IAU 2006 p_A. */
const LAHIRI_T0 = (2435553.5 - 2451545) / 36525;
const LAHIRI_AT_T0 = 23.245524743;
export const generalPrecession = (T: number) => (5028.796195 * T + 1.1054348 * T * T) / 3600;

/** Lahiri (Chitrapaksha) ayanamsa relative to the mean equinox of date, degrees. */
export function lahiriAyanamsa(ms: number): number {
  return LAHIRI_AT_T0 + generalPrecession(centuries(ms)) - generalPrecession(LAHIRI_T0);
}

/** Krishnamurti (KP) reference: 22.363889° at JD 2415020.0 (Swiss Ephemeris SIDM_KRISHNAMURTI). */
const KP_T0 = (2415020.0 - 2451545) / 36525;
const KP_AT_T0 = 22.363889;

/** Krishnamurti ayanamsa, mean equinox of date, degrees (a few arcminutes below Lahiri). */
export function krishnamurtiAyanamsa(ms: number): number {
  return KP_AT_T0 + generalPrecession(centuries(ms)) - generalPrecession(KP_T0);
}

/** Nutation in longitude (IAU 1980, main terms), degrees. */
export function nutationLongitude(ms: number): number {
  const T = centuries(ms);
  const omega = 125.04452 - 1934.136261 * T;
  const Ls = 280.4665 + 36000.7698 * T;
  const Lm = 218.3165 + 481267.8813 * T;
  const s = (d: number) => Math.sin(d * RAD);
  return (-17.2 * s(omega) - 1.32 * s(2 * Ls) - 0.23 * s(2 * Lm) + 0.21 * s(2 * omega)) / 3600;
}

/** Mean ascending lunar node (Meeus 47.7), mean equinox of date, degrees. */
export function meanNode(ms: number): number {
  const T = centuries(ms);
  return norm360(125.0445479 - 1934.1362891 * T + 0.0020754 * T * T + (T * T * T) / 467441);
}

const BODIES: Partial<Record<GrahaCode, Body>> = {
  Su: Body.Sun,
  Ma: Body.Mars,
  Me: Body.Mercury,
  Ju: Body.Jupiter,
  Ve: Body.Venus,
  Sa: Body.Saturn,
};

/** Tropical longitude on the mean equinox of date. Rahu/Ketu use the mean node. */
function tropical(code: GrahaCode, ms: number): number {
  if (code === 'Ra') return meanNode(ms);
  if (code === 'Ke') return norm360(meanNode(ms) + 180);
  const time = MakeTime(new Date(ms));
  const apparent =
    code === 'Mo' ? EclipticGeoMoon(time).lon : Ecliptic(GeoVector(BODIES[code]!, time, true)).elon;
  return norm360(apparent - nutationLongitude(ms));
}

/** Sidereal (Lahiri) longitude, 0–360°. */
export function siderealLongitude(code: GrahaCode, ms: number): number {
  return norm360(tropical(code, ms) - lahiriAyanamsa(ms));
}

export interface GrahaState {
  code: GrahaCode;
  longitude: number;
  /** Degrees per day; negative = retrograde. */
  speed: number;
}

/** Longitude and daily motion of one graha (motion from a ±12 h central difference). */
export function grahaState(code: GrahaCode, ms: number): GrahaState {
  const half = DAY_MS / 2;
  const speed = norm180(siderealLongitude(code, ms + half) - siderealLongitude(code, ms - half));
  return { code, longitude: siderealLongitude(code, ms), speed };
}
