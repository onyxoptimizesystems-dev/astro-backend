/**
 * Lal Kitab chart: places the nine planets in fixed houses (house 1 = Aries, lagna sign's
 * houses counted whole-sign; signs themselves are ignored) and computes every grammar fact.
 * Pure maths; nothing stored. Never mixes in Vedic or KP rules.
 */
import { GRAHA_ORDER, GrahaCode, LK_FIST, LK_HOUR_PLANET, LK_WEEKDAY_PLANET } from '../constants';
import type { LkChart, LkNote } from '../interfaces/lal-kitab.interface';
import { houseFrom, signOf } from './chart.utils';
import { grahaState } from './ephemeris.engine';
import { siderealAscendant } from './lagna.engine';
import {
  aspects,
  houseStates,
  LkPlacement,
  moonChart,
  occupants,
  relations,
} from './lal-kitab-geometry.engine';
import {
  binmukabil,
  earlierLater,
  marsKind,
  masnui,
  planetStates,
  sathi,
  scapegoats,
} from './lal-kitab-state.engine';
import {
  chartKinds,
  eclipses,
  emptyHouseRules,
  fortune,
  houseGroups,
  isMinor,
  minorYears,
  rinPitri,
} from './lal-kitab-facts.engine';

export interface LkBirthInput {
  profileId: string;
  name: string;
  utcMs: number;
  latitude: number;
  longitude: number;
  /** Local civil birth date-time, "YYYY-MM-DDTHH:mm[:ss]". */
  birthDateTime: string;
}

export const LK_NOTES: LkNote[] = [
  {
    code: 'method',
    en: 'Lal Kitab ignores signs: house 1 is always Aries and only the house a planet sits in counts.',
    hi: 'लाल किताब में राशि नहीं देखी जाती: खाना 1 हमेशा मेष; सिर्फ़ ग्रह का खाना मायने रखता है।',
    source: 'AS p1–2; LKE p2',
  },
  {
    code: 'grahphal',
    en: 'A planet alone in its pakka, exalted or debilitated house gives a fixed result (grahphal); other placements can be changed by remedies (rashiphal).',
    hi: 'पक्के, उच्च या नीच घर में अकेला ग्रह पक्का फल (ग्रहफल) देता है; बाकी हालतें उपाय से बदलती हैं (राशिफल)।',
    source: 'AS p10',
  },
  {
    code: 'not-vedic',
    en: 'This reading follows Lal Kitab only; it does not use Vedic or KP rules.',
    hi: 'यह फल केवल लाल किताब के नियमों से है; वैदिक या KP नियम शामिल नहीं।',
    source: '',
  },
];

/** Lal Kitab house of each planet from sidereal positions (whole-sign houses from the lagna). */
export function lkPlacement(utcMs: number, latitude: number, longitude: number): LkPlacement {
  const asc = signOf(siderealAscendant(utcMs, latitude, longitude));
  return Object.fromEntries(
    GRAHA_ORDER.map((g) => [g, houseFrom(asc, signOf(grahaState(g, utcMs).longitude))]),
  ) as LkPlacement;
}

/** Weekday (0 = Sunday) and hour of a local "YYYY-MM-DDTHH:mm" string. */
export function localDayHour(local: string): { weekday: number; hour: number } {
  const [d, t = '00:00'] = local.split('T');
  const [y, m, day] = d.split('-').map(Number);
  return { weekday: new Date(Date.UTC(y, m - 1, day)).getUTCDay(), hour: Number(t.split(':')[0]) };
}

export const hourPlanet = (hour: number): GrahaCode =>
  LK_HOUR_PLANET.find((h) => hour >= h.from && hour < h.to)?.planet ?? 'Sa';

/** All grammar facts for a placement. Separate from the ephemeris so tests can feed charts. */
export function lkAnalyse(
  p: LkPlacement,
  meta: { profileId: string; name: string; weekday: number; hour: number },
): LkChart {
  const planets = planetStates(p);
  const moon = moonChart(p);
  const moonPlanets = planetStates(moon);
  const birthdayPlanet = LK_WEEKDAY_PLANET[meta.weekday];
  const fist = LK_FIST.flatMap((h) => occupants(p, h));
  return {
    profileId: meta.profileId,
    name: meta.name,
    houses: houseStates(p),
    planets,
    aspects: aspects(p),
    relations: relations(p),
    masnui: masnui(p),
    mars: marsKind(p),
    sathi: sathi(p),
    binmukabil: binmukabil(p),
    earlierLater: earlierLater(p),
    scapegoats: scapegoats(planets),
    chartKinds: chartKinds(p),
    eclipses: eclipses(p),
    houseGroups: houseGroups(p),
    emptyHouseRules: emptyHouseRules(p),
    rinPitri: rinPitri(p),
    fist: { planets: fist, empty: fist.length === 0 },
    fortune: { birth: fortune(p, planets), moonChart: fortune(moon, moonPlanets) },
    moonChart: GRAHA_ORDER.map((g) => ({ planet: g, house: moon[g] })),
    birthday: { planet: birthdayPlanet, weekday: meta.weekday },
    birthTime: { planet: hourPlanet(meta.hour), actsFromHouse: p[birthdayPlanet] },
    minorYears: isMinor(p) ? minorYears(p) : null,
    notes: LK_NOTES,
  };
}

export function lalKitabChart(input: LkBirthInput): LkChart {
  const { weekday, hour } = localDayHour(input.birthDateTime);
  return lkAnalyse(lkPlacement(input.utcMs, input.latitude, input.longitude), {
    profileId: input.profileId,
    name: input.name,
    weekday,
    hour,
  });
}
