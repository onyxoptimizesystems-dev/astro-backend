/**
 * Remedies (K4): evaluates the knowledge/kundali-remedies.data.ts link rules (json-logic) on each
 * graha's facts and assembles that graha's bilingual remedy set with every "because …" reason.
 * Pure — no Nest, DB or HTTP.
 */
import * as jsonLogic from 'json-logic-js';
import { GRAHA_ORDER, GrahaCode } from '../constants';
import type { ShadbalaRow } from '../interfaces/divisional.interface';
import type { DashaPeriod, Dosha } from '../interfaces/kundali.interface';
import type { RemedyItem, RemedyPlan, RemedyReason } from '../interfaces/remedy.interface';
import {
  GEMSTONE_RULE,
  GENERAL_PRACTICE,
  GRAHA_REMEDIES,
  MANTRA_HOW,
  REMEDY_DISCLAIMER,
  REMEDY_LINKS,
  REMEDY_SOURCES,
  REMEDY_STATUS_WORDS,
  WEAK_WHEN,
} from '../knowledge/kundali-remedies.data';
import type { GrahaFact, KundaliFacts } from './kundali-facts.builder';

type Vars = Record<string, string | number>;
const fill = (t: string, vars: Vars) =>
  t.replace(/\{(\w+)\}/g, (m, k: string) => (k in vars ? String(vars[k]) : m));
const bi = (t: { en: string; hi: string }, vars: Vars = {}) => ({
  text: fill(t.en, vars),
  textHi: fill(t.hi, vars),
});

export interface RemedyInput {
  facts: KundaliFacts;
  doshas: Dosha[];
  shadbala: ShadbalaRow[];
  dashas: DashaPeriod[];
}

/** The facts the link rules read for one graha. */
export function remedyFacts(x: GrahaFact, input: RemedyInput) {
  const { facts: f, doshas, shadbala, dashas } = input;
  const maha = dashas.find((d) => d.current);
  const antar = maha?.antardashas.find((a) => a.current);
  const luminaries: GrahaCode[] = ['Su', 'Mo'];
  const nodes: GrahaCode[] = ['Ra', 'Ke'];
  const others = luminaries.includes(x.code) ? nodes : nodes.includes(x.code) ? luminaries : [];
  const base = {
    ...x,
    shadbala: shadbala.find((r) => r.graha === x.code)?.ratio ?? null,
    doshas: Object.fromEntries(doshas.map((d) => [d.code, d.status])),
    inGrahan: others.some((o) => f.g[o].sign === x.sign),
    isMaha: maha?.lord === x.code,
    isAntar: antar?.lord === x.code,
  };
  return { ...base, weak: jsonLogic.truthy(jsonLogic.apply(WEAK_WHEN, base)) };
}

function gemstoneFor(
  x: GrahaFact,
  reasons: RemedyReason[],
): Pick<RemedyItem, 'gemstone' | 'gemstoneNote'> {
  const vars = { graha: x.graha, grahaHi: x.grahaHi };
  if (GEMSTONE_RULE.neverGrahas.includes(x.code))
    return { gemstoneNote: bi(GEMSTONE_RULE.notNode, vars) };
  const hard = x.lordOf.filter((h) => GEMSTONE_RULE.neverLordOf.includes(h));
  if (hard.length)
    return {
      gemstoneNote: bi(GEMSTONE_RULE.notDusthanaLord, { ...vars, houses: hard.join(', ') }),
    };
  if (!x.lordOf.some((h) => GEMSTONE_RULE.allowedLordOf.includes(h)))
    return { gemstoneNote: bi(GEMSTONE_RULE.notTrikonaLord, vars) };
  if (!reasons.some((r) => GEMSTONE_RULE.onlyForKinds.includes(r.kind)))
    return { gemstoneNote: bi(GEMSTONE_RULE.notForDosha, vars) };
  const g = GRAHA_REMEDIES[x.code].gemstone;
  return {
    gemstone: {
      name: g.name.en,
      nameHi: g.name.hi,
      text: g.how.en,
      textHi: g.how.hi,
      caution: GEMSTONE_RULE.caution.en,
      cautionHi: GEMSTONE_RULE.caution.hi,
    },
  };
}

const KIND_ORDER = { dosha: 0, dasha: 1, weak: 2 } as const;

export function remedies(input: RemedyInput): RemedyPlan {
  const items: RemedyItem[] = [];
  for (const code of GRAHA_ORDER) {
    const x = input.facts.g[code];
    const rf = remedyFacts(x, input);
    const matched = REMEDY_LINKS.filter((l) => jsonLogic.truthy(jsonLogic.apply(l.when, rf)));
    if (!matched.length) continue;
    const reasons: RemedyReason[] = matched.map((l) => {
      const status = l.kind === 'dosha' ? rf.doshas[l.code] : undefined;
      const vars: Vars = {
        graha: x.graha,
        grahaHi: x.grahaHi,
        shadbala: rf.shadbala?.toFixed(2) ?? '',
        status: status ? REMEDY_STATUS_WORDS[status].en : '',
        statusHi: status ? REMEDY_STATUS_WORDS[status].hi : '',
      };
      return { code: l.code, kind: l.kind, ...bi(l.because, vars) };
    });
    const set = GRAHA_REMEDIES[code];
    items.push({
      graha: code,
      name: x.graha,
      nameHi: x.grahaHi,
      reasons,
      mantra: {
        ...set.mantra,
        ...bi(MANTRA_HOW, { count: set.mantra.count.toLocaleString('en-IN') }),
      },
      daan: bi(set.daan),
      fast: bi(set.fast),
      practices: set.practices.map((p) => bi(p)),
      extras: matched.flatMap((l) => (l.practices ?? []).map((p) => bi(p))),
      ...gemstoneFor(x, reasons),
    });
  }
  const rank = (i: RemedyItem) => Math.min(...i.reasons.map((r) => KIND_ORDER[r.kind]));
  items.sort((a, b) => rank(a) - rank(b));
  return {
    items,
    general: items.length ? [] : GENERAL_PRACTICE.map((p) => bi(p)),
    disclaimer: bi(REMEDY_DISCLAIMER),
    sources: REMEDY_SOURCES,
  };
}
