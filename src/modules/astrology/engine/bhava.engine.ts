/**
 * Bhava Chalit by the Sripati method: the lagna, IC, descendant and MC are the middles (bhava
 * madhya) of houses 1, 4, 7 and 10; each quadrant between them is trisected, and a house runs
 * from the midpoint (sandhi) with the house before to the midpoint with the house after. Pure.
 */
import { ChartCode, SIGNS } from '../constants';
import { Bhava } from '../interfaces/divisional.interface';
import { ChartView } from '../interfaces/kundali.interface';
import { formatDms, signOf } from './chart.utils';
import { norm360 } from './ephemeris.engine';

/** Arc from a to b going forward through the zodiac, 0–360°. */
const forward = (a: number, b: number) => norm360(b - a);

/** Middle of each house 1..12 from the sidereal lagna and MC. */
export function bhavaMadhya(asc: number, mc: number): number[] {
  const angles = [asc, norm360(mc + 180), norm360(asc + 180), mc];
  return angles.flatMap((from, q) => {
    const arc = forward(from, angles[(q + 1) % 4]);
    return [0, 1, 2].map((k) => norm360(from + (arc * k) / 3));
  });
}

/** The twelve bhavas with their start sandhi, middle and end sandhi. */
export function bhavas(asc: number, mc: number): Bhava[] {
  const mid = bhavaMadhya(asc, mc);
  const sandhi = mid.map((m, i) => norm360(m + forward(m, mid[(i + 1) % 12]) / 2));
  const at = (lon: number) => ({
    longitude: Math.round(lon * 1e4) / 1e4,
    sign: SIGNS[signOf(lon) - 1],
    degree: formatDms(lon % 30),
  });
  return mid.map((m, i) => ({
    house: i + 1,
    start: at(sandhi[(i + 11) % 12]),
    middle: at(m),
    end: at(sandhi[i]),
  }));
}

/** Bhava (1..12) holding a longitude. */
export function bhavaOf(list: Bhava[], lon: number): number {
  const hit = list.find(
    (b) => forward(b.start.longitude, lon) < forward(b.start.longitude, b.end.longitude),
  );
  return hit?.house ?? 1;
}

/** Chalit chart: grahas placed by bhava; each house labelled with its bhava madhya sign. */
export function chalitChart(
  list: Bhava[],
  items: { code: ChartCode; longitude: number; retrograde: boolean }[],
): ChartView {
  const houseSigns = list.map((b) => signOf(b.middle.longitude));
  return {
    ascSign: houseSigns[0],
    ascSignName: SIGNS[houseSigns[0] - 1],
    houseSigns,
    placements: items.map((p) => ({
      code: p.code,
      sign: signOf(p.longitude),
      house: bhavaOf(list, p.longitude),
      retrograde: p.retrograde,
    })),
  };
}
