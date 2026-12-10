/**
 * Bhava phal (K3): for each house, the reading of its lord's placement and of the grahas in it,
 * all from knowledge/kundali-houses.data.ts, with json-logic modifiers over the graha facts.
 * Pure — no Nest, DB or HTTP.
 */
import * as jsonLogic from 'json-logic-js';
import { GRAHA_ORDER, SIGNS, SIGNS_HI } from '../constants';
import type { HouseNote, HouseReading, HouseReadings } from '../interfaces/house.interface';
import { HOUSE_THEMES } from '../knowledge/dasha-meanings.data';
import {
  HOUSE_MODIFIERS,
  HOUSE_NAMES,
  HOUSE_NOTES,
  LORD_IN_HOUSE,
  LORD_IN_HOUSE_SOURCE,
  PLANET_IN_HOUSE,
  PLANET_IN_HOUSE_SOURCE,
} from '../knowledge/kundali-houses.data';
import type { GrahaFact, KundaliFacts } from './kundali-facts.builder';

type Vars = Record<string, string | number>;
const fill = (t: string, vars: Vars) =>
  t.replace(/\{(\w+)\}/g, (m, k: string) => (k in vars ? String(vars[k]) : m));

/** The modifier sentences whose condition holds for this graha. */
export function houseModifiers(x: GrahaFact): HouseNote[] {
  const vars = { graha: x.graha, grahaHi: x.grahaHi };
  return HOUSE_MODIFIERS.filter((m) => jsonLogic.apply(m.when, x)).map((m) => ({
    text: fill(m.text, vars),
    textHi: fill(m.textHi, vars),
  }));
}

/** Reading for the lord of house `from` sitting in house `to` (English + Hindi). */
export function lordInHouse(from: number, to: number, lord: GrahaFact): HouseNote {
  const vars: Vars = {
    from,
    to,
    graha: lord.graha,
    grahaHi: lord.grahaHi,
    theme: HOUSE_THEMES[from].en,
    themeHi: HOUSE_THEMES[from].hi,
  };
  const tail = from === to ? LORD_IN_HOUSE.own : LORD_IN_HOUSE.to[to];
  return {
    text: fill(LORD_IN_HOUSE.lead.en, vars) + tail.en,
    textHi: fill(LORD_IN_HOUSE.lead.hi, vars) + tail.hi,
  };
}

export function houseReadings(f: KundaliFacts): HouseReadings {
  const houses: HouseReading[] = f.lords.map(({ house, lord, inHouse }) => {
    const sign = ((f.ascSign - 1 + house - 1) % 12) + 1;
    const lf = f.g[lord];
    const reading = lordInHouse(house, inHouse, lf);
    const occupants = GRAHA_ORDER.map((c) => f.g[c])
      .filter((x) => x.house === house)
      .map((x) => {
        const [text, textHi] = PLANET_IN_HOUSE[x.code][house - 1];
        return {
          graha: x.code,
          name: x.graha,
          nameHi: x.grahaHi,
          text,
          textHi,
          notes: houseModifiers(x),
        };
      });
    return {
      house,
      name: HOUSE_NAMES[house].en,
      nameHi: HOUSE_NAMES[house].hi,
      theme: HOUSE_THEMES[house].en,
      themeHi: HOUSE_THEMES[house].hi,
      sign,
      signName: SIGNS[sign - 1],
      signNameHi: SIGNS_HI[sign - 1],
      lord,
      lordName: lf.graha,
      lordNameHi: lf.grahaHi,
      lordHouse: inHouse,
      lordText: reading.text,
      lordTextHi: reading.textHi,
      // A lord sitting in its own house is also an occupant: its notes show there once.
      lordNotes: inHouse === house ? [] : houseModifiers(lf),
      occupants,
    };
  });
  return {
    houses,
    sources: { planets: PLANET_IN_HOUSE_SOURCE, lords: LORD_IN_HOUSE_SOURCE },
    notes: HOUSE_NOTES,
  };
}
