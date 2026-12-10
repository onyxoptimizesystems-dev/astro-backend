/**
 * Rule-based life-area readings. Pure: takes the chart facts it needs and scores each area in
 * knowledge/kundali-areas.data.ts (the behaviour and the English + Hindi text live there).
 */
import {
  BiText,
  DIGNITY_POINTS,
  GRAHA_NAMES_HI,
  GRAHAS,
  GrahaCode,
  HOUSE_BENEFICS,
  HOUSE_MALEFICS,
  PREDICTION_SCORING as S,
  PredictionAreaRule,
  PredictionTone,
  SIGN_LORDS,
  SIGNS,
  SIGNS_HI,
} from '../constants';
import {
  AREA_DIGNITY_WORDS,
  AREA_FACTORS,
  AREA_LORD_ROLE,
  AREA_SOURCE,
  PREDICTION_AREAS,
} from '../knowledge/kundali-areas.data';
import type { ShadbalaRow } from '../interfaces/divisional.interface';
import type {
  DashaPeriod,
  PlanetPosition,
  Prediction,
  PredictionFactor,
} from '../interfaces/kundali.interface';

export interface PredictionInput {
  /** Lagna sign, 1..12. */
  ascSign: number;
  planets: PlanetPosition[];
  shadbala: ShadbalaRow[];
  /** Sarvashtakavarga per sign, index 0 = Mesha. */
  sarva: number[];
  dashas: DashaPeriod[];
}

const ordinal = (n: number) => `${n}${n === 1 ? 'st' : n === 2 ? 'nd' : n === 3 ? 'rd' : 'th'}`;
const houseSign = (ascSign: number, house: number) => ((ascSign - 1 + house - 1) % 12) + 1;
const nameOf = (code: GrahaCode) => GRAHAS[code].name;

type Vars = Record<string, string | number>;
const fill = (t: string, vars: Vars) =>
  t.replace(/\{(\w+)\}/g, (m, k: string) => (k in vars ? String(vars[k]) : m));

/** A factor from a data template, in English and Hindi. */
const factor = (t: BiText, vars: Vars, points: number): PredictionFactor => ({
  text: fill(t.en, vars),
  textHi: fill(t.hi, vars),
  points,
});

const grahaVars = (code: GrahaCode): Vars => ({
  graha: nameOf(code),
  grahaHi: GRAHA_NAMES_HI[code],
});
const houseVars = (house: number): Vars => ({ house, houseOrd: ordinal(house) });
const signVars = (sign: number): Vars => ({ sign: SIGNS[sign - 1], signHi: SIGNS_HI[sign - 1] });
const dignityVars = (d: string): Vars => ({
  dignity: AREA_DIGNITY_WORDS[d].en,
  dignityHi: AREA_DIGNITY_WORDS[d].hi,
});

export function toneFor(score: number): PredictionTone {
  if (score >= S.favourableFrom) return 'favourable';
  if (score <= S.challengingFrom) return 'challenging';
  return 'mixed';
}

/** Dignity, placement and combustion of the lord of `lordHouse`, as scored facts. */
function grahaFactors(p: PlanetPosition, lordHouse: number): PredictionFactor[] {
  const out: PredictionFactor[] = [];
  const code = p.code as GrahaCode;
  const roleVars = houseVars(lordHouse);
  const vars: Vars = {
    role: fill(AREA_LORD_ROLE.en, roleVars),
    roleHi: fill(AREA_LORD_ROLE.hi, roleVars),
    ...grahaVars(code),
    ...dignityVars(p.dignity),
    ...signVars(p.signNumber),
    ...houseVars(p.house),
  };
  const dig = DIGNITY_POINTS[p.dignity];
  if (dig !== 0) out.push(factor(AREA_FACTORS.dignity, vars, dig));
  if (S.goodHouses.includes(p.house)) out.push(factor(AREA_FACTORS.strongHouse, vars, 1));
  else if (S.dusthanas.includes(p.house)) out.push(factor(AREA_FACTORS.hardHouse, vars, -1));
  if (p.combust) out.push(factor(AREA_FACTORS.combust, vars, S.combust));
  return out;
}

