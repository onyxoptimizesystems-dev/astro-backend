/**
 * Lal Kitab combinations and life areas (P5): planets sharing a house, marriage timing,
 * children (gentle), wealth sources and health care areas. Pure; works on the birth chart.
 */
import { GRAHA_ORDER, GrahaCode, LK_PLANET_NAMES, LK_STRENGTH } from '../constants';
import type {
  LkChart,
  LkCombo,
  LkLife,
  LkNote,
  LkPairReading,
  LkPlanet,
} from '../interfaces/lal-kitab.interface';
import {
  LK_CARE_AREAS,
  LK_CHILD_PRACTICES,
  LK_GROUP_NOTE,
  LK_HEALTH_PRACTICES,
  LK_INCOME_UNITS,
  LK_MARRIAGE_AGES,
  LK_MARRIAGE_BLOCK_HOUSES,
  LK_MARRIAGE_BLOCKERS,
  LK_MARRIAGE_HOUSES,
  LK_MONEY_SOURCE,
  LK_PAIRS,
  LK_PANCHAYAT_NOTE,
  LK_WORK_AREAS,
} from '../knowledge/lal-kitab-life.data';
import { LK_PAIR_HOUSE } from '../knowledge/lal-kitab-pair-house.data';
import { friendship, LkPlacement } from './lal-kitab-geometry.engine';
import { lkGroupReadings } from './lal-kitab-groups.engine';
import { rajYoga } from './lal-kitab-raj-yoga.engine';
import { lkYearPlacement, placementOf } from './lal-kitab-varshphal.engine';

const note = (code: string, en: string, hi: string, source: string): LkNote => ({
  code,
  en,
  hi,
  source,
});
const en = (g: GrahaCode) => LK_PLANET_NAMES[g].en;
const hi = (g: GrahaCode) => LK_PLANET_NAMES[g].hi;
const MAX_UNIT = Math.max(...Object.values(LK_INCOME_UNITS));

export const lkPairInfo = (a: GrahaCode, b: GrahaCode) =>
  LK_PAIRS.find((p) => p.planets.includes(a) && p.planets.includes(b) && a !== b);

/* ---------- combinations ---------- */

/** The pair's line for a house: the side that applies, else the only side the book gives. */
export function lkPairHouseLine(
  a: GrahaCode,
  b: GrahaCode,
  house: number,
  side: 'good' | 'troubled',
): LkPairReading['houseLine'] {
  const info = lkPairInfo(a, b);
  const lines = (info && LK_PAIR_HOUSE[info.planets.join('-')]) ?? [];
  const here = lines.filter((l) => l.houses.includes(house));
  const line = here.find((l) => l.side === side) ?? here[0];
  return line ? { side: line.side, text: line.text } : null;
}

function pairReading(a: LkPlanet, b: LkPlanet): LkPairReading | null {
  const info = lkPairInfo(a.code, b.code);
  if (!info) return null;
  const troubled = a.tone === 'bad' || b.tone === 'bad';
  const state = troubled ? 'troubled' : 'good';
  return {
    planets: info.planets,
    friendship: friendship(a.code, b.code),
    state,
    title: info.title,
    text: troubled ? info.bad : info.good,
    houseLine: lkPairHouseLine(a.code, b.code, a.house, state),
    things: info.things,
    source: info.source,
  };
}

export function combos(c: LkChart): LkCombo[] {
  const placement = placementOf(c);
  return c.houses
    .filter((h) => h.planets.length >= 2)
    .map((h) => {
      const ps = LK_STRENGTH.filter((g) => h.planets.includes(g)).map((g) =>
        c.planets.find((p) => p.code === g)!,
      );
      const pairs: LkPairReading[] = [];
      ps.forEach((a, i) =>
        ps.slice(i + 1).forEach((b) => {
          const r = pairReading(a, b);
          if (r) pairs.push(r);
        }),
      );
      return {
        house: h.house,
        planets: ps.map((p) => p.code),
        groups: lkGroupReadings(
          ps.map((p) => p.code),
          h.house,
          placement,
        ),
        pairs,
        note: ps.length >= 5 ? LK_PANCHAYAT_NOTE : ps.length >= 3 ? LK_GROUP_NOTE : null,
      };
    });
}

/* ---------- marriage ---------- */

