/**
 * Rule-based life-area readings. Pure: takes the chart facts it needs and scores each area in
 * PREDICTION_AREAS (the behaviour lives in that data, not here).
 */
import {
  DIGNITY_POINTS,
  GRAHAS,
  GrahaCode,
  HOUSE_BENEFICS,
  HOUSE_MALEFICS,
  PREDICTION_AREAS,
  PREDICTION_SCORING as S,
  PredictionAreaRule,
  PredictionTone,
  SIGN_LORDS,
  SIGNS,
} from '../constants';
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

export function toneFor(score: number): PredictionTone {
  if (score >= S.favourableFrom) return 'favourable';
  if (score <= S.challengingFrom) return 'challenging';
  return 'mixed';
}

/** Dignity, placement and combustion of one graha, as scored facts. */
function grahaFactors(p: PlanetPosition, role: string): PredictionFactor[] {
  const out: PredictionFactor[] = [];
  const name = nameOf(p.code as GrahaCode);
  const dig = DIGNITY_POINTS[p.dignity];
  if (dig !== 0) out.push({ text: `${role} ${name} is ${p.dignity} in ${p.sign}.`, points: dig });
  if (S.goodHouses.includes(p.house)) {
    out.push({
      text: `${role} ${name} sits in the ${ordinal(p.house)} house, a strong house.`,
      points: 1,
    });
  } else if (S.dusthanas.includes(p.house)) {
    out.push({
      text: `${role} ${name} sits in the ${ordinal(p.house)} house, a difficult house.`,
      points: -1,
    });
  }
  if (p.combust)
    out.push({ text: `${role} ${name} is combust (too close to the Sun).`, points: S.combust });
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
    if (p) factors.push(...grahaFactors(p, `${ordinal(house)}-house lord`));
  }

  if (!lords.includes(rule.karaka)) {
    const k = byCode.get(rule.karaka);
    if (k) {
      const dig = DIGNITY_POINTS[k.dignity];
      if (dig !== 0) {
        factors.push({
          text: `Karaka ${nameOf(rule.karaka)} (significator of ${rule.theme}) is ${k.dignity}.`,
          points: Math.sign(dig),
        });
      }
    }
  }
  const strength = input.shadbala.find((r) => r.graha === rule.karaka);
  if (strength) {
    const strong = strength.ratio >= 1;
    factors.push({
      text: `${nameOf(rule.karaka)} has ${strong ? 'enough' : 'low'} Shad Bala (${strength.ratio.toFixed(2)}× required).`,
      points: strong ? 1 : -1,
    });
  }

  const sign = houseSign(input.ascSign, mainHouse);
  const bindus = input.sarva[sign - 1];
  if (bindus > S.sav.strong) {
    factors.push({
      text: `The ${ordinal(mainHouse)} house (${SIGNS[sign - 1]}) has ${bindus} Ashtakavarga bindus — well supported.`,
      points: 1,
    });
  } else if (bindus < S.sav.weak) {
    factors.push({
      text: `The ${ordinal(mainHouse)} house (${SIGNS[sign - 1]}) has only ${bindus} Ashtakavarga bindus.`,
      points: -1,
    });
  }

  for (const p of input.planets) {
    if (p.code === 'As' || p.house !== mainHouse) continue;
    const code = p.code as GrahaCode;
    if (HOUSE_BENEFICS.includes(code)) {
      factors.push({
        text: `Benefic ${nameOf(code)} occupies the ${ordinal(mainHouse)} house.`,
        points: 1,
      });
    } else if (HOUSE_MALEFICS.includes(code)) {
      factors.push({
        text: `${nameOf(code)} occupies the ${ordinal(mainHouse)} house and tests it.`,
        points: -1,
      });
    }
  }

  const running = runningDashaLords(input.dashas);
  const activeNow = running.some(
    (c) => lords.includes(c) || rule.houses.includes(byCode.get(c)?.house ?? 0),
  );

  const score = factors.reduce((sum, f) => sum + f.points, 0);
  const tone = toneFor(score);
  factors.sort((a, b) => Math.abs(b.points) - Math.abs(a.points));
  return {
    area: rule.area,
    title: rule.title,
    tone,
    score,
    text: activeNow ? `${rule.tone[tone]} ${rule.active}` : rule.tone[tone],
    factors,
    activeNow,
    source: 'rule',
  };
}

export function predictions(input: PredictionInput): Prediction[] {
  return PREDICTION_AREAS.map((rule) => predictArea(rule, input));
}