/** The running maha and antar dasha lords. */
export function runningDashaLords(dashas: DashaPeriod[]): GrahaCode[] {
  const maha = dashas.find((d) => d.current);
  if (!maha) return [];
  const antar = maha.antardashas.find((a) => a.current);
  const byName = new Map(Object.entries(GRAHAS).map(([c, g]) => [g.name, c as GrahaCode]));
  return [maha.planet, antar?.planet]
    .map((n) => (n ? byName.get(n) : undefined))
    .filter((c): c is GrahaCode => !!c);
}

export function predictArea(rule: PredictionAreaRule, input: PredictionInput): Prediction {
  const byCode = new Map(input.planets.map((p) => [p.code, p]));
  const factors: PredictionFactor[] = [];
  const [mainHouse] = rule.houses;
  // One entry per distinct lord, labelled with the first area house it rules.
  const lordOf = new Map<GrahaCode, number>();
  for (const h of rule.houses) {
    const lord = SIGN_LORDS[houseSign(input.ascSign, h) - 1];
    if (!lordOf.has(lord)) lordOf.set(lord, h);
  }
  const lords = [...lordOf.keys()];
  for (const [lord, house] of lordOf) {
    const p = byCode.get(lord);
    if (p) factors.push(...grahaFactors(p, house));
  }

  const karakaVars: Vars = {
    ...grahaVars(rule.karaka),
    theme: rule.theme.en,
    themeHi: rule.theme.hi,
  };
  if (!lords.includes(rule.karaka)) {
    const k = byCode.get(rule.karaka);
    if (k) {
      const dig = DIGNITY_POINTS[k.dignity];
      if (dig !== 0) {
        factors.push(
          factor(AREA_FACTORS.karaka, { ...karakaVars, ...dignityVars(k.dignity) }, Math.sign(dig)),
        );
      }
    }
  }
  const strength = input.shadbala.find((r) => r.graha === rule.karaka);
  if (strength) {
    const strong = strength.ratio >= 1;
    factors.push(
      factor(
        strong ? AREA_FACTORS.shadbalaStrong : AREA_FACTORS.shadbalaWeak,
        { ...karakaVars, ratio: strength.ratio.toFixed(2) },
        strong ? 1 : -1,
      ),
    );
  }

  const sign = houseSign(input.ascSign, mainHouse);
  const bindus = input.sarva[sign - 1];
  const savVars: Vars = { ...houseVars(mainHouse), ...signVars(sign), bindus };
  if (bindus > S.sav.strong) factors.push(factor(AREA_FACTORS.savStrong, savVars, 1));
  else if (bindus < S.sav.weak) factors.push(factor(AREA_FACTORS.savWeak, savVars, -1));

  for (const p of input.planets) {
    if (p.code === 'As' || p.house !== mainHouse) continue;
    const code = p.code as GrahaCode;
    const vars = { ...grahaVars(code), ...houseVars(mainHouse) };
    if (HOUSE_BENEFICS.includes(code)) factors.push(factor(AREA_FACTORS.benefic, vars, 1));
    else if (HOUSE_MALEFICS.includes(code)) factors.push(factor(AREA_FACTORS.malefic, vars, -1));
  }

  const running = runningDashaLords(input.dashas);
  const activeNow = running.some(
    (c) => lords.includes(c) || rule.houses.includes(byCode.get(c)?.house ?? 0),
  );

  const score = factors.reduce((sum, f) => sum + f.points, 0);
  const tone = toneFor(score);
  factors.sort((a, b) => Math.abs(b.points) - Math.abs(a.points));
  const t = rule.tone[tone];
  return {
    area: rule.area,
    title: rule.title,
    titleHi: rule.titleHi,
    tone,
    score,
    text: activeNow ? `${t.en} ${rule.active.en}` : t.en,
    textHi: activeNow ? `${t.hi} ${rule.active.hi}` : t.hi,
    factors,
    activeNow,
    source: 'rule',
    citation: AREA_SOURCE,
  };
}

export function predictions(input: PredictionInput): Prediction[] {
  return PREDICTION_AREAS.map((rule) => predictArea(rule, input));
}