/** Ages the birth chart marks as unhelpful for marriage (AS p391–392). */
export function marriageAvoid(p: LkPlacement): { ages: number[]; lines: LkNote[] } {
  const ages: number[] = [];
  const lines: LkNote[] = [];
  if (p.Ra === 1 || p.Ra === 7 || p.Ra === p.Ve) {
    ages.push(21);
    lines.push(
      note(
        'mar-ra',
        'Rahu in house 1 or 7, or with Venus: a marriage at 21 is not favoured.',
        'राहु खाना 1 या 7 में, या शुक्र के साथ: 21 की उम्र में विवाह शुभ नहीं।',
        'AS p392',
      ),
    );
  }
  if (p.Su === p.Ve) {
    ages.push(22, 25);
    lines.push(
      note(
        'mar-su-ve',
        'Sun with Venus: ages 22 and 25 are not favoured for marriage.',
        'सूर्य शुक्र के साथ: 22 और 25 की उम्र विवाह के लिए शुभ नहीं।',
        'AS p392',
      ),
    );
  }
  const satAlone6 = p.Sa === 6 && GRAHA_ORDER.every((g) => g === 'Sa' || p[g] !== 6);
  if (satAlone6 && (p.Ve === 2 || p.Ve === 12)) {
    ages.push(18, 19);
    lines.push(
      note(
        'mar-sa6',
        'Saturn alone in house 6 with Venus in 2 or 12: ages 18 and 19 are not favoured.',
        'शनि अकेला खाना 6 में और शुक्र 2 या 12 में: 18 और 19 की उम्र शुभ नहीं।',
        'AS p392',
      ),
    );
  }
  if (p.Mo === 1) {
    ages.push(24, 27);
    lines.push(
      note(
        'mar-mo1',
        'Moon in house 1: ages 24 and 27 are not favoured for marriage.',
        'चंद्र खाना 1 में: 24 और 27 की उम्र विवाह के लिए शुभ नहीं।',
        'AS p391',
      ),
    );
  }
  return { ages, lines };
}

/** A year of life favours marriage when the yearly chart puts Venus or Mercury in 1, 2, 7, 11 or 12. */
export function marriageYearOk(y: LkPlacement): boolean {
  const venus = LK_MARRIAGE_HOUSES.includes(y.Ve);
  const mercury = LK_MARRIAGE_HOUSES.includes(y.Me) && y.Me !== 12;
  const blocked = LK_MARRIAGE_BLOCKERS.some((g) => LK_MARRIAGE_BLOCK_HOUSES.includes(y[g]));
  return (venus || mercury) && !blocked;
}

function marriage(c: LkChart, p: LkPlacement, gender?: string) {
  const avoid = marriageAvoid(p);
  const years: number[] = [];
  for (let age = LK_MARRIAGE_AGES.from; age <= LK_MARRIAGE_AGES.to; age++)
    if (!avoid.ages.includes(age) && marriageYearOk(lkYearPlacement(p, age))) years.push(age);
  const venus = c.planets.find((x) => x.code === 'Ve')!;
  const lines: LkNote[] = [
    note(
      'mar-venus',
      `Venus, the planet of the spouse, is in house ${venus.house} and is ${venus.tone === 'good' ? 'well placed' : venus.tone === 'bad' ? 'troubled — its remedy helps married life' : 'mixed'}.`,
      `जीवनसाथी का ग्रह शुक्र खाना ${venus.house} में है और ${venus.tone === 'good' ? 'अच्छा है' : venus.tone === 'bad' ? 'मंदा है — इसका उपाय वैवाहिक जीवन में मदद करता है' : 'मिला-जुला है'}।`,
      'AS p390',
    ),
    note(
      'mar-how',
      'Favourable years are years of life whose yearly chart puts Venus or Mercury in house 1, 2, 7, 11 or 12, with no Sun, Moon or Rahu in 3 or 11.',
      'शुभ साल वे हैं जिनकी वर्ष कुंडली में शुक्र या बुध खाना 1, 2, 7, 11 या 12 में हों, और खाना 3 या 11 में सूर्य, चंद्र या राहु न हो।',
      'AS p392',
    ),
    ...avoid.lines,
  ];
  if (gender === 'female' && p.Ju === 4)
    lines.push(
      note(
        'mar-ju4',
        'Jupiter in house 4 in a woman’s chart favours an early marriage.',
        'स्त्री के टेवे में बृहस्पति खाना 4 में हो तो जल्दी विवाह शुभ।',
        'AS p392',
      ),
    );
  return { years, lines };
}

/* ---------- children (gentle) ---------- */

