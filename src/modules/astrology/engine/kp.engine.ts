/**
 * Krishnamurti Paddhati: Placidus cusps on the KP ayanamsa, sign / star / sub / sub-sub lords,
 * and the four-level significators. Pure — no Nest, DB or HTTP.
 */
import {
  ChartCode,
  DASHA_ORDER,
  DASHA_TOTAL_YEARS,
  GRAHA_ORDER,
  GRAHAS,
  GrahaCode,
  KP_NOTES,
  NAKSHATRA_SPAN,
  NAKSHATRAS,
  SIGN_LORDS,
  SIGNS,
} from '../constants';
import {
  KpChart,
  KpCusp,
  KpHouseSignificator,
  KpLords,
  KpPlanet,
  KpPlanetSignificator,
} from '../interfaces/kp.interface';
import { formatDms, signOf } from './chart.utils';
import { grahaState, krishnamurtiAyanamsa, lahiriAyanamsa, norm360 } from './ephemeris.engine';
import { tropicalPlacidusCusps } from './lagna.engine';

export interface KpInput {
  profileId: string;
  name: string;
  utcMs: number;
  latitude: number;
  longitude: number;
}

const forward = (a: number, b: number) => norm360(b - a);
const round = (x: number) => Math.round(x * 1e6) / 1e6;

/**
 * The Vimshottari part of `span` that `offset` falls in, counting from `first`: each lord gets
 * span × years / 120. Returns the lord, the offset inside its part and the part's length.
 */
function vimshottariPart(first: GrahaCode, offset: number, span: number) {
  const start = DASHA_ORDER.indexOf(first);
  let acc = 0;
  for (let k = 0; k < 9; k++) {
    const lord = DASHA_ORDER[(start + k) % 9];
    const part = (span * GRAHAS[lord].dashaYears) / DASHA_TOTAL_YEARS;
    if (offset < acc + part || k === 8) return { lord, offset: offset - acc, span: part };
    acc += part;
  }
  throw new Error('unreachable');
}

/** Sign, star, sub and sub-sub lords of a sidereal longitude. */
export function kpLords(longitude: number): KpLords {
  const lon = norm360(longitude);
  const nak = Math.floor(lon / NAKSHATRA_SPAN);
  const star = DASHA_ORDER[nak % 9];
  const sub = vimshottariPart(star, lon - nak * NAKSHATRA_SPAN, NAKSHATRA_SPAN);
  const subSub = vimshottariPart(sub.lord, sub.offset, sub.span);
  return { sign: SIGN_LORDS[signOf(lon) - 1], star, sub: sub.lord, subSub: subSub.lord };
}

/** Placidus house (1..12) of a longitude, given the twelve cusps. */
export function placidusHouse(cusps: number[], lon: number): number {
  const i = cusps.findIndex((c, k) => forward(c, lon) < forward(c, cusps[(k + 1) % 12]));
  return i < 0 ? 1 : i + 1;
}

/** Four-level significators of each graha from the cusps and graha longitudes. */
export function kpSignificators(
  cusps: number[],
  grahas: { code: GrahaCode; longitude: number }[],
): KpPlanetSignificator[] {
  const houseOf = new Map(grahas.map((g) => [g.code, placidusHouse(cusps, g.longitude)]));
  const signOfGraha = new Map(grahas.map((g) => [g.code, signOf(g.longitude)]));
  const cuspLords = cusps.map((c) => SIGN_LORDS[signOf(c) - 1]);
  /** Houses whose cusp sign the graha rules; a node borrows its sign lord's (agent rule). */
  const owned = (g: GrahaCode): number[] => {
    if (g === 'Ra' || g === 'Ke') return owned(SIGN_LORDS[signOfGraha.get(g)! - 1]);
    return cuspLords.flatMap((lord, i) => (lord === g ? [i + 1] : []));
  };

  return grahas.map((g) => {
    const star = kpLords(g.longitude).star;
    return {
      graha: g.code,
      a: [houseOf.get(star)!],
      b: [houseOf.get(g.code)!],
      c: owned(star),
      d: owned(g.code),
    };
  });
}

/** The same table read by house: which grahas signify it at each level. */
export function houseSignificators(planets: KpPlanetSignificator[]): KpHouseSignificator[] {
  return Array.from({ length: 12 }, (_, i) => {
    const house = i + 1;
    const at = (level: 'a' | 'b' | 'c' | 'd') =>
      planets.filter((p) => p[level].includes(house)).map((p) => p.graha);
    return { house, a: at('a'), b: at('b'), c: at('c'), d: at('d') };
  });
}

export function kpChart(input: KpInput): KpChart {
  const { utcMs } = input;
  const ayanamsa = krishnamurtiAyanamsa(utcMs);
  const shift = lahiriAyanamsa(utcMs) - ayanamsa;
  const cusps = tropicalPlacidusCusps(utcMs, input.latitude, input.longitude).map((c) =>
    norm360(c - ayanamsa),
  );
  const states = GRAHA_ORDER.map((code) => {
    const s = grahaState(code, utcMs);
    return { code, longitude: norm360(s.longitude + shift), retrograde: s.speed < 0 };
  });

  const cuspRows: KpCusp[] = cusps.map((lon, i) => ({
    house: i + 1,
    longitude: round(lon),
    sign: SIGNS[signOf(lon) - 1],
    degree: formatDms(lon % 30),
    lords: kpLords(lon),
  }));

  const planetRow = (code: ChartCode, lon: number, retrograde: boolean): KpPlanet => ({
    code,
    name: code === 'As' ? 'Ascendant' : GRAHAS[code].name,
    longitude: round(lon),
    sign: SIGNS[signOf(lon) - 1],
    degree: formatDms(lon % 30),
    nakshatra: NAKSHATRAS[Math.floor(lon / NAKSHATRA_SPAN)],
    house: placidusHouse(cusps, lon),
    retrograde,
    lords: kpLords(lon),
  });

  const planetSignificators = kpSignificators(cusps, states);
  const houseSigns = cusps.map(signOf);

  return {
    profileId: input.profileId,
    name: input.name,
    ayanamsa: round(ayanamsa),
    cusps: cuspRows,
    planets: [
      planetRow('As', cusps[0], false),
      ...states.map((s) => planetRow(s.code, s.longitude, s.retrograde)),
    ],
    planetSignificators,
    houseSignificators: houseSignificators(planetSignificators),
    chart: {
      ascSign: houseSigns[0],
      ascSignName: SIGNS[houseSigns[0] - 1],
      houseSigns,
      placements: states.map((s) => ({
        code: s.code,
        sign: signOf(s.longitude),
        house: placidusHouse(cusps, s.longitude),
        retrograde: s.retrograde,
      })),
    },
    notes: KP_NOTES,
  };
}
