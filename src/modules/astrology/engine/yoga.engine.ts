/**
 * Finds the classical yogas of a chart: evaluates each knowledge/ definition (json-logic) on the
 * kundali facts, once per item when the yoga is checked `over` a list. Pure — no Nest, DB or HTTP.
 */
import * as jsonLogic from 'json-logic-js';
import { DIGNITY_WORDS, GRAHA_NAMES_HI, GRAHAS, GrahaCode, LINK_WORDS } from '../constants';
import type { KundaliYoga, YogaDefinition } from '../interfaces/yoga.interface';
import type { GrahaFact, KundaliFacts, LinkFact, LordFact } from './kundali-facts.builder';

type Vars = Record<string, string | number>;

const fill = (template: string, vars: Vars) =>
  template.replace(/\{(\w+)\}/g, (m, key: string) => (key in vars ? String(vars[key]) : m));

const grahaVars = (x: GrahaFact): Vars => ({
  graha: x.graha,
  grahaHi: x.grahaHi,
  house: x.house,
  houseFromMoon: x.houseFromMoon,
  signName: x.signName,
  signNameHi: x.signNameHi,
  dignityText: DIGNITY_WORDS[x.dignity].en,
  dignityTextHi: DIGNITY_WORDS[x.dignity].hi,
  lordOfText: x.lordOf.join(' & '),
});

const linkVars = (x: LinkFact): Vars => ({
  a: x.a,
  b: x.b,
  lordAName: GRAHAS[x.lordA].name,
  lordANameHi: GRAHA_NAMES_HI[x.lordA],
  lordBName: GRAHAS[x.lordB].name,
  lordBNameHi: GRAHA_NAMES_HI[x.lordB],
  kind: LINK_WORDS[x.kind].en,
  kindHi: LINK_WORDS[x.kind].hi,
});

const lordVars = (x: LordFact): Vars => ({
  house: x.house,
  inHouse: x.inHouse,
  lordName: GRAHAS[x.lord].name,
  lordNameHi: GRAHA_NAMES_HI[x.lord],
});

const chartVars = (f: KundaliFacts): Vars => ({
  moonSecondNames: f.moon.secondNames,
  moonSecondNamesHi: f.moon.secondNamesHi,
  moonTwelfthNames: f.moon.twelfthNames,
  moonTwelfthNamesHi: f.moon.twelfthNamesHi,
  sunSecondNames: f.sun.secondNames,
  sunSecondNamesHi: f.sun.secondNamesHi,
  sunTwelfthNames: f.sun.twelfthNames,
  sunTwelfthNamesHi: f.sun.twelfthNamesHi,
  moonFromJupiter: f.g.Mo.houseFromJupiter,
  sunSignName: f.g.Su.signName,
  sunSignNameHi: f.g.Su.signNameHi,
  sunHouse: f.g.Su.house,
});

interface Match {
  vars: Vars;
  grahas: GrahaCode[];
}

function matches(def: YogaDefinition, f: KundaliFacts): Match[] {
  const ok = (data: unknown) => jsonLogic.truthy(jsonLogic.apply(def.condition, data));
  switch (def.over) {
    case 'grahas':
      return f.grahas.filter(ok).map((x) => ({ vars: grahaVars(x), grahas: [x.code] }));
    case 'links':
      return f.links.filter(ok).map((x) => ({ vars: linkVars(x), grahas: [x.lordA, x.lordB] }));
    case 'lords':
      return f.lords.filter(ok).map((x) => ({ vars: lordVars(x), grahas: [x.lord] }));
    default:
      return ok(f) ? [{ vars: chartVars(f), grahas: def.grahas ?? [] }] : [];
  }
}

/** A forming graha that is combust, or debilitated without neecha bhanga, weakens the yoga. */
const isStrong = (def: YogaDefinition, grahas: GrahaCode[], f: KundaliFacts) =>
  def.category === 'neecha-bhanga' ||
  grahas.every((c) => {
    const x = f.g[c];
    return !x.combust && !(x.dignity === 'debilitated' && !x.neechaBhanga);
  });

export function findYogas(defs: YogaDefinition[], facts: KundaliFacts): KundaliYoga[] {
  return defs.flatMap((def) =>
    matches(def, facts).map(({ vars, grahas }) => ({
      code: def.code,
      category: def.category,
      effect: def.effect,
      name: def.name,
      nameHi: def.nameHi,
      why: fill(def.why, vars),
      whyHi: fill(def.whyHi, vars),
      result: def.result,
      resultHi: def.resultHi,
      grahas,
      strong: def.effect === 'ashubh' || isStrong(def, grahas, facts),
      source: def.source,
    })),
  );
}
