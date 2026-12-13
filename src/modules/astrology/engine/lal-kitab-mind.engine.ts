/**
 * Lal Kitab mind profile (P8): which brain houses (AS p353–355) the chart's occupied houses
 * bring out, with ★ where one of a brain house's own planets sits there. Pure.
 */
import { GRAHA_ORDER, GrahaCode } from '../constants';
import type { LkChart, LkMind, LkMindQuality } from '../interfaces/lal-kitab.interface';
import {
  LK_BRAIN_HOUSES,
  LK_MIND_NOTES,
  LK_MIND_RESULT_FROM,
  LK_MIND_SOURCE,
} from '../knowledge/lal-kitab-mind.data';
import { placementOf } from './lal-kitab-varshphal.engine';

export function lalKitabMind(chart: LkChart): LkMind {
  const p = placementOf(chart);
  const houses = [...new Set(GRAHA_ORDER.map((g) => p[g]))]
    .sort((a, b) => a - b)
    .map((house) => {
      const planets = GRAHA_ORDER.filter((g) => p[g] === house) as GrahaCode[];
      const qualities: LkMindQuality[] = LK_BRAIN_HOUSES.filter((b) => b.house === house).map(
        (b) => ({
          ...b,
          strong: b.planets.some((g) => planets.includes(g)),
          result: b.no >= LK_MIND_RESULT_FROM,
        }),
      );
      return { house, planets, qualities };
    });
  return {
    source: LK_MIND_SOURCE,
    houses,
    strong: houses
      .flatMap((h) => h.qualities)
      .filter((q) => q.strong)
      .sort((a, b) => a.no - b.no),
    notes: LK_MIND_NOTES,
  };
}
