/**
 * Lal Kitab chart correction (P7): checks the birth chart against the person's life answers
 * and palm marks, and compares it with the lagna moved up to three signs either way (AS p58).
 * Pure; it only scores and explains — it never replaces the birth chart.
 */
import { GRAHA_ORDER, GrahaCode, LK_PLANET_RELATIVE, LK_PLANETS } from '../constants';
import type {
  LkChart,
  LkCorrection,
  LkCorrectionCandidate,
  LkCorrectionCheck,
  LkCorrectionInput,
  LkPalmLine,
  LkText,
} from '../interfaces/lal-kitab.interface';
import {
  LK_CORRECTION,
  LK_CORRECTION_NOTES,
  LK_CORRECTION_VERDICT,
  LK_PALM_LINES,
  LK_PALM_MARKS,
} from '../knowledge/lal-kitab-correction.data';
import { LK_REMEDIES } from '../knowledge/lal-kitab-remedies.data';
import type { LkPlacement } from './lal-kitab-geometry.engine';
import { placementOf } from './lal-kitab-varshphal.engine';

/** House after moving the lagna k signs later (each planet's house number drops by k). */
export const shiftHouse = (house: number, k: number) => ((((house - 1 - k) % 12) + 12) % 12) + 1;

export const shiftPlacement = (p: LkPlacement, k: number): LkPlacement =>
  Object.fromEntries(GRAHA_ORDER.map((g) => [g, shiftHouse(p[g], k)])) as LkPlacement;

/** "Jupiter — Signs: crown hair falls…" → "crown hair falls…" (AS p55 sign remedies). */
function troubleSigns(g: GrahaCode): LkText | null {
  const r = LK_REMEDIES.find((x) => x.code === `sign-${g}` || x.code === `sign-${g}-bad`);
  if (!r) return null;
  const strip = (s: string, sep: string) => s.slice(s.indexOf(sep) + sep.length).trim();
  return { en: strip(r.title.en, 'Signs:'), hi: strip(r.title.hi, 'निशानी:') };
}

const placeList = (place: Partial<Record<GrahaCode, number[]>>) =>
  GRAHA_ORDER.filter((g) => place[g]).map((g) => ({ planet: g, houses: place[g]! }));

function checksFor(p: LkPlacement, input: LkCorrectionInput): LkCorrectionCheck[] {
  const out: LkCorrectionCheck[] = [];
  for (const g of GRAHA_ORDER) {
    const a = input.life?.[g];
    if (!a) continue;
    const list = a === 'good' ? LK_PLANETS[g].good : LK_PLANETS[g].bad;
    out.push({ kind: 'life', code: a, planet: g, house: p[g], ok: list.includes(p[g]) });
  }
  for (const code of new Set(input.marks ?? [])) {
    const m = LK_PALM_MARKS.find((x) => x.code === code);
    if (!m) continue;
    for (const { planet, houses } of placeList(m.place))
      out.push({ kind: 'mark', code, planet, house: p[planet], ok: houses.includes(p[planet]) });
  }
  if (input.line) {
    for (const { planet, houses } of placeList(LK_PALM_LINES[input.line].place))
      out.push({
        kind: 'line',
        code: input.line,
        planet,
        house: p[planet],
        ok: houses.includes(p[planet]),
      });
  }
  return out;
}

export function lkCandidates(p: LkPlacement, input: LkCorrectionInput): LkCorrectionCandidate[] {
  const out: LkCorrectionCandidate[] = [];
  for (let k = -LK_CORRECTION.maxShift; k <= LK_CORRECTION.maxShift; k++) {
    const sp = shiftPlacement(p, k);
    const checks = checksFor(sp, input);
    out.push({
      shift: k,
      matched: checks.filter((c) => c.ok).length,
      checked: checks.length,
      houses: GRAHA_ORDER.map((g) => ({ planet: g, house: sp[g] })),
      checks,
    });
  }
  return out;
}

/** Best shift: most matches; ties go to the birth chart, then the smaller move, then later. */
export function lkBestShift(cs: LkCorrectionCandidate[]): number {
  return [...cs].sort(
    (a, b) => b.matched - a.matched || Math.abs(a.shift) - Math.abs(b.shift) || b.shift - a.shift,
  )[0].shift;
}

export function lalKitabCorrection(chart: LkChart, input: LkCorrectionInput = {}): LkCorrection {
  const p = placementOf(chart);
  const all = lkCandidates(p, input);
  const n = all[0].checked;
  const answered = n > 0;
  const best = answered ? lkBestShift(all) : null;
  const birth = all.find((c) => c.shift === 0)!;
  const top = all.find((c) => c.shift === best);

  let verdict: LkText | null = null;
  if (answered && top) {
    const lead = top.matched - birth.matched;
    if (best === 0 || lead === 0) verdict = LK_CORRECTION_VERDICT.fits(birth.matched, n);
    else if (
      lead >= LK_CORRECTION.margin &&
      n >= LK_CORRECTION.minChecks &&
      top.matched >= LK_CORRECTION.minFit * n
    )
      verdict = LK_CORRECTION_VERDICT.clear(top.shift, top.matched, birth.matched, n);
    else verdict = LK_CORRECTION_VERDICT.slight(top.shift, top.matched, birth.matched, n);
  }

  const ticked = new Set(input.marks ?? []);
  return {
    source: LK_CORRECTION.source,
    questions: GRAHA_ORDER.map((g) => ({
      planet: g,
      areas: LK_PLANET_RELATIVE[g],
      signs: troubleSigns(g),
    })),
    marks: LK_PALM_MARKS.map((m) => ({
      code: m.code,
      name: m.name,
      place: placeList(m.place),
      meaning: m.meaning,
    })),
    lines: (Object.keys(LK_PALM_LINES) as LkPalmLine[]).map((code) => ({
      code,
      text: LK_PALM_LINES[code].text,
    })),
    candidates: answered ? all : [],
    best,
    verdict,
    readings: LK_PALM_MARKS.filter((m) => ticked.has(m.code)).map((m) => ({
      code: m.code,
      name: m.name,
      meaning: m.meaning,
    })),
    notes: LK_CORRECTION_NOTES,
  };
}
