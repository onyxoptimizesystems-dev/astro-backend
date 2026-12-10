/**
 * Flat facts about a birth chart for the yoga and dosha rules (json-logic in knowledge/).
 * Relations that json-logic cannot express well (lordships, mutual aspects, exchanges,
 * neecha bhanga) are worked out here once. Pure — no Nest, DB or HTTP.
 */
import {
  GRAHA_ASPECTS,
  GRAHA_NAMES_HI,
  GRAHA_ORDER,
  GRAHAS,
  GrahaCode,
  KENDRAS,
  SIGN_LORDS,
  SIGNS,
  SIGNS_HI,
  TRIKONAS,
  YOGA_BENEFICS,
  YOGA_TARA_GRAHAS,
} from '../constants';
import type { Dignity, PlanetPosition } from '../interfaces/kundali.interface';
import { houseFrom } from './chart.utils';
import { norm360 } from './ephemeris.engine';

export interface GrahaFact {
  code: GrahaCode;
  graha: string;
  grahaHi: string;
  house: number;
  houseFromMoon: number;
  sign: number;
  signName: string;
  signNameHi: string;
  dignity: Dignity;
  combust: boolean;
  retrograde: boolean;
  /** Sign of this graha counted from Jupiter's sign (Shakata, Manglik reduction). */
  houseFromJupiter: number;
  /** Houses (from the lagna) whose sign this graha rules. */
  lordOf: number[];
  /** Rules a kendra other than the 1st, and a trikona other than the 1st (yogakaraka). */
  ownsKendra: boolean;
  ownsTrikona: boolean;
  /** Debilitated, but the lord of its sign or of its exaltation sign is in a kendra from lagna or Moon. */
  neechaBhanga: boolean;
}

export type LinkKind = 'exchange' | 'conjunction' | 'aspect';

/** The lords of houses a and b (a < b, different grahas) are linked. */
export interface LinkFact {
  a: number;
  b: number;
  lordA: GrahaCode;
  lordB: GrahaCode;
  kind: LinkKind;
}

/** Where the lord of each house sits. */
export interface LordFact {
  house: number;
  lord: GrahaCode;
  inHouse: number;
}

export interface NeighbourFact {
  /** Grahas (Mars … Saturn) in the 2nd and 12th sign from the body, and with it. */
  second: number;
  twelfth: number;
  with: number;
  secondNames: string;
  secondNamesHi: string;
  twelfthNames: string;
  twelfthNamesHi: string;
}

export interface KundaliFacts {
  ascSign: number;
  moonSign: number;
  moonSignName: string;
  moonSignNameHi: string;
  grahas: GrahaFact[];
  /** Same facts by code, for `g.Ju.house` style conditions. */
  g: Record<GrahaCode, GrahaFact>;
  links: LinkFact[];
  lords: LordFact[];
  moon: NeighbourFact & {
    /** Me, Ju, Ve in the 6th, 7th or 8th from the Moon. */
    beneficsIn678: number;
    /** Grahas other than the Moon (no nodes) in a kendra from the lagna or from the Moon. */
    kendraCompany: number;
  };
  sun: NeighbourFact;
  /** All seven grahas on one side of the Rahu–Ketu axis. */
  kaalSarp: boolean;
  rahuHouse: number;
}

const LINK_ORDER: LinkKind[] = ['exchange', 'conjunction', 'aspect'];

const aspects = (from: GrahaFact, to: GrahaFact) =>
  (GRAHA_ASPECTS[from.code] ?? []).includes(houseFrom(from.sign, to.sign));

function neighbours(all: GrahaFact[], bodySign: number, skip: GrahaCode[]): NeighbourFact {
  const tara = all.filter(
    (x) => (YOGA_TARA_GRAHAS as readonly string[]).includes(x.code) && !skip.includes(x.code),
  );
  const at = (h: number) => tara.filter((x) => houseFrom(bodySign, x.sign) === h);
  const names = (xs: GrahaFact[], hi = false) =>
    xs.map((x) => (hi ? x.grahaHi : x.graha)).join(', ');
  return {
    second: at(2).length,
    twelfth: at(12).length,
    with: at(1).length,
    secondNames: names(at(2)),
    secondNamesHi: names(at(2), true),
    twelfthNames: names(at(12)),
    twelfthNamesHi: names(at(12), true),
  };
}

