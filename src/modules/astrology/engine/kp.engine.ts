/**
 * Krishnamurti Paddhati: Placidus cusps on the KP ayanamsa, sign / star / sub / sub-sub lords,
 * and the four-level significators. Pure — no Nest, DB or HTTP.
 */
import {
  ChartCode,
  DASHA_ORDER,
  DASHA_TOTAL_YEARS,
  GRAHA_ASPECTS,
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
  KpAgencyVia,
  KpChainLink,
  KpFourFold,
  KpHouseSignificator,
  KpLords,
  KpNodeAgency,
  KpNodeAgent,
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

type GrahaPos = { code: GrahaCode; longitude: number };
const isNode = (g: GrahaCode): g is 'Ra' | 'Ke' => g === 'Ra' || g === 'Ke';
const uniq = (xs: number[]) => [...new Set(xs)];

/**
 * Whether graha `code` in sign `from` aspects sign `to` (Parashari: 7th for all; Mars 4/8,
 * Jupiter 5/9, Saturn 3/10). `specialOnly` keeps just those special aspects, as Ketu needs.
 */
export const aspects = (code: GrahaCode, from: number, to: number, specialOnly: boolean) =>
  (GRAHA_ASPECTS[code] ?? [])
    .filter((h) => !specialOnly || h !== 7)
    .includes(((to - from + 12) % 12) + 1);

/**
 * Who Rahu and Ketu act for, strongest first (KP1 p.120, 162, 269–272; KP2 p.312–313):
 * grahas conjoined (same sign), grahas aspecting them, their own star lord, then the lord of
 * the sign they sit in (the agent rule). Ketu is weaker: it does not act
 * for a conjoined graha and takes only the special aspects of Mars, Jupiter and Saturn.
 * Each agent hands over the houses it occupies and owns.
 */
export function kpNodeAgency(cusps: number[], grahas: GrahaPos[]): KpNodeAgency[] {
  const houseOf = new Map(grahas.map((g) => [g.code, placidusHouse(cusps, g.longitude)]));
  const signOfG = new Map(grahas.map((g) => [g.code, signOf(g.longitude)]));
  const starOf = new Map(grahas.map((g) => [g.code, kpLords(g.longitude).star]));
  const cuspLords = cusps.map((c) => SIGN_LORDS[signOf(c) - 1]);
  const ownedBy = (g: GrahaCode) => cuspLords.flatMap((lord, i) => (lord === g ? [i + 1] : []));
  const housesOf = (g: GrahaCode) =>
    isNode(g) ? [houseOf.get(g)!] : uniq([houseOf.get(g)!, ...ownedBy(g)]);
  const planets = grahas.map((g) => g.code).filter((g) => !isNode(g));

  return (['Ra', 'Ke'] as const).map((node) => {
    const sign = signOfG.get(node)!;
    const ketu = node === 'Ke';
    const picks: [KpAgencyVia, GrahaCode[]][] = [
      ['conjunction', ketu ? [] : planets.filter((g) => signOfG.get(g) === sign)],
      [
        'aspect',
        planets.filter((g) => signOfG.get(g) !== sign && aspects(g, signOfG.get(g)!, sign, ketu)),
      ],
      ['star-lord', [starOf.get(node)!]],
      ['sign-lord', [SIGN_LORDS[sign - 1]]],
    ];
    // A graha linked in more than one way is listed once, under its strongest link.
    const seen = new Set<GrahaCode>();
    const agents: KpNodeAgent[] = picks.flatMap(([via, gs]) =>
      gs
        .filter((graha) => !seen.has(graha) && seen.add(graha))
        .map((graha) => ({ via, graha, houses: housesOf(graha) })),
    );
    return { node, agents };
  });
}

/**
 * Four-level significators of each graha from the cusps and graha longitudes. A node "owns"
 * the houses of the grahas it acts for (see kpNodeAgency).
 */
export function kpSignificators(cusps: number[], grahas: GrahaPos[]): KpPlanetSignificator[] {
  const houseOf = new Map(grahas.map((g) => [g.code, placidusHouse(cusps, g.longitude)]));
  const starOf = new Map(grahas.map((g) => [g.code, kpLords(g.longitude).star]));
  const cuspLords = cusps.map((c) => SIGN_LORDS[signOf(c) - 1]);
  const agency = new Map(kpNodeAgency(cusps, grahas).map((n) => [n.node, n.agents]));
  const owned = (g: GrahaCode): number[] =>
    isNode(g)
      ? uniq(agency.get(g)!.flatMap((a) => a.houses)).filter((h) => h !== houseOf.get(g))
      : cuspLords.flatMap((lord, i) => (lord === g ? [i + 1] : []));

  return grahas.map((g) => {
    const star = starOf.get(g.code)!;
    return {
      graha: g.code,
      a: [houseOf.get(star)!],
      b: [houseOf.get(g.code)!],
      c: owned(star),
      d: owned(g.code),
      noneInStar: !grahas.some((x) => starOf.get(x.code) === g.code),
    };
  });
}

/** All houses a graha signifies, strongest level first. */
const allHouses = (p: KpPlanetSignificator) => uniq([...p.a, ...p.b, ...p.c, ...p.d]);

/** Each graha read through itself, its star lord, sub lord and sub-sub lord (KP4). */
export function kpFourFold(
  grahas: GrahaPos[],
  significators: KpPlanetSignificator[],
): KpFourFold[] {
  const by = new Map(significators.map((p) => [p.graha, allHouses(p)]));
  return grahas.map((g) => {
    const l = kpLords(g.longitude);
    const links: [KpChainLink['level'], GrahaCode][] = [
      ['planet', g.code],
      ['star', l.star],
      ['sub', l.sub],
      ['subSub', l.subSub],
    ];
    return {
      graha: g.code,
      chain: links.map(([level, graha]) => ({ level, graha, houses: by.get(graha) ?? [] })),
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

/** A graha's KP sidereal longitude and motion at one moment. */
export interface KpGrahaState {
  code: GrahaCode;
  longitude: number;
  retrograde: boolean;
}

/** All nine grahas on the KP ayanamsa at one moment. */
export function kpGrahaStates(utcMs: number): KpGrahaState[] {
  const shift = lahiriAyanamsa(utcMs) - krishnamurtiAyanamsa(utcMs);
  return GRAHA_ORDER.map((code) => {
    const s = grahaState(code, utcMs);
    return { code, longitude: norm360(s.longitude + shift), retrograde: s.speed < 0 };
  });
}

export function kpChart(input: KpInput): KpChart {
  const { utcMs } = input;
  const ayanamsa = krishnamurtiAyanamsa(utcMs);
  const cusps = tropicalPlacidusCusps(utcMs, input.latitude, input.longitude).map((c) =>
    norm360(c - ayanamsa),
  );
  return kpChartFrom(input, ayanamsa, cusps, kpGrahaStates(utcMs));
}

/**
 * A KP chart from given cusps and graha positions. Natal charts take both from the birth moment;
 * a horary chart takes its cusps from the number and its grahas from the moment of judgement.
 */
export function kpChartFrom(
  input: Pick<KpInput, 'profileId' | 'name'>,
  ayanamsa: number,
  cusps: number[],
  states: KpGrahaState[],
): KpChart {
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
    nodeAgency: kpNodeAgency(cusps, states),
    fourFold: kpFourFold(states, planetSignificators),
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
    notes: KP_NOTES.map((n) => ({ ...n })),
  };
}