function children(c: LkChart) {
  const ju = c.planets.find((x) => x.code === 'Ju')!;
  const ke = c.planets.find((x) => x.code === 'Ke')!;
  const h5 = c.houses.find((h) => h.house === 5)!;
  const lines: LkNote[] = [];
  lines.push(
    ju.tone === 'good'
      ? note(
          'ch-ju',
          `Jupiter, the planet of children, is well placed in house ${ju.house}: a support for children.`,
          `संतान का ग्रह बृहस्पति खाना ${ju.house} में अच्छा है: संतान के लिए सहारा।`,
          'AS p408',
        )
      : note(
          'ch-ju',
          `Jupiter, the planet of children, sits in house ${ju.house}; its remedy and the family practices below give support.`,
          `संतान का ग्रह बृहस्पति खाना ${ju.house} में है; इसका उपाय और नीचे के पारिवारिक उपाय सहारा देते हैं।`,
          'AS p408',
        ),
  );
  lines.push(
    h5.planets.length
      ? note(
          'ch-h5',
          `House 5, the house of children, holds ${h5.planets.map(en).join(' and ')}.`,
          `संतान का खाना 5 में ${h5.planets.map(hi).join(' और ')} हैं।`,
          'AS p408',
        )
      : note(
          'ch-h5',
          'House 5, the house of children, is empty; Jupiter speaks for it.',
          'संतान का खाना 5 खाली है; इसका फल बृहस्पति से देखें।',
          'AS p408',
        ),
  );
  if (ke.tone === 'good')
    lines.push(
      note(
        'ch-ke',
        `Ketu is well placed in house ${ke.house}: raising children brings blessings.`,
        `केतु खाना ${ke.house} में अच्छा है: बच्चों की परवरिश से बरकत।`,
        'AS p401',
      ),
    );
  lines.push(
    note(
      'ch-rule',
      'The app never predicts a child’s sex — the book itself forbids it.',
      'ऐप बच्चे का लिंग कभी नहीं बताता — किताब खुद इसे मना करती है।',
      'AS p410',
    ),
  );
  return { lines, practices: LK_CHILD_PRACTICES };
}

/* ---------- wealth ---------- */

function wealth(c: LkChart) {
  const sources = c.planets
    .filter((p) => p.tone !== 'bad')
    .map((p) => ({
      planet: p.code,
      house: p.house,
      source: LK_MONEY_SOURCE[p.house],
      weight: Math.round((LK_INCOME_UNITS[p.code] / MAX_UNIT) * 100),
    }))
    .sort((a, b) => b.weight - a.weight);
  const work = sources
    .filter((s) => c.planets.find((p) => p.code === s.planet)!.tone === 'good')
    .slice(0, 3)
    .map((s) => ({ planet: s.planet, area: LK_WORK_AREAS[s.planet] }));
  return {
    sources,
    work,
    notes: [
      note(
        'wealth-weight',
        'Weights compare planets by the book’s income table; they are not amounts of money.',
        'वज़न किताब की आय तालिका से ग्रहों की तुलना है; यह रकम नहीं है।',
        'AS p402–403',
      ),
    ],
  };
}

/* ---------- health ---------- */

function health(c: LkChart) {
  return {
    areas: c.planets
      .filter((p) => p.tone === 'bad')
      .map((p) => ({ planet: p.code, house: p.house, area: LK_CARE_AREAS[p.code] })),
    practices: LK_HEALTH_PRACTICES,
    notes: [
      note(
        'health-doctor',
        'These are areas to look after, not a diagnosis. For any health concern, see a doctor.',
        'ये ध्यान रखने की बातें हैं, कोई निदान नहीं। सेहत की किसी भी चिंता में डॉक्टर से मिलें।',
        'AS p427–428',
      ),
    ],
  };
}

const NOTES: LkNote[] = [
  note(
    'p5-house-lines',
    'Where the book gives no line for a pair in a house, each planet simply gives its own result for that house.',
    'जिस खाने के लिए किताब में जोड़ी की पंक्ति नहीं, वहाँ दोनों ग्रह अपना-अपना फल देते हैं।',
    'AS p257–324',
  ),
];

export function lalKitabLife(c: LkChart, gender?: string): LkLife {
  const p = placementOf(c);
  return {
    profileId: c.profileId,
    name: c.name,
    combos: combos(c),
    rajYoga: rajYoga(p),
    marriage: marriage(c, p, gender),
    children: children(c),
    wealth: wealth(c),
    health: health(c),
    notes: NOTES,
  };
}
