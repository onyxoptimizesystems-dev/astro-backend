/** Ascendant (lagna). Pure — no Nest, DB or HTTP. */
import { lahiriAyanamsa, norm360 } from './ephemeris.engine';
import { centuries, julianDay } from './time.utils';

const RAD = Math.PI / 180;

/** Greenwich mean sidereal time, degrees (Meeus 12.4). */
export function gmst(ms: number): number {
  const T = centuries(ms);
  return norm360(
    280.46061837 +
      360.98564736629 * (julianDay(ms) - 2451545) +
      0.000387933 * T * T -
      (T * T * T) / 38710000,
  );
}

/** Mean obliquity of the ecliptic, degrees (Meeus 22.2, short form). */
export const meanObliquity = (ms: number) => 23.439291111 - 0.0130042 * centuries(ms);

/** Tropical ascendant on the mean equinox of date for a place (east longitude positive). */
export function tropicalAscendant(ms: number, lat: number, lon: number): number {
  const ramc = norm360(gmst(ms) + lon) * RAD;
  const eps = meanObliquity(ms) * RAD;
  const phi = lat * RAD;
  const asc = Math.atan2(
    Math.cos(ramc),
    -(Math.sin(ramc) * Math.cos(eps) + Math.tan(phi) * Math.sin(eps)),
  );
  return norm360(asc / RAD);
}

/** Sidereal (Lahiri) lagna, 0–360°. */
export function siderealAscendant(ms: number, lat: number, lon: number): number {
  return norm360(tropicalAscendant(ms, lat, lon) - lahiriAyanamsa(ms));
}

/** Tropical midheaven (MC, the 10th-house cusp) on the mean equinox of date. */
export function tropicalMidheaven(ms: number, lon: number): number {
  const ramc = norm360(gmst(ms) + lon) * RAD;
  const eps = meanObliquity(ms) * RAD;
  return norm360(Math.atan2(Math.sin(ramc), Math.cos(ramc) * Math.cos(eps)) / RAD);
}

/** Sidereal (Lahiri) midheaven, 0–360°. */
export function siderealMidheaven(ms: number, lon: number): number {
  return norm360(tropicalMidheaven(ms, lon) - lahiriAyanamsa(ms));
}

/** Iterations for the Placidus semi-arc search; it converges to < 0.001″ well before this. */
const PLACIDUS_ITERATIONS = 30;

/**
 * Tropical Placidus cusps 1..12 (mean equinox of date). Houses 11/12 and 9/8 trisect the
 * diurnal semi-arc of the point on the ecliptic; houses 2, 3, 5, 6 are their opposites.
 * Above the polar circles Placidus is undefined; the semi-arc is clamped there.
 */
export function tropicalPlacidusCusps(ms: number, lat: number, lon: number): number[] {
  const ramc = norm360(gmst(ms) + lon);
  const eps = meanObliquity(ms) * RAD;
  const tanPhi = Math.tan(lat * RAD);
  const eclipticAt = (alpha: number) =>
    norm360(Math.atan2(Math.sin(alpha * RAD), Math.cos(alpha * RAD) * Math.cos(eps)) / RAD);

  /** Cusp whose hour angle is `f` of its diurnal semi-arc, east (+) or west (−) of the MC. */
  const cusp = (f: number) => {
    let alpha = ramc + f * 90;
    for (let i = 0; i < PLACIDUS_ITERATIONS; i++) {
      const decl = Math.asin(Math.sin(eps) * Math.sin(eclipticAt(alpha) * RAD));
      const x = Math.max(-1, Math.min(1, tanPhi * Math.tan(decl)));
      const dsa = 90 + Math.asin(x) / RAD;
      alpha = ramc + f * dsa;
    }
    return eclipticAt(alpha);
  };

  const c: number[] = [];
  c[1] = tropicalAscendant(ms, lat, lon);
  c[10] = tropicalMidheaven(ms, lon);
  c[11] = cusp(1 / 3);
  c[12] = cusp(2 / 3);
  c[9] = cusp(-1 / 3);
  c[8] = cusp(-2 / 3);
  c[7] = norm360(c[1] + 180);
  c[4] = norm360(c[10] + 180);
  c[5] = norm360(c[11] + 180);
  c[6] = norm360(c[12] + 180);
  c[3] = norm360(c[9] + 180);
  c[2] = norm360(c[8] + 180);
  return c.slice(1);
}
