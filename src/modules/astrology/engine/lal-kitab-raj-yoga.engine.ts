/**
 * Lal Kitab raj yoga finder (P5b): compares the birth chart with the book's table of planets by
 * house (AS p351). A yoga counts only when every planet in the row sits where the book puts it.
 */
import { GRAHA_ORDER, GrahaCode } from '../constants';
import type { LkLife, LkNote, LkRajYoga } from '../interfaces/lal-kitab.interface';
import {
  LK_RAJ_YOGA_SOURCE,
  LK_RAJ_YOGAS,
  LkRajYogaRow,
} from '../knowledge/lal-kitab-raj-yoga.data';
import type { LkPlacement } from './lal-kitab-geometry.engine';

export function rajYogaFits(p: LkPlacement, row: LkRajYogaRow): boolean {
  return GRAHA_ORDER.every((g) => {
    const want = row.place[g];
    if (want !== undefined) return p[g] === want;
    return !row.rest || row.rest.includes(p[g]);
  });
}

function toYoga(row: LkRajYogaRow): LkRajYoga {
  const houses = new Map<number, GrahaCode[]>();
  GRAHA_ORDER.forEach((g) => {
    const h = row.place[g];
    if (h !== undefined) houses.set(h, [...(houses.get(h) ?? []), g]);
  });
  return {
    no: row.no,
    houses: [...houses].sort(([a], [b]) => a - b).map(([house, planets]) => ({ house, planets })),
    rest: row.rest ?? null,
  };
}

const NOTES: LkNote[] = [
  {
    code: 'raj-rule',
    en: 'These are exact patterns, so most charts match none. That is normal and takes nothing away from the chart’s other strengths.',
    hi: 'ये पक्के योग हैं, इसलिए ज़्यादातर कुंडलियों में कोई नहीं मिलता। यह सामान्य है और कुंडली की बाक़ी ताक़त कम नहीं होती।',
    source: LK_RAJ_YOGA_SOURCE,
  },
];

export function rajYoga(p: LkPlacement): LkLife['rajYoga'] {
  return {
    matched: LK_RAJ_YOGAS.filter((r) => rajYogaFits(p, r)).map(toYoga),
    total: LK_RAJ_YOGAS.length,
    notes: NOTES,
  };
}
