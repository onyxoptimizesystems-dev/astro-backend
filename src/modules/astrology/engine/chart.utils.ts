/**
 * Chart helpers shared by the birth chart and the transit chart. Pure — no Nest, DB or HTTP.
 */
import {
  ChartCode,
  COMBUST_ORBS,
  DASHA_ORDER,
  GRAHAS,
  NAKSHATRA_SPAN,
  NAKSHATRAS,
  NAVAMSA_SPAN,
  PADA_SPAN,
  SIGN_LORDS,
  SIGNS,
} from '../constants';
import { ChartView, Dignity, PlanetPosition } from '../interfaces/kundali.interface';
import { norm180, norm360 } from './ephemeris.engine';

/** Nakshatra index 0..26 of a sidereal longitude. */
export const nakshatraIndex = (lon: number) => Math.floor(norm360(lon) / NAKSHATRA_SPAN);
/** 1-based sign of a longitude. */
export const signOf = (lon: number) => Math.floor(norm360(lon) / 30) + 1;
/** 1-based D9 sign: the navamsas run on continuously from Mesha. */
export const navamsaOf = (lon: number) => (Math.floor(norm360(lon) / NAVAMSA_SPAN) % 12) + 1;
/** House of a sign counted from a first-house sign, 1..12. */
export const houseFrom = (ascSign: number, sign: number) => ((sign - ascSign + 12) % 12) + 1;

export function formatDms(lonInSign: number): string {
  const totalSec = Math.round(lonInSign * 3600);
  const d = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  const p = (n: number) => String(n).padStart(2, '0');
  return `${p(d)}°${p(m)}′${p(s)}″`;
}

export function dignityOf(code: ChartCode, sign: number): Dignity {
  if (code === 'As') return 'neutral';
  const g = GRAHAS[code];
  if (g.exaltedIn === null) return 'neutral';
  if (sign === g.exaltedIn) return 'exalted';
  if (sign === ((g.exaltedIn + 5) % 12) + 1) return 'debilitated';
  if (g.ownSigns.includes(sign)) return 'own';
  const lord = SIGN_LORDS[sign - 1];
  if (g.friends.includes(lord)) return 'friendly';
  if (g.enemies.includes(lord)) return 'enemy';
  return 'neutral';
}

export function chart(
  ascSign: number,
  items: { code: ChartCode; sign: number; retrograde: boolean }[],
): ChartView {
  return {
    ascSign,
    ascSignName: SIGNS[ascSign - 1],
    houseSigns: Array.from({ length: 12 }, (_, i) => ((ascSign - 1 + i) % 12) + 1),
    placements: items.map((p) => ({ ...p, house: houseFrom(ascSign, p.sign) })),
  };
}

export function position(
  code: ChartCode,
  lon: number,
  ascSign: number,
  retrograde: boolean,
): PlanetPosition {
  const nak = Math.floor(lon / NAKSHATRA_SPAN);
  const sign = signOf(lon);
  return {
    code,
    name: code === 'As' ? 'Ascendant' : GRAHAS[code].name,
    longitude: Math.round(lon * 1e6) / 1e6,
    signNumber: sign,
    sign: SIGNS[sign - 1],
    house: houseFrom(ascSign, sign),
    degree: formatDms(lon % 30),
    nakshatra: NAKSHATRAS[nak],
    nakshatraPada: Math.floor((lon % NAKSHATRA_SPAN) / PADA_SPAN) + 1,
    nakshatraLord: GRAHAS[DASHA_ORDER[nak % 9]].name,
    navamsaSign: navamsaOf(lon),
    retrograde,
    combust: false,
    vargottama: sign === navamsaOf(lon),
    dignity: dignityOf(code, sign),
  };
}

/** Marks the grahas within their combustion orb of the Sun. */
export function withCombustion(planets: PlanetPosition[]): PlanetPosition[] {
  const sun = planets.find((p) => p.code === 'Su');
  if (!sun) return planets;
  return planets.map((p) => {
    const orbs = p.code === 'As' ? undefined : COMBUST_ORBS[p.code];
    if (!orbs) return p;
    const orb = p.retrograde ? orbs[1] : orbs[0];
    return { ...p, combust: Math.abs(norm180(p.longitude - sun.longitude)) <= orb };
  });
}