export function kundaliFacts(planets: PlanetPosition[], ascSign: number): KundaliFacts {
  const pos = new Map(planets.map((p) => [p.code, p]));
  const moonSign = pos.get('Mo')!.signNumber;
  const lordOfHouse = (h: number) => SIGN_LORDS[(ascSign - 1 + h - 1) % 12];

  const base: GrahaFact[] = GRAHA_ORDER.map((code) => {
    const p = pos.get(code)!;
    const lordOf = Array.from({ length: 12 }, (_, i) => i + 1).filter(
      (h) => lordOfHouse(h) === code,
    );
    return {
      code,
      graha: GRAHAS[code].name,
      grahaHi: GRAHA_NAMES_HI[code],
      house: p.house,
      houseFromMoon: houseFrom(moonSign, p.signNumber),
      sign: p.signNumber,
      signName: SIGNS[p.signNumber - 1],
      signNameHi: SIGNS_HI[p.signNumber - 1],
      dignity: p.dignity,
      combust: p.combust,
      retrograde: p.retrograde,
      houseFromJupiter: houseFrom(pos.get('Ju')!.signNumber, p.signNumber),
      lordOf,
      ownsKendra: lordOf.some((h) => h !== 1 && KENDRAS.includes(h)),
      ownsTrikona: lordOf.some((h) => h !== 1 && TRIKONAS.includes(h)),
      neechaBhanga: false,
    };
  });
  const g = Object.fromEntries(base.map((x) => [x.code, x])) as Record<GrahaCode, GrahaFact>;

  const inKendra = (code: GrahaCode) =>
    KENDRAS.includes(g[code].house) || KENDRAS.includes(g[code].houseFromMoon);
  for (const x of base) {
    if (x.dignity !== 'debilitated') continue;
    const exalted = GRAHAS[x.code].exaltedIn;
    const helpers = [SIGN_LORDS[x.sign - 1], exalted ? SIGN_LORDS[exalted - 1] : null];
    x.neechaBhanga = helpers.some((h) => h !== null && h !== x.code && inKendra(h));
  }

  const lords: LordFact[] = Array.from({ length: 12 }, (_, i) => {
    const lord = lordOfHouse(i + 1);
    return { house: i + 1, lord, inHouse: g[lord].house };
  });

  const links: LinkFact[] = [];
  for (let a = 1; a <= 12; a++) {
    for (let b = a + 1; b <= 12; b++) {
      const la = g[lordOfHouse(a)];
      const lb = g[lordOfHouse(b)];
      if (la.code === lb.code) continue;
      const kinds: Record<LinkKind, boolean> = {
        exchange: la.house === b && lb.house === a,
        conjunction: la.sign === lb.sign,
        aspect: aspects(la, lb) && aspects(lb, la),
      };
      const kind = LINK_ORDER.find((k) => kinds[k]);
      if (kind) links.push({ a, b, lordA: la.code, lordB: lb.code, kind });
    }
  }

  const rahu = pos.get('Ra')!.longitude;
  const sides = (['Su', 'Mo', 'Ma', 'Me', 'Ju', 'Ve', 'Sa'] as GrahaCode[]).map(
    (c) => norm360(pos.get(c)!.longitude - rahu) < 180,
  );
  const sevenNoMoon = base.filter((x) => !['Mo', 'Ra', 'Ke'].includes(x.code));

  return {
    ascSign,
    moonSign,
    moonSignName: SIGNS[moonSign - 1],
    moonSignNameHi: SIGNS_HI[moonSign - 1],
    grahas: base,
    g,
    links,
    lords,
    moon: {
      ...neighbours(base, moonSign, []),
      beneficsIn678: base.filter(
        (x) =>
          (YOGA_BENEFICS as readonly string[]).includes(x.code) &&
          [6, 7, 8].includes(x.houseFromMoon),
      ).length,
      kendraCompany: sevenNoMoon.filter(
        (x) => KENDRAS.includes(x.house) || KENDRAS.includes(x.houseFromMoon),
      ).length,
    },
    sun: neighbours(base, g.Su.sign, []),
    kaalSarp: sides.every(Boolean) || sides.every((s) => !s),
    rahuHouse: g.Ra.house,
  };
}
