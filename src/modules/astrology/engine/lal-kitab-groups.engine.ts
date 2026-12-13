/**
 * Three or more planets sharing a house (AS p325–336): picks the book's lines that apply to the
 * house and the rest of the chart. Pure.
 */
import { GrahaCode, LK_PLANETS } from '../constants';
import type { LkGroupReading } from '../interfaces/lal-kitab.interface';
import {
  LK_ALL_TOGETHER,
  LK_PANCHAYAT_LINES,
  LK_PANCHAYAT_NAMED,
  LK_QUADS,
  LK_TRIPLES,
  LkGroupInfo,
  LkGroupWhen,
} from '../knowledge/lal-kitab-group.data';
import type { LkPlacement } from './lal-kitab-geometry.engine';

const hasGender = (xs: GrahaCode[], gender: 'male' | 'female') =>
  xs.some((g) => LK_PLANETS[g].gender === gender);
const includesAll = (xs: GrahaCode[], part: GrahaCode[]) => part.every((g) => xs.includes(g));

function applies(w: LkGroupWhen, house: number, p: LkPlacement): boolean {
  if (w.houses && !w.houses.includes(house)) return false;
  if (w.except?.includes(house)) return false;
  if (w.empty && Object.values(p).includes(w.empty)) return false;
  return Object.entries(w.at ?? {}).every(([g, h]) => p[g as GrahaCode] === h);
}

/** The entry read for a house, or null when the book says nothing for that house. */
export function lkGroupReading(
  info: LkGroupInfo,
  house: number,
  p: LkPlacement,
): LkGroupReading | null {
  const lines = info.lines.filter((l) => applies(l.when, house, p));
  if (!lines.length) return null;
  return {
    planets: info.planets,
    state: lines.reduce((s, l) => l.state ?? s, info.state),
    lines: lines.map((l) => l.text),
    source: info.source,
  };
}

/** Five or more planets in one house. */
function panchayat(planets: GrahaCode[], house: number): LkGroupReading {
  const papi = planets.some((g) => LK_PLANETS[g].sinful);
  const T = LK_PANCHAYAT_LINES;
  const lines = [papi ? T.withPapi : T.noPapi];
  if (papi && hasGender(planets, 'male') && hasGender(planets, 'female') && !planets.includes('Me'))
    lines.push(T.best);
  if (planets.length === 5 && includesAll(planets, LK_PANCHAYAT_NAMED))
    lines.push(house <= 6 ? T.namedFirst : T.namedLater);
  return { planets, state: papi ? 'good' : 'mixed', lines, source: 'AS p335–336' };
}

/** Every planet in one house but Rahu or Ketu, where the book names that house or a raj yoga. */
function allTogether(planets: GrahaCode[], house: number, p: LkPlacement): LkGroupReading | null {
  if (planets.length < 8) return null;
  const outside = planets.includes('Ra') ? p.Ke : p.Ra;
  const lines = [
    ...(outside < house ? [LK_ALL_TOGETHER.raj] : []),
    ...(LK_ALL_TOGETHER.houses[house] ? [LK_ALL_TOGETHER.houses[house]] : []),
  ];
  return lines.length ? { planets, state: 'good', lines, source: 'AS p336' } : null;
}

/**
 * Readings for a house: the all-together and five-planet rules, then the largest groups the book
 * describes (four planets, or three when no group of four has a line).
 */
export function lkGroupReadings(
  planets: GrahaCode[],
  house: number,
  p: LkPlacement,
): LkGroupReading[] {
  if (planets.length < 3) return [];
  const read = (xs: LkGroupInfo[]) =>
    xs
      .filter((x) => includesAll(planets, x.planets))
      .map((x) => lkGroupReading(x, house, p))
      .filter((x): x is LkGroupReading => x !== null);
  const four = read(LK_QUADS);
  const whole = allTogether(planets, house, p);
  return [
    ...(whole ? [whole] : []),
    ...(planets.length >= 5 ? [panchayat(planets, house)] : []),
    ...(four.length ? four : read(LK_TRIPLES)),
  ];
}
