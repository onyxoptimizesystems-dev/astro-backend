/**
 * Dasha readings: one per graha as a period lord, assembled from knowledge/dasha-meanings.data.ts.
 * Sub-period relations are shipped as data (DASHA_RELATIONS) for the app to look up per pair.
 * Pure — no Nest, DB or HTTP.
 */
import {
  DASHA_MEANING_SCORING,
  DASHA_ORDER,
  DIGNITY_POINTS,
  GRAHA_NAMES_HI,
  GRAHAS,
  SIGN_LORDS,
} from '../constants';
import type { DashaLordMeaning, DashaMeanings, DashaTone } from '../interfaces/dasha.interface';
import {
  DASHA_MEANING_SOURCE,
  DASHA_NOTES,
  DASHA_RELATIONS,
  DIGNITY_PHRASES,
  HOUSE_THEMES,
  LORD_TEMPLATES,
  PLACEMENT_PHRASES,
} from '../knowledge/dasha-meanings.data';
import type { GrahaFact, KundaliFacts } from './kundali-facts.builder';

const fill = (t: string, vars: Record<string, string | number>) =>
  t.replace(/\{(\w+)\}/g, (m, k: string) => (k in vars ? String(vars[k]) : m));

const toneOf = (score: number): DashaTone =>
  score >= DASHA_MEANING_SCORING.supportiveFrom
    ? 'supportive'
    : score <= DASHA_MEANING_SCORING.testingFrom
      ? 'testing'
      : 'mixed';

function lordMeaning(x: GrahaFact): DashaLordMeaning {
  const { goodHouses, hardHouses } = DASHA_MEANING_SCORING;
  const theme = HOUSE_THEMES[x.house];
  const dispositor = SIGN_LORDS[x.sign - 1];
  const vars = {
    graha: x.graha,
    grahaHi: x.grahaHi,
    house: x.house,
    theme: theme.en,
    themeHi: theme.hi,
    dispositor: GRAHAS[dispositor].name,
    dispositorHi: GRAHA_NAMES_HI[dispositor],
    owned: x.lordOf
      .map((h) => fill(LORD_TEMPLATES.owned.en, { h, theme: HOUSE_THEMES[h].en }))
      .join(' and '),
    ownedHi: x.lordOf
      .map((h) => fill(LORD_TEMPLATES.owned.hi, { h, themeHi: HOUSE_THEMES[h].hi }))
      .join(' और '),
  };
  const head = x.lordOf.length ? LORD_TEMPLATES.rules : LORD_TEMPLATES.node;
  const placement = goodHouses.includes(x.house)
    ? 'good'
    : hardHouses.includes(x.house)
      ? 'hard'
      : 'neutral';
  const parts = [
    { en: fill(head.en, vars), hi: fill(head.hi, vars) },
    DIGNITY_PHRASES[x.dignity],
    PLACEMENT_PHRASES[placement],
    ...(x.combust ? [PLACEMENT_PHRASES.combust] : []),
  ].filter((p) => p.en);

  const score =
    DIGNITY_POINTS[x.dignity] +
    (placement === 'good' ? 1 : placement === 'hard' ? -1 : 0) +
    (x.combust ? -1 : 0);
  return {
    lord: x.code,
    name: x.graha,
    nameHi: x.grahaHi,
    tone: toneOf(score),
    text: parts.map((p) => p.en).join(' '),
    textHi: parts.map((p) => p.hi).join(' '),
  };
}

export function dashaMeanings(f: KundaliFacts): DashaMeanings {
  return {
    lords: DASHA_ORDER.map((c) => lordMeaning(f.g[c])),
    relations: DASHA_RELATIONS,
    source: DASHA_MEANING_SOURCE,
    notes: DASHA_NOTES,
  };
}
