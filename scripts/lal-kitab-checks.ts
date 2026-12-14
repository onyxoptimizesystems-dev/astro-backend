/**
 * Lal Kitab Phase 1 checks: grammar tables against Arun Sanhita (AS) and synthetic charts for
 * each rule (pakka/uchch/neech, grahphal, Mars nek/bad, masnui, sleeping, relations, special
 * effects, chart kinds, rin pitri, Moon chart, fortune planet, birthday/time planet).
 *   npm run test:lalkitab      (VERBOSE=1 prints a real chart)
 * Exits 1 on any failure.
 */
import { GRAHA_ORDER, GrahaCode, LK_HOUSE_RELATIONS } from '../src/modules/astrology/constants';
import { goodBadCovers } from '../src/modules/astrology/engine/lal-kitab-facts.engine';
import {
  LkPlacement,
  relationKinds,
} from '../src/modules/astrology/engine/lal-kitab-geometry.engine';
import {
  birthDayTime,
  birthTimePlanet,
  lalKitabChart,
  lkAnalyse,
} from '../src/modules/astrology/engine/lal-kitab.engine';
import { lalKitabPredictions } from '../src/modules/astrology/engine/lal-kitab-predictions.engine';
import {
  LK_MAX_ACTIVE,
  lalKitabRemedies,
  lkGivesAway,
} from '../src/modules/astrology/engine/lal-kitab-remedies.engine';
import { localToUtc } from '../src/modules/astrology/engine/time.utils';
import { LK_PLANET_HOUSE } from '../src/modules/astrology/knowledge/lal-kitab-planet-house.data';
import { LK_REMEDIES } from '../src/modules/astrology/knowledge/lal-kitab-remedies.data';
import {
  lalKitabLife,
  lkPairHouseLine,
  lkPairInfo,
  marriageAvoid,
  marriageYearOk,
} from '../src/modules/astrology/engine/lal-kitab-life.engine';
import { rajYoga } from '../src/modules/astrology/engine/lal-kitab-raj-yoga.engine';
import { LK_PAIRS } from '../src/modules/astrology/knowledge/lal-kitab-life.data';
import {
  LK_ALL_TOGETHER,
  LK_PANCHAYAT_LINES,
  LK_QUADS,
  LK_TRIPLES,
} from '../src/modules/astrology/knowledge/lal-kitab-group.data';
import { lkGroupReadings } from '../src/modules/astrology/engine/lal-kitab-groups.engine';
import { LK_PAIR_HOUSE } from '../src/modules/astrology/knowledge/lal-kitab-pair-house.data';
import { LK_RAJ_YOGAS } from '../src/modules/astrology/knowledge/lal-kitab-raj-yoga.data';
import {
  lalKitabMakaan,
  lkBeams,
  lkMeasure,
  lkPlot,
} from '../src/modules/astrology/engine/lal-kitab-makaan.engine';
import {
  lalKitabCorrection,
  shiftHouse,
  shiftPlacement,
} from '../src/modules/astrology/engine/lal-kitab-correction.engine';
import { lalKitabMind } from '../src/modules/astrology/engine/lal-kitab-mind.engine';
import { LK_BRAIN_HOUSES } from '../src/modules/astrology/knowledge/lal-kitab-mind.data';
import { LK_PALM_MARKS } from '../src/modules/astrology/knowledge/lal-kitab-correction.data';
import { LK_PLANETS } from '../src/modules/astrology/constants';
import {
  LK_COURTYARDS,
  LK_HOUSE_SIGNS,
  LK_SATURN_BUILDING,
  LK_SEATS,
} from '../src/modules/astrology/knowledge/lal-kitab-makaan.data';
import {
  ageRuler,
  deceitColumns,
  lalKitabVarshphal,
  lkMahadasha,
  lkCurrentAge,
} from '../src/modules/astrology/engine/lal-kitab-varshphal.engine';
import {
  LK_AGE_RULERS,
  LK_MAHADASHA_YEARS,
  LK_TRAVEL,
  LK_VARSHPHAL_TABLE,
} from '../src/modules/astrology/knowledge/lal-kitab-varshphal.data';

let failed = 0;
const check = (name: string, ok: boolean, detail = '') => {
  if (!ok) failed++;
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? ` — ${detail}` : ''}`);
};
const meta: Parameters<typeof lkAnalyse>[1] = {
  profileId: 't',
  name: 'test',
  weekday: 0,
  timePlanet: 'Su',
};
/** Build a chart; unspecified planets go to `rest` (default house 12 is avoided for clarity). */
const chart = (houses: Partial<Record<GrahaCode, number>>, m = meta) =>
  lkAnalyse(
    { Su: 0, Mo: 0, Ma: 0, Me: 0, Ju: 0, Ve: 0, Sa: 0, Ra: 0, Ke: 0, ...houses } as LkPlacement,
    m,
  );
const planet = (c: ReturnType<typeof chart>, g: GrahaCode) => c.planets.find((x) => x.code === g)!;
const has = (notes: { code: string }[], code: string) => notes.some((x) => x.code === code);

// --- Tables -----------------------------------------------------------------------------------
for (const g of GRAHA_ORDER)
  check(`${g}: good ∪ bad houses cover 1–12 once (AS p55)`, goodBadCovers(g));
{
  const ok = Object.entries(LK_HOUSE_RELATIONS).every(([h, r]) => {
    const H = Number(h);
    const at = (k: number) => ((H + k - 2) % 12) + 1;
    return (
      r.help[0] === at(5) &&
      r.ordinary[0] === at(7) &&
      r.takkar[0] === at(8) &&
      r.buniyad[0] === at(9) &&
      r.dhokha[0] === at(10)
    );
  });
  check('AS p31 relations: help 5th, ordinary 7th, clash 8th, foundation 9th, deceit 10th', ok);
}

// --- All nine exalted -------------------------------------------------------------------------
const exalted = chart({ Su: 1, Mo: 2, Ra: 3, Ju: 4, Me: 6, Sa: 7, Ke: 9, Ma: 10, Ve: 12 });
check(
  'Exalted chart: all nine planets uchch',
  exalted.planets.every((x) => x.uchch),
);
check(
  'Exalted chart: alone + uchch → grahphal for all',
  exalted.planets.every((x) => x.grahphal),
);
check(
  'Exalted chart: fortune planet is the Sun by strength',
  exalted.fortune.birth.planet === 'Su' && exalted.fortune.birth.step === 'exalted',
);
check('Sun in 1 → adult chart', has(exalted.chartKinds, 'baalig'));
check('Mars in 10 alone → Mars nek', exalted.mars.kind === 'nek');

// --- Mars bad, ratandh, relations -------------------------------------------------------------
const ratandh = chart({ Su: 4, Sa: 7, Ma: 4, Mo: 2, Ju: 9, Ve: 3, Me: 5, Ra: 11, Ke: 5 });
check('Sun 4 + Saturn 7 → ratandh chart', has(ratandh.chartKinds, 'ratandh'));
check('Mars in 4 → Mars bad', ratandh.mars.kind === 'bad');
check('Mars debilitated in 4', planet(ratandh, 'Ma').neech && planet(ratandh, 'Ma').tone === 'bad');
check('House 1 → 8 is a clash (takkar)', relationKinds(1, 8).includes('takkar'));
check('House 4 → 1 is deceit (dhokha), per AS p31', relationKinds(4, 1).includes('dhokha'));

// --- Masnui and Mars nek ----------------------------------------------------------------------
const sm = chart({ Su: 5, Me: 5, Ma: 3, Mo: 4, Ju: 9, Ve: 7, Sa: 10, Ra: 12, Ke: 6 });
check(
  'Sun + Mercury → masnui Mars (good)',
  sm.masnui.some((m) => m.acts === 'Ma' && m.of.join() === 'Su,Me'),
);
check(
  'Sun + Mercury → Mars nek',
  sm.mars.kind === 'nek' && sm.mars.reasons.some((r) => r.code === 'mars-su-me'),
);
check('Rahu in 12 + Ketu in 6 → pakka', planet(sm, 'Ra').pakka && planet(sm, 'Ke').pakka);

// --- Special effects (AS p54) -----------------------------------------------------------------
const ke1 = chart({ Ke: 1, Su: 5, Mo: 4, Ma: 3, Me: 9, Ju: 2, Ve: 7, Sa: 10, Ra: 7 });
check('Ketu in 1 makes the Sun act exalted', planet(ke1, 'Su').exaltedBy.includes('Ke'));
const ke11 = chart({ Ke: 11, Me: 9, Mo: 4, Su: 1, Ma: 3, Ju: 2, Ve: 7, Sa: 10, Ra: 5 });
check(
  'Ketu 11 does not ruin the Moon when Mercury is in 9',
  planet(ke11, 'Mo').ruinedBy.length === 0,
);
const ke11b = chart({ Ke: 11, Me: 7, Mo: 4, Su: 1, Ma: 3, Ju: 2, Ve: 7, Sa: 10, Ra: 5 });
check('Ketu 11 ruins the Moon otherwise', planet(ke11b, 'Mo').ruinedBy.includes('Ke'));

// --- Sleeping ---------------------------------------------------------------------------------
const lonely = chart({ Su: 1, Mo: 2, Ma: 3, Me: 4, Ju: 5, Ve: 11, Sa: 11, Ra: 8, Ke: 2 });
check('Sun in its pakka house 1 is awake though 7 is empty (p26)', !planet(lonely, 'Su').sleeping);
check('Moon in 2 with 10 empty → sleeping (p27)', planet(lonely, 'Mo').sleeping);
const later = chart({ Ve: 11, Su: 9, Mo: 10, Ju: 8, Me: 12, Ma: 7, Sa: 7, Ra: 8, Ke: 8 });
check('Venus in 11 with 3 empty → sleeping, the p26 example', planet(later, 'Ve').sleeping);
check(
  'House 2 empty → planets in 9 and 10 sleep (p27)',
  planet(later, 'Su').sleeping && planet(later, 'Mo').sleeping,
);
check(
  'Houses 1–6 all empty → planets in 7 and 12 sleep (p26 verse)',
  planet(later, 'Ma').sleeping && planet(later, 'Me').sleeping,
);
check(
  'One planet in 1–6 wakes 7 and 12',
  !planet(chart({ Ma: 7, Me: 12, Mo: 5, Su: 9, Ju: 8, Ve: 11, Sa: 8, Ra: 8, Ke: 8 }), 'Ma')
    .sleeping,
);
check('Mercury in 4 looks at 10, which is empty → sleeping', planet(lonely, 'Me').sleeping);
check('Rahu in 8 looks at 2 (Moon, Ketu) → awake', !planet(lonely, 'Ra').sleeping);
check('House 12 empty and unaspected → sleeping house', lonely.houses[11].sleeping);
check('House 9 aspected from 3 and 5 → not sleeping', !lonely.houses[8].sleeping);

// --- Chart kinds ------------------------------------------------------------------------------
const blind = chart({ Su: 10, Sa: 10, Mo: 4, Ma: 3, Me: 7, Ju: 2, Ve: 7, Ra: 12, Ke: 6 });
check('Sun and Saturn together in 10 → blind chart', has(blind.chartKinds, 'andha'));
check(
  'Sun + Saturn → masnui Mars bad and "empty Mercury"',
  blind.mars.kind === 'bad' && has(blind.eclipses, 'khali-budh'),
);
const bound = { Su: 1, Mo: 2, Ma: 3, Me: 6, Ju: 9, Ve: 7 } as const;
check(
  'Rahu in 4 and Saturn in 11 → dharmi chart; either alone is not (p11–12)',
  has(chart({ ...bound, Sa: 11, Ra: 4, Ke: 10 }).chartKinds, 'dharmi') &&
    !has(chart({ ...bound, Sa: 11, Ra: 12, Ke: 6 }).chartKinds, 'dharmi') &&
    !has(chart({ ...bound, Sa: 8, Ra: 4, Ke: 10 }).chartKinds, 'dharmi'),
);
const minor = chart({ Su: 2, Mo: 3, Ma: 5, Me: 8, Ju: 9, Ve: 11, Sa: 1, Ra: 4, Ke: 10 });
check(
  'Fist holds only sinful planets → minor chart with 12 year rulers',
  has(minor.chartKinds, 'nabalig') && minor.minorYears?.length === 12,
);
check('Minor chart: year 1 is ruled from house 7', minor.minorYears?.[0].house === 7);
check(
  'Jupiter with Venus → previous-birth chart',
  has(
    chart({ Ju: 5, Ve: 5, Su: 1, Mo: 4, Ma: 3, Me: 7, Sa: 10, Ra: 12, Ke: 6 }).chartKinds,
    'pichhla-janm',
  ),
);

// --- Rin pitri, eclipse ------------------------------------------------------------------------
const debt = chart({ Ve: 2, Ju: 4, Su: 5, Ra: 5, Mo: 4, Ke: 11, Ma: 3, Me: 7, Sa: 10 });
check(
  'Venus in 2 → Jupiter ancestral debt (AS p34)',
  debt.rinPitri.some((r) => r.planet === 'Ju' && r.house === 2),
);
check(
  'Rahu in 5 → debt of self (Sun)',
  debt.rinPitri.some((r) => r.planet === 'Su' && r.by.includes('Ra')),
);
check(
  'Jupiter in 3 is not outside its houses → no Jupiter debt (p34)',
  !chart({ Ve: 2, Ju: 3, Su: 5, Ra: 5, Mo: 4, Ke: 11, Ma: 3, Me: 7, Sa: 10 }).rinPitri.some(
    (r) => r.planet === 'Ju',
  ),
);
check(
  'Ketu in 4: mother’s debt, unless the Moon is there too (p34)',
  chart({ Ke: 4, Mo: 9, Su: 1, Ma: 3, Me: 7, Ju: 2, Ve: 7, Sa: 8, Ra: 10 }).rinPitri.some(
    (r) => r.planet === 'Mo',
  ) &&
    !chart({ Ke: 4, Mo: 4, Su: 1, Ma: 3, Me: 7, Ju: 2, Ve: 7, Sa: 8, Ra: 10 }).rinPitri.some(
      (r) => r.planet === 'Mo',
    ),
);
check(
  'First kind of debt: Moon in 9 with Mercury in 4, not with Mercury in 5 (p34)',
  chart({ Mo: 9, Me: 4, Su: 3, Ma: 3, Ju: 1, Ve: 3, Sa: 8, Ra: 1, Ke: 7 }).rinPitri.some(
    (r) => r.planet === 'Mo' && r.house === 4 && r.by.join() === 'Me',
  ) &&
    !chart({ Mo: 9, Me: 5, Su: 3, Ma: 3, Ju: 1, Ve: 3, Sa: 8, Ra: 1, Ke: 7 }).rinPitri.some(
      (r) => r.planet === 'Mo',
    ),
);
check(
  'Both kinds at once give one entry: Mars in 9, Mercury in 1 (p34)',
  chart({ Ma: 9, Me: 1, Su: 1, Mo: 3, Ju: 3, Ve: 1, Sa: 8, Ra: 4, Ke: 10 }).rinPitri.filter(
    (r) => r.planet === 'Ma',
  ).length === 1,
);
check('Sun with Rahu → solar eclipse yoga', has(debt.eclipses, 'grahan-su-ra'));

// --- Moon chart, fortune ----------------------------------------------------------------------
check(
  'Moon chart puts the Moon in house 1',
  debt.moonChart.find((x) => x.planet === 'Mo')?.house === 1,
);
check(
  'Moon chart keeps distances (Sun 2 houses after Moon → 2)',
  debt.moonChart.find((x) => x.planet === 'Su')?.house === 2,
);
const fb = chart({ Su: 9, Mo: 3, Ma: 5, Me: 11, Ju: 6, Ve: 9, Sa: 2, Ra: 8, Ke: 2 });
check(
  'No exalted planet and empty fist → fortune from house 9',
  fb.fortune.birth.step === 'fallback' && fb.fortune.birth.house === 9,
);
const js = chart({ Ju: 8, Sa: 8, Mo: 11, Su: 5, Ma: 6, Me: 2, Ve: 4, Ra: 1, Ke: 7 });
check(
  'Jupiter + Saturn together do not decide the fortune planet (p43 is about age)',
  js.fortune.birth.planet !== 'Mo',
);
const hm = { Su: 9, Mo: 3, Ma: 5, Me: 4, Ju: 6, Ve: 2, Sa: 9, Ra: 8, Ke: 2 };
check(
  'No exalted planet → own house (Venus 2) comes before the fist (Mercury 4)',
  chart(hm).fortune.birth.planet === 'Ve' && chart(hm).fortune.birth.step === 'home',
);
check("The Sun's only pakka house is 1 (p6, p14)", LK_PLANETS.Su.pakka.join() === '1');
check(
  'Sathi: Sun 10 with Saturn 5, the AS p12 example',
  chart({ Su: 10, Sa: 5, Mo: 4, Ma: 3, Me: 7, Ju: 2, Ve: 7, Ra: 12, Ke: 6 }).sathi.some(
    (s) => s.join() === 'Su,Sa',
  ),
);
check(
  'Not sathi: Sun 1 and Saturn 7 are both exalted at home, not swapped (p12)',
  !chart({ Su: 1, Sa: 7, Mo: 3, Ma: 3, Me: 2, Ju: 7, Ve: 2, Ra: 1, Ke: 7 }).sathi.some(
    (pair) => pair.includes('Su') && pair.includes('Sa'),
  ),
);
check(
  'Sathi counts exalted and debilitated houses: Jupiter 7 with Saturn 4 (p12)',
  chart({ Ju: 7, Sa: 4, Su: 1, Mo: 3, Ma: 3, Me: 1, Ve: 2, Ra: 12, Ke: 6 }).sathi.some(
    (pair) => pair.includes('Ju') && pair.includes('Sa'),
  ),
);
check(
  'Not sathi: Sun 10 with Saturn 3',
  !chart({ Su: 10, Sa: 3, Mo: 4, Ma: 3, Me: 7, Ju: 2, Ve: 7, Ra: 12, Ke: 6 }).sathi.some(
    (pair) => pair.includes('Su') && pair.includes('Sa'),
  ),
);
check(
  'Sathi: Jupiter in 10 and Saturn in 2',
  chart({ Ju: 10, Sa: 2, Su: 1, Mo: 4, Ma: 3, Me: 7, Ve: 7, Ra: 12, Ke: 6 }).sathi.some(
    (s) => s.join() === 'Ju,Sa',
  ),
);

// --- Birthday and birth-time planet ----------------------------------------------------------
{
  const sun = { rise: 360, set: 1110 }; // 6:00 and 18:30
  const at = (h: number, m = 0) => birthTimePlanet(h * 60 + m, sun);
  const day = [at(3, 59), at(4), at(6), at(8), at(10), at(11), at(13), at(15), at(16), at(18)];
  check(
    'Birth-time planets follow the p7 hours',
    day.join() === 'Sa,Ke,Ju,Su,Mo,Ma,Ve,Me,Me,Ra',
    day.join(),
  );
  check('Rahu at dusk, Saturn once the stars are out', at(18, 40) === 'Ra' && at(19, 18) === 'Sa');
  const born = (local: string) =>
    birthDayTime({
      utcMs: localToUtc(local, 'Asia/Kolkata'),
      latitude: 28.6139,
      longitude: 77.209,
      timeZone: 'Asia/Kolkata',
      birthDateTime: local,
    });
  check('Monday 2024-01-01 10:30 → Monday, Moon', born('2024-01-01T10:30').timePlanet === 'Mo');
  const dawn = born('2024-01-01T06:30:00');
  check(
    'Born before sunrise on Monday → still Sunday, Ketu time (p11, p7)',
    dawn.weekday === 0 && dawn.timePlanet === 'Ke',
  );
  check('After that sunrise (7:14) → Monday', born('2024-01-01T07:30:00').weekday === 1);
}
// The Moon and Mars sit away from their pakka houses, so the two houses cannot be confused.
const away: LkPlacement = { Mo: 9, Su: 1, Ma: 11, Me: 7, Ju: 2, Ve: 7, Sa: 10, Ra: 12, Ke: 6 };
const acts = (weekday: number, timePlanet: GrahaCode) =>
  chart(away, { ...meta, weekday, timePlanet }).birthTime.actsFromHouse;
check("Monday evening: Rahu acts from the Moon's pakka house 4 (AS p11, p44)", acts(1, 'Ra') === 4);
check("Tuesday morning: Jupiter acts from Mars's pakka house 3 (AS p45)", acts(2, 'Ju') === 3);
check(
  'Every weekday uses the p11 table, Sunday to Saturday',
  [0, 1, 2, 3, 4, 5, 6].map((d) => acts(d, 'Su')).join() === '1,4,3,7,9,7,10',
);

// --- A real chart -----------------------------------------------------------------------------
{
  const local = '1990-08-15T10:30:00';
  const c = lalKitabChart({
    profileId: 'r',
    name: 'Delhi 1990',
    utcMs: localToUtc(local, 'Asia/Kolkata'),
    latitude: 28.6139,
    longitude: 77.209,
    timeZone: 'Asia/Kolkata',
    birthDateTime: local,
  });
  const h = (g: GrahaCode) => c.planets.find((x) => x.code === g)!.house;
  check(
    'Real chart: every planet in a house 1–12',
    c.planets.every((x) => x.house >= 1 && x.house <= 12),
  );
  check('Real chart: Rahu and Ketu 7 houses apart', (h('Ke') - h('Ra') + 12) % 12 === 6);
  check('Real chart: 12 houses reported', c.houses.length === 12);
  if (process.env.VERBOSE)
    console.log(
      JSON.stringify(
        {
          planets: c.planets.map((x) => [x.code, x.house, x.tone]),
          kinds: c.chartKinds.map((k) => k.code),
          fortune: c.fortune,
          rin: c.rinPitri,
        },
        null,
        1,
      ),
    );
}

// --- P2 readings ------------------------------------------------------------------------------
{
  // Plan §G: no death, lifespan, widowhood, childlessness, suicide or sex-of-child wording.
  const BANNED =
    /\b(death|die|dies|died|dying|widow|childless|suicide|impoten|lifespan|short-lived|son will be born)\b|मृत्यु|मौत|विधवा|निःसंतान|आत्महत्या|मरण/i;
  for (const g of GRAHA_ORDER) {
    const cells = LK_PLANET_HOUSE[g];
    check(`${g}: 12 house readings`, cells.length === 12);
    cells.forEach((cell, i) => {
      const texts = [cell.title, cell.good, cell.bad].flatMap((t) => [t.en, t.hi]);
      const filled = texts.every((t) => t.trim().length > 0);
      const cited = /^AS p\d+/.test(cell.source);
      const hindi = [cell.title.hi, cell.good.hi, cell.bad.hi].every((t) => /[ऀ-ॿ]/.test(t));
      const clean = !texts.some((t) => BANNED.test(t));
      if (!(filled && cited && hindi && clean))
        check(
          `${g} ${i + 1}: reading complete, cited, Hindi, soft`,
          false,
          JSON.stringify(cell.title),
        );
    });
  }
  check('All 108 readings complete, cited, Hindi and softly worded', true);

  const c = chart({ Su: 1, Mo: 5, Ma: 11, Me: 1, Ju: 3, Ve: 2, Sa: 7, Ra: 3, Ke: 9 });
  const pr = lalKitabPredictions(c);
  check('Predictions: 9 planet readings', pr.grahPhal.length === 9);
  check('Predictions: 12 house readings', pr.khanaPhal.length === 12);
  for (const gp of pr.grahPhal) {
    const cell = LK_PLANET_HOUSE[gp.code][gp.house - 1];
    const want = gp.tone === 'bad' ? cell.bad : cell.good;
    const ok =
      gp.text.en === want.en &&
      (gp.tone === 'mixed' ? gp.alt?.en === cell.bad.en : gp.alt === null);
    check(`Predictions: ${gp.code} uses the ${gp.tone} variant`, ok);
    check(
      `Predictions: ${gp.code} says fixed or remediable`,
      gp.notes.some((n) => n.code === (gp.fixed ? 'fixed' : 'remediable')),
    );
  }
  check('Predictions: fortune card has the birth fortune', pr.kismat[0]?.code === 'fortune-birth');
  check(
    'Predictions: the fortune planet is marked on its card',
    !c.fortune.birth.planet ||
      pr.grahPhal
        .find((g) => g.code === c.fortune.birth.planet)!
        .notes.some((n) => n.code === 'fortune'),
  );
  const empty = pr.khanaPhal.filter((h) => !h.planets.length);
  check(
    'Predictions: every empty house says so',
    empty.every((h) => h.lines.some((l) => l.code === 'empty')),
  );
  check(
    'Predictions: deceit card always ends with the yearly note',
    pr.dhokha.at(-1)?.code === 'dhokha-year',
  );
  check(
    'Predictions: summary starts with the chart type',
    pr.saar[0]?.code === c.chartKinds[0]?.code,
  );
  check(
    'Predictions: aspect lines only between occupied houses',
    pr.drishti.every((n) => /^drishti-[A-Z][a-z]-[A-Z][a-z]$/.test(n.code)),
  );
}

// --- P3 remedies ------------------------------------------------------------------------------
{
  const BANNED =
    /\b(death|die|dies|died|dying|widow\w*|childless|suicide|impoten|lifespan|short-lived)\b|मृत्यु|मौत|विधवा|निःसंतान|आत्महत्या|मरण/i;
  const cells = LK_REMEDIES.filter((g) => g.section === 'cell' && g.house !== null);
  check('Remedies: a set for all 108 planet × house cells', cells.length === 108);
  const codes = new Set(LK_REMEDIES.map((g) => g.code));
  check('Remedies: catalogue codes are unique', codes.size === LK_REMEDIES.length);
  const bad = LK_REMEDIES.filter(
    (g) =>
      !g.en.length ||
      !g.hi.length ||
      !/(AS|LKE) p\d/.test(g.source) ||
      !g.hi.every((s) => /[ऀ-ॿ]/.test(s.text)) ||
      !/[ऀ-ॿ]/.test(g.title.hi),
  );
  check(
    'Remedies: every set has EN and HI steps, a Hindi title and a page cite',
    !bad.length,
    bad.map((g) => g.code).join(', '),
  );
  const harsh = LK_REMEDIES.flatMap((g) =>
    [...g.en, ...g.hi]
      .filter((s) => !s.omit && BANNED.test(s.text))
      .map((s) => `${g.code}: ${s.text}`),
  );
  check(
    'Remedies: harsh wording only in omitted lines (plan §G, §H0)',
    !harsh.length,
    harsh.join(' | '),
  );
  const steps = LK_REMEDIES.flatMap((g) => [...g.en, ...g.hi]);
  const shown = steps.filter((x) => !x.omit).map((x) => x.text);
  check(
    'Remedies: omitted lines stay in the catalogue with a reason (§H0)',
    steps.length - shown.length === 77,
    `${steps.length - shown.length}`,
  );
  // §H0: nothing shown may ask for these. "No alcohol", "No ivory" and similar don'ts are fine.
  const RISKY =
    /\b(cow urine|deer|snakes|goats?|parrot|rabbit|rum|pyre|cremation|graveyard|intercourse|heated gold|body weight|sweeper)\b|गोमूत्र|मृगछाला|हिरण|साँपों को|तोता|खरगोश|रम$|चिता|श्मशान|कब्रिस्तान|दिन में संबंध|वज़न बराबर|बुझा दूध/i;
  const SAFE = /shelter|आश्रय|^No |न पालें|chana to goats/;
  const risky = shown.filter((x) => RISKY.test(x) && !SAFE.test(x));
  check('Remedies: no shown line breaks the §H0 decisions', !risky.length, risky.join(' | '));

  // The charity rule must drop a step in both languages or in neither. Venus 12 is the one
  // exception: only the Hindi list has a line about donating a cow.
  const uneven = LK_REMEDIES.filter(
    (g) => !['helper', 'marriage', 'makaan', 'family', 'donts'].includes(g.section),
  )
    .flatMap((g) =>
      GRAHA_ORDER.filter((p) => {
        const drops = (lang: 'en' | 'hi') =>
          g[lang].some((x) => !x.omit && lkGivesAway(x.text, lang, [p]));
        return drops('en') !== drops('hi');
      }).map((p) => `${g.code}/${p}`),
    )
    .filter((x) => x !== 'cell-Ve-12/Ve');
  check(
    'Remedies: the exalted-planet rule acts alike in English and Hindi',
    !uneven.length,
    uneven.join(', '),
  );

  // Deterministic sample of charts.
  let seed = 7;
  const rnd = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
  // Text omitted in one set and shown in another is not a leak.
  const freeTexts = new Set(shown);
  const omittedTexts = new Set(
    steps.filter((x) => x.omit && !freeTexts.has(x.text)).map((x) => x.text),
  );
  const order = ['wake', 'enemy', 'sinful', 'troubled', 'mercury'];
  let fails: string[] = [];
  for (let n = 0; n < 300; n++) {
    const houses = Object.fromEntries(GRAHA_ORDER.map((g) => [g, 1 + Math.floor(rnd() * 12)]));
    const c = chart(houses as Record<GrahaCode, number>);
    const r = lalKitabRemedies(c);
    const picks = [...r.active, ...r.more];
    const exalted = c.planets.filter((p) => p.uchch).map((p) => p.code);
    const all = [...picks, ...r.combos, ...r.quick];
    const why: string[] = [];
    if (r.active.length > LK_MAX_ACTIVE) why.push('more than 3 active');
    if (r.more.length && r.active.length < LK_MAX_ACTIVE) why.push('more without full active');
    for (const p of picks) {
      const pl = planet(c, p.planets[0]);
      if (pl.grahphal || pl.tone === 'good') why.push(`${p.code} for a fixed or good planet`);
    }
    const idx = picks.map((p) => order.indexOf(p.step));
    if (idx.some((v, i) => i && v < idx[i - 1])) why.push('out of §C order');
    if (all.some((p) => [...p.steps.en, ...p.steps.hi].some((t) => omittedTexts.has(t))))
      why.push('omitted line shown');
    if (all.some((p) => p.steps.en.some((t) => lkGivesAway(t, 'en', exalted))))
      why.push('gives away exalted things');
    if (all.some((p) => !p.reason.en || !/[ऀ-ॿ]/.test(p.reason.hi))) why.push('reason missing');
    if (r.rinPitri.length !== c.rinPitri.length) why.push('rin pitri count');
    if (picks.some((p) => p.days !== 43)) why.push('days');
    const rahuBad = planet(c, 'Ra').tone !== 'good';
    if (rahuBad !== r.donts.some((d) => d.code === 'dont-sapphire')) why.push('sapphire rule');
    if (planet(c, 'Mo').house === 6 && !r.donts.some((d) => d.code === 'dont-Mo6'))
      why.push('Moon 6 rule');
    if (why.length) fails.push(`#${n} ${JSON.stringify(houses)}: ${why.join(', ')}`);
  }
  check(
    "Remedies: 300 sample charts follow §C (≤3 active, order, no fixed planets, no omitted lines, don'ts first)",
    !fails.length,
    fails.slice(0, 3).join('\n'),
  );

  const r = lalKitabRemedies(
    chart({ Su: 1, Mo: 5, Ma: 11, Me: 1, Ju: 3, Ve: 2, Sa: 7, Ra: 3, Ke: 9 }),
  );
  check('Remedies: test chart gets active remedies with reasons', r.active.length > 0);
  check(
    'Remedies: exalted Sun → never donate its things',
    r.donts.some((d) => d.code === 'dont-give-Su'),
  );
  check(
    'Remedies: Jupiter + Rahu in 3 → their pair remedy',
    r.combos.some((p) => p.code === 'pair-Ju-Ra'),
  );
  check('Remedies: rules start with one-at-a-time', r.rules[0].code === 'rule-one');
}

// --- P4 varshphal ------------------------------------------------------------------------------
{
  const perm = (xs: number[]) =>
    xs.length === 12 && new Set(xs).size === 12 && xs.every((x) => x >= 1 && x <= 12);
  check('Varshphal: table has 120 rows', LK_VARSHPHAL_TABLE.length === 120);
  const badRows = LK_VARSHPHAL_TABLE.map((r, i) => (perm(r) ? 0 : i + 1)).filter(Boolean);
  check(
    'Varshphal: every row is a permutation of houses 1–12',
    !badRows.length,
    `rows ${badRows.join(',')}`,
  );
  const badBlocks: string[] = [];
  for (let b = 0; b < 10; b++)
    for (let c = 0; c < 12; c++) {
      const col = LK_VARSHPHAL_TABLE.slice(b * 12, b * 12 + 12).map((r) => r[c]);
      if (!perm(col)) badBlocks.push(`block ${b + 1} col ${c + 1}`);
    }
  check(
    'Varshphal: each 12-year block visits every house once per column',
    !badBlocks.length,
    badBlocks.join('; '),
  );
  check(
    'Varshphal: year 1 row starts 1 9 10 (AS p71)',
    LK_VARSHPHAL_TABLE[0].slice(0, 3).join() === '1,9,10',
  );

  const cyc = LK_AGE_RULERS.reduce((n, r) => n + r.to - r.from + 1, 0);
  check('Varshphal: 35-year ruler cycle covers 35 years', cyc === 35);
  check(
    'Varshphal: age 36 ruled by Saturn, 118 by Ketu',
    ageRuler(36).planet === 'Sa' && ageRuler(118).planet === 'Ke',
  );
  check(
    'Varshphal: mahadasha years total 120',
    Object.values(LK_MAHADASHA_YEARS).reduce((a, b) => a + b, 0) === 120,
  );
  check('Varshphal: travel text for all 12 Ketu houses', Object.keys(LK_TRAVEL).length === 12);

  check(
    'Varshphal: before first birthday = year 1',
    lkCurrentAge('2000-06-15T10:00', new Date(Date.UTC(2000, 11, 1))) === 1,
  );
  check(
    'Varshphal: on 30th birthday = year 31',
    lkCurrentAge('2000-06-15T10:00', new Date(Date.UTC(2030, 5, 15))) === 31,
  );
  check(
    'Varshphal: day before 30th birthday = year 30',
    lkCurrentAge('2000-06-15T10:00', new Date(Date.UTC(2030, 5, 14))) === 30,
  );

  const birth = chart({ Su: 1, Mo: 5, Ma: 11, Me: 1, Ju: 3, Ve: 2, Sa: 7, Ra: 3, Ke: 9 });
  const y1 = lalKitabVarshphal({
    birth,
    birthDateTime: '2000-06-15T10:00',
    today: new Date(Date.UTC(2000, 7, 1)),
    age: 1,
  });
  check(
    'Varshphal: year 1 keeps Sun in house 1 (row 1 col 1 = 1)',
    y1.planets.find((p) => p.planet === 'Su')!.house === 1,
  );
  check(
    'Varshphal: year 1 runs birth → first birthday',
    y1.from === '2000-06-15' && y1.to === '2001-06-15',
  );
  const y2 = lalKitabVarshphal({
    birth,
    birthDateTime: '2000-06-15T10:00',
    today: new Date(),
    age: 2,
  });
  check(
    'Varshphal: year 2 moves Sun 1 → 4',
    y2.planets.find((p) => p.planet === 'Su')!.house === 4,
  );
  check(
    'Varshphal: peak month = Sun house; dates inside the year',
    y2.peakMonth.month === 4 && y2.peakMonth.from === '2001-09-15',
  );
  const cols = deceitColumns({ Su: 1, Mo: 5, Ma: 11, Me: 1, Ju: 3, Ve: 2, Sa: 7, Ra: 3, Ke: 9 });
  check(
    'Varshphal: deceit grid starts with the Sun at its house',
    cols[0][0] === 'Su' && cols[1][0] === 'Mo' && cols[2][0] === 'Ke',
  );
  check('Varshphal: empty house 8 → Mars and Saturn in the grid', cols[7].join() === 'Ma,Sa');
  const sun6 = deceitColumns({ Su: 6, Mo: 5, Ma: 11, Me: 1, Ju: 3, Ve: 2, Sa: 7, Ra: 3, Ke: 9 });
  check('Varshphal: Sun in 6 is written in column 9', sun6[8][0] === 'Su');
  check(
    'Varshphal: no death or longevity words',
    !/\b(death|dies?|longevity)\b|मृत्यु|मौत/i.test(JSON.stringify({ ...y2, remedies: null })),
  );
  const m2 = lalKitabVarshphal({
    birth: chart({ Mo: 2, Su: 1, Ma: 3, Me: 4, Ju: 5, Ve: 7, Sa: 10, Ra: 9, Ke: 3 }),
    birthDateTime: '2000-06-15T10:00',
    today: new Date(),
    age: 5,
  });
  check(
    'Varshphal: Moon in 2 → no mahadasha (immune)',
    m2.mahadasha.immune && !m2.mahadasha.watch.length,
  );
  const p41 = { Ma: 4, Ve: 6, Mo: 11, Su: 5, Me: 4, Ju: 6, Sa: 2, Ra: 1, Ke: 7 };
  const mahadashaOf = (p: Record<GrahaCode, number>, age = 5) => lkMahadasha(chart(p), p, age);
  const mars = mahadashaOf({ ...p41, Me: 5 });
  check(
    'Varshphal: Mars 4 with Venus 6 → Mars mahadasha, weak ages 4, 5, 6, 9 (p40)',
    mars.watch.map((w) => `${w.planet} ${w.from}-${w.to}: ${w.ages.join()}`).join() ===
      'Ma 4-10: 4,5,6,9' && mars.watch[0].text.en.includes('one of them'),
    JSON.stringify(mars),
  );
  check(
    'Varshphal: no debilitated equal planet → no mahadasha (p40)',
    !mahadashaOf({ ...p41, Me: 5, Ve: 5 }).watch.length,
  );
}

// --- P5 combinations and life areas -----------------------------------------------------------
{
  const keys = new Set(LK_PAIRS.map((x) => [...x.planets].sort().join('-')));
  check('Life: 36 distinct planet pairs', LK_PAIRS.length === 36 && keys.size === 36);
  const missing: string[] = [];
  GRAHA_ORDER.forEach((a, i) =>
    GRAHA_ORDER.slice(i + 1).forEach((b) => {
      if (!lkPairInfo(a, b)) missing.push(`${a}-${b}`);
    }),
  );
  check('Life: every two planets have a pair entry', !missing.length, missing.join(','));
  check(
    'Life: every pair cites a page',
    LK_PAIRS.every((x) => /^AS p\d/.test(x.source)),
  );

  const lc = chart({ Su: 1, Mo: 5, Ma: 11, Me: 1, Ju: 3, Ve: 2, Sa: 7, Ra: 3, Ke: 9 });
  const l = lalKitabLife(lc, 'male');
  check(
    'Life: test chart has combos in houses 1 and 3',
    l.combos.map((x) => x.house).join() === '1,3',
  );
  check('Life: Sun+Mercury pair read in house 1', l.combos[0].pairs[0].planets.join() === 'Su,Me');
  const three = lalKitabLife(
    chart({ Su: 1, Mo: 1, Ve: 1, Ma: 4, Me: 5, Ju: 6, Sa: 7, Ra: 8, Ke: 2 }),
  );
  check(
    'Life: three in one house → 3 pairs and the group note',
    three.combos[0].pairs.length === 3 && !!three.combos[0].note,
  );

  // Three or more planets in one house (AS p325–336)
  const groups = [...LK_TRIPLES, ...LK_QUADS];
  const gkeys = new Set(groups.map((x) => [...x.planets].sort().join('-')));
  check(
    'Groups: 59 threes numbered 1–59 and 15 fours, all different',
    LK_TRIPLES.length === 59 &&
      LK_TRIPLES.every((x, i) => x.no === i + 1 && new Set(x.planets).size === 3) &&
      LK_QUADS.length === 15 &&
      LK_QUADS.every((x) => new Set(x.planets).size === 4) &&
      gkeys.size === 74,
  );
  const gTexts = [
    ...groups.flatMap((x) => x.lines.map((y) => y.text)),
    ...Object.values(LK_PANCHAYAT_LINES),
    LK_ALL_TOGETHER.raj,
    ...Object.values(LK_ALL_TOGETHER.houses),
  ];
  const gBad = gTexts.filter(
    (x) =>
      !x.en ||
      !/[ऀ-ॿ]/.test(x.hi) ||
      /\b(death|dies?|suicide|childless|widow|lifespan|alcohol|deer)\b/i.test(x.en) ||
      /मौत|मृत्यु|मरे|आत्महत्या|ख़ुदकुशी|खुदकुशी|लावल्द|विधवा|अल्पायु|शराब|मृगछाला/.test(x.hi),
  );
  check('Groups: both languages, no harsh wording', !gBad.length, gBad.map((x) => x.en).join('|'));
  const base = { Su: 1, Mo: 1, Ve: 1, Ma: 1, Me: 1, Ju: 1, Sa: 1, Ra: 2, Ke: 8 };
  const at = (over: Partial<typeof base>, house: number) => {
    const p = { ...base, ...over };
    const inHouse = GRAHA_ORDER.filter((g) => p[g] === house);
    return lkGroupReadings(inHouse, house, p);
  };
  const ju5 = at({ Ju: 5, Su: 5, Ra: 5, Ke: 11 }, 5);
  const ju6 = at({ Ju: 6, Su: 6, Ra: 6, Ke: 12 }, 6);
  check(
    'Groups: Jupiter+Sun+Rahu is good in 5, troubled elsewhere',
    ju5.length === 1 && ju5[0].state === 'good' && ju6[0].state === 'troubled',
  );
  check(
    'Groups: Jupiter+Moon+Mercury in 4 shows only lines for house 4',
    at({ Ju: 4, Mo: 4, Me: 4 }, 4)[0].lines.length === 2,
  );
  check(
    'Groups: four planets read the four-planet entry, not the threes',
    at({ Ju: 5, Su: 5, Mo: 5, Ma: 5 }, 5)
      .map((x) => x.planets.length)
      .join() === '4',
  );
  check(
    'Groups: a four with no line for the house falls back to the threes',
    at({ Ju: 5, Su: 5, Ve: 5, Me: 5 }, 5).every((x) => x.planets.length === 3),
  );
  check(
    'Groups: Jupiter+Sun+Venus+Mercury in 3 needs house 11 empty',
    at({ Ju: 3, Su: 3, Ve: 3, Me: 3 }, 3)[0].planets.length === 4 &&
      at({ Ju: 3, Su: 3, Ve: 3, Me: 3, Ma: 11 }, 3)[0].planets.length === 3,
  );
  const four8 = { Su: 8, Mo: 8, Ma: 8, Sa: 8, Ra: 5, Ke: 11 };
  check(
    'Groups: Sun+Moon+Mars+Saturn has no special effect in 8; house 9 reads the threes',
    at(four8, 8)
      .map((x) => x.planets.length)
      .join() === '4' && at({ Su: 9, Mo: 9, Ma: 9, Sa: 9 }, 9).every((x) => x.planets.length === 3),
  );
  const named = { Sa: 4, Ju: 4, Su: 4, Ve: 4, Me: 4 };
  check(
    'Groups: the named panchayat in 1–6 is excellent',
    at(named, 4)[0].lines.includes(LK_PANCHAYAT_LINES.namedFirst),
  );
  check(
    'Groups: a panchayat without a papi planet gives little',
    at({ Sa: 9 }, 1)[0].lines[0] === LK_PANCHAYAT_LINES.noPapi,
  );
  const eight = { Su: 8, Mo: 8, Ve: 8, Ma: 8, Me: 8, Ju: 8, Sa: 8, Ra: 2, Ke: 8 };
  check(
    'Groups: eight planets in 8 with Rahu in 2 → raj yoga',
    at(eight, 8)[0].lines.includes(LK_ALL_TOGETHER.raj),
  );
  check(
    'Groups: none for two planets',
    l.combos.every((x) => !x.groups.length),
  );
  check(
    'Groups: Sun+Moon+Venus read in the chart',
    three.combos[0].groups[0]?.source === 'AS p328',
  );

  // P5b: pair lines by house and the raj yoga table
  const lines = Object.entries(LK_PAIR_HOUSE);
  check(
    'Pair house: 35 pairs, keyed in the book order (no Rahu–Ketu)',
    lines.length === 35 &&
      lines.every(([k]) => LK_PAIRS.some((x) => x.planets.join('-') === k)) &&
      !LK_PAIR_HOUSE['Ra-Ke'],
  );
  const dup = lines.flatMap(([k, v]) => {
    const seen = v.flatMap((x) => x.houses.map((h) => `${k}:${h}:${x.side}`));
    return seen.filter((x, i) => seen.indexOf(x) !== i);
  });
  check('Pair house: one line per house and side', !dup.length, dup.join(','));
  check(
    'Pair house: English and Hindi everywhere, houses 1–12',
    lines.every(([, v]) =>
      v.every(
        (x) => x.text.en && /[ऀ-ॿ]/.test(x.text.hi) && x.houses.every((h) => h >= 1 && h <= 12),
      ),
    ),
  );
  const harsh = lines.flatMap(([k, v]) =>
    v
      .filter(
        (x) =>
          /\b(death|dies?|suicide|childless|widow|lifespan|impoten|blind)/i.test(x.text.en) ||
          /मौत|मृत्यु|आत्महत्या|खुदकुशी|लावल्द|विधवा|बेवा|नामर्द|अल्पायु/.test(x.text.hi),
      )
      .map((x) => `${k}:${x.houses.join('/')}`),
  );
  check('Pair house: no death, lifespan or childlessness wording', !harsh.length, harsh.join(','));
  check(
    'Pair house: Jupiter+Rahu in 3 read for the test chart',
    !!l.combos[1].pairs[0].houseLine &&
      lkPairHouseLine('Ra', 'Ju', 3, 'troubled')?.text.en ===
        lkPairHouseLine('Ju', 'Ra', 3, 'troubled')?.text.en,
  );
  check(
    'Pair house: only one side given → that side is returned and labelled',
    lkPairHouseLine('Ju', 'Ma', 7, 'good')?.side === 'troubled' &&
      lkPairHouseLine('Su', 'Ke', 5, 'good') === null,
  );
  check(
    'Raj yoga: 25 rows, only row 18 left out',
    LK_RAJ_YOGAS.length === 25 && !LK_RAJ_YOGAS.some((r) => r.no === 18),
  );
  const row4 = { Su: 1, Ju: 4, Sa: 7, Ma: 10, Mo: 2, Me: 1, Ve: 2, Ra: 3, Ke: 9 };
  check(
    'Raj yoga: Sun 1, Jupiter 4, Saturn 7, Mars 10 matches row 4 only',
    rajYoga(row4)
      .matched.map((m) => m.no)
      .join() === '4',
  );
  const row24 = { Sa: 1, Ma: 1, Mo: 3, Ju: 4, Ve: 5, Su: 6, Me: 7, Ra: 2, Ke: 8 } as const;
  check(
    'Raj yoga: row 24 matches with Venus in 5, not without it',
    rajYoga(row24)
      .matched.map((m) => m.no)
      .join() === '24' && !rajYoga({ ...row24, Ve: 6 }).matched.length,
  );
  check('Raj yoga: one planet out → no match', !rajYoga({ ...row4, Ma: 9 }).matched.length);
  const row22 = { Me: 1, Sa: 9, Ju: 9, Su: 2, Ve: 3, Mo: 6, Ma: 10, Ra: 11, Ke: 6 };
  check(
    'Raj yoga: row 22 needs every other planet in 2, 3, 6, 10 or 11',
    rajYoga(row22).matched.some((m) => m.no === 22) &&
      !rajYoga({ ...row22, Ke: 5 }).matched.some((m) => m.no === 22),
  );
  check('Raj yoga: test chart matches none', !l.rajYoga.matched.length);

  check(
    'Life: Rahu in 7 → age 21 avoided',
    marriageAvoid({ Su: 1, Mo: 2, Ma: 3, Me: 4, Ju: 5, Ve: 6, Sa: 8, Ra: 7, Ke: 1 }).ages.includes(
      21,
    ),
  );
  check(
    'Life: Sun with Venus → 22 and 25 avoided',
    marriageAvoid({ Su: 2, Ve: 2, Mo: 3, Ma: 4, Me: 5, Ju: 6, Sa: 8, Ra: 9, Ke: 3 }).ages.join() ===
      '22,25',
  );
  check(
    'Life: Venus in 7 with no blockers → favourable year',
    marriageYearOk({ Su: 1, Mo: 2, Ma: 3, Me: 4, Ju: 5, Ve: 7, Sa: 8, Ra: 9, Ke: 10 }),
  );
  check(
    'Life: Moon in 3 blocks the year',
    !marriageYearOk({ Su: 1, Mo: 3, Ma: 4, Me: 4, Ju: 5, Ve: 7, Sa: 8, Ra: 9, Ke: 10 }),
  );
  check(
    'Life: Mercury in 12 alone does not count',
    !marriageYearOk({ Su: 1, Mo: 2, Ma: 4, Me: 12, Ju: 5, Ve: 6, Sa: 8, Ra: 9, Ke: 10 }),
  );
  check(
    'Life: favourable years inside 18–45, none avoided',
    l.marriage.years.every((y) => y >= 18 && y <= 45),
  );
  check(
    'Life: wealth weights 0–100, strongest first',
    l.wealth.sources.every(
      (s, i, a) => s.weight <= 100 && (i === 0 || a[i - 1].weight >= s.weight),
    ),
  );
  const sample = [ratandh, sm, blind, debt, fb, js, minor];
  const areas = sample.flatMap((x) =>
    lalKitabLife(x).health.areas.map((a) => planet(x, a.planet).tone),
  );
  check(
    'Life: health areas come only from troubled planets',
    areas.length > 0 && areas.every((tone) => tone === 'bad'),
  );
  const txt = JSON.stringify(l);
  check(
    'Life: no sex prediction, death or childless words',
    !/\b(son will|daughter will|boy|girl will|childless|barren|death|dies?|longevity)\b|मृत्यु|निःसंतान|बांझ/i.test(
      txt,
    ),
  );
}

/* ---------- P6 makaan ---------- */
{
  console.log('\nMakaan');
  check(
    'Makaan: book example 15 × 7 hand-lengths → remainder 1, good (AS p422)',
    lkMeasure(15, 7).remainder === 1 && lkMeasure(15, 7).good,
  );
  check(
    'Makaan: remainder 0 reads as row 8 and is not good',
    !lkMeasure(1, 2).good && lkMeasure(1, 2).remainder === 0 && !!lkMeasure(1, 2).effect,
  );
  check(
    'Makaan: odd remainders good, even bad',
    [1, 2, 3, 4, 5, 6, 7, 8].every((l) => {
      const m = lkMeasure(l, 1);
      return m.good === (m.remainder % 2 === 1);
    }),
  );
  check(
    'Makaan: beams ÷ 4 → 1 royal, 2 bad, 3 raj yoga',
    lkBeams(9).remainder === 1 &&
      lkBeams(10).remainder === 2 &&
      lkBeams(11).text.en.includes('raj yoga'),
  );
  check(
    'Makaan: 4 corners good, 8 corners not',
    lkPlot(4)?.good === true && lkPlot(8)?.good === false && lkPlot() === null,
  );
  check(
    'Makaan: Saturn building line for every house 1–12',
    Array.from({ length: 12 }, (_, i) => i + 1).every((h) => !!LK_SATURN_BUILDING[h]?.hi),
  );
  check(
    'Makaan: house-sign codes unique',
    new Set(LK_HOUSE_SIGNS.map((x) => x.code)).size === LK_HOUSE_SIGNS.length,
  );
  const m = lalKitabMakaan(ratandh, {
    door: 'south',
    signs: ['sa-dark', 'mab-south', 'zz-none'],
    rooms: [{ length: 15, width: 7 }],
    beams: 7,
    corners: 4,
  });
  check(
    'Makaan: Saturn line follows Saturn’s house',
    m.saturn.house === planet(ratandh, 'Sa').house &&
      m.saturn.text === LK_SATURN_BUILDING[m.saturn.house],
  );
  check(
    'Makaan: rooms 1–9 right, 10–12 left',
    m.rooms.every((r) => r.side === (r.house <= 9 ? 'right' : 'left')),
  );
  check('Makaan: south door carries a remedy', m.door?.rank === 4 && !!m.door.remedy);
  check(
    'Makaan: ticked signs grouped by planet, unknown codes ignored',
    m.signs
      .map((x) => x.planet)
      .sort()
      .join() === 'Ma,Sa',
  );
  check(
    'Makaan: bad Mars chart reads Mars signs as troubled',
    m.signs.find((x) => x.planet === 'Ma')?.tone === 'bad',
  );
  check(
    'Makaan: no answers → no readings',
    ((e) => !e.door && !e.plot && !e.beams && !e.measures.length && !e.signs.length)(
      lalKitabMakaan(sm),
    ),
  );
  const seatOf = (h: number) => LK_SEATS.find((s) => s.houses.includes(h));
  check(
    'Makaan: 9 seats cover 12 houses and 9 planets once each',
    LK_SEATS.length === 9 &&
      new Set(LK_SEATS.map((s) => s.ruler)).size === 9 &&
      LK_SEATS.flatMap((s) => s.houses)
        .sort((a, b) => a - b)
        .join() === '1,2,3,4,5,6,7,8,9,10,11,12',
  );
  check(
    'Makaan: book seats — Moon 4 north-east (p424), house 9 centre, house 5 east (p65)',
    seatOf(4)?.dir === 'ne' &&
      seatOf(4)?.ruler === 'Mo' &&
      seatOf(9)?.dir === 'c' &&
      seatOf(5)?.dir === 'e',
  );
  check(
    'Makaan: Saturn (iron safe) is hostile in the Moon’s corner (p424)',
    !!m.seats.find((s) => s.dir === 'ne')?.hostile.includes('Sa'),
  );
  check(
    'Makaan: only the south-west allows gold and silver back in (p424)',
    m.seats
      .filter((s) => s.allows)
      .map((s) => s.dir)
      .join() === 'sw',
  );
  const juBad = [1, 2, 3, 4, 5, 6, 8, 9, 10, 11, 12]
    .map((h) =>
      lalKitabMakaan(chart({ Su: 4, Sa: h, Ma: 4, Mo: 2, Ju: 7, Ve: 3, Me: 5, Ra: 11, Ke: 5 })),
    )
    .flatMap((x) => x.seats.filter((s) => s.dir === 'sw'));
  check(
    'Makaan: a troubled Jupiter in house 7 keeps gold out of the south-west',
    juBad.some((s) => !s.allows) &&
      juBad.every((s) => !s.allows === s.planets.some((p) => p.code === 'Ju' && p.tone === 'bad')),
  );
  check(
    'Makaan: water and worship only in the north-east (p423)',
    m.practices.some((p) => p.text.en.includes('water and worship in the north-east')) &&
      m.seats
        .filter((s) => s.suits?.en.toLowerCase().includes('worship'))
        .map((s) => s.dir)
        .join() === 'ne',
  );
  check(
    'Makaan: every planet sits in one seat; only troubled ones get a keep-out line',
    m.seats.flatMap((s) => s.planets).length === 9 &&
      m.seatLines.length ===
        m.seats.flatMap((s) => s.planets).filter((p) => p.tone === 'bad').length &&
      m.seatLines.some((l) => l.code === 'mk-seat-Ma'),
  );
  check(
    'Makaan: courtyards pair up both ways (p65)',
    Object.entries(LK_COURTYARDS).every(
      ([h, c]) => LK_COURTYARDS[c.courtyard].courtyard === Number(h),
    ) && Object.keys(LK_COURTYARDS).length === 12,
  );
  check(
    'Makaan: a courtyard line for each occupied house',
    m.courtyards.length === ratandh.houses.filter((h) => h.planets.length).length,
  );
  const mt = JSON.stringify(m) + JSON.stringify(LK_SATURN_BUILDING);
  check(
    'Makaan: no death, widow or animal-gift words',
    !/\b(death|dies?|widow|goat|buffalo|graveyard)\b|मौत|मृत्यु|विधवा|रंडवा|बकरी|भैंस/i.test(mt),
  );
}

/* ---------- P7 chart correction ---------- */
{
  console.log('\nCorrection');
  const base = { Su: 5, Me: 5, Ma: 3, Mo: 4, Ju: 9, Ve: 7, Sa: 10, Ra: 12, Ke: 6 } as const;
  check(
    'Correction: lagna one sign later moves house 1 to 12, earlier moves 12 to 1',
    shiftHouse(1, 1) === 12 && shiftHouse(12, -1) === 1 && shiftHouse(7, 0) === 7,
  );
  const none = lalKitabCorrection(sm);
  check(
    'Correction: no answers → no candidates, best or verdict',
    !none.candidates.length && none.best === null && none.verdict === null,
  );
  check(
    'Correction: a question for each of the nine planets, with p55 signs',
    none.questions.length === 9 && none.questions.every((q) => q.areas.en && q.signs?.en),
  );
  check(
    'Correction: every mark places planets in houses 1–12 with EN/HI text',
    LK_PALM_MARKS.every(
      (m) =>
        m.name.en &&
        m.name.hi &&
        m.meaning.hi &&
        Object.values(m.place).every((hs) => hs!.every((h) => h >= 1 && h <= 12)),
    ) && new Set(LK_PALM_MARKS.map((m) => m.code)).size === LK_PALM_MARKS.length,
  );
  const answersFor = (k: number) => {
    const sp = shiftPlacement(base, k);
    return Object.fromEntries(
      GRAHA_ORDER.map((g) => [g, LK_PLANETS[g].good.includes(sp[g]) ? 'good' : 'bad']),
    ) as Record<GrahaCode, 'good' | 'bad'>;
  };
  const fit = lalKitabCorrection(sm, { life: answersFor(0) });
  check(
    'Correction: answers that match the birth chart keep it (shift 0)',
    fit.candidates.length === 7 && fit.best === 0 && /already fits/.test(fit.verdict?.en ?? ''),
  );
  const moved = lalKitabCorrection(sm, { life: answersFor(1) });
  const c1 = moved.candidates.find((c) => c.shift === 1)!;
  check(
    'Correction: answers matching the lagna one sign later score 9 of 9 there',
    c1.matched === 9 && c1.checked === 9,
  );
  check(
    'Correction: a lead of one is called slight, not clear',
    moved.best === 1 && /not enough/.test(moved.verdict?.en ?? ''),
  );
  const runs = [1, 2, 3, -1, -2, -3].map((k) => lalKitabCorrection(sm, { life: answersFor(k) }));
  const lead = (r: typeof moved) =>
    r.candidates.find((c) => c.shift === r.best)!.matched -
    r.candidates.find((c) => c.shift === 0)!.matched;
  check(
    'Correction: a lead of two or more suggests checking the birth time, never changing it',
    runs.some((r) => lead(r) >= 2) &&
      runs.every((r) =>
        lead(r) >= 2
          ? /does not change your chart/.test(r.verdict!.en)
          : !/clearly/.test(r.verdict!.en),
      ),
  );
  const one = lalKitabCorrection(sm, { life: { Ju: 'bad' } });
  check(
    'Correction: one answer is never enough for a clear suggestion',
    !/clearly/.test(one.verdict?.en ?? ''),
  );
  const pm = lalKitabCorrection(chart({ ...base, Ma: 1 }), {
    marks: ['sword', 'nope', 'sword'],
    line: 'fish',
  });
  const b0 = pm.candidates.find((c) => c.shift === 0)!;
  check(
    'Correction: sword mark checks Mars in 1; fish line checks Rahu and Ketu; unknown/duplicate marks ignored',
    b0.checked === 3 &&
      b0.checks.find((c) => c.code === 'sword')?.ok === true &&
      b0.checks.filter((c) => c.kind === 'line').length === 2,
  );
  check(
    'Correction: readings only for ticked marks',
    pm.readings.map((r) => r.code).join() === 'sword',
  );
  check(
    'Correction: no thief, fraud, coward or death words',
    !/\b(thief|fraud|coward|cruel|death|dies?)\b|चोर|फरेबी|बुजदिल|दरिद्री|मृत्यु|बेरहम/i.test(
      JSON.stringify(none),
    ),
  );
}

/* ---------- P8 mind profile ---------- */
{
  console.log('\nMind');
  const nos = LK_BRAIN_HOUSES.map((b) => b.no);
  check(
    'Mind: brain houses 1–42 except 37, each once, chart houses 1–12, EN/HI',
    nos.length === 41 &&
      new Set(nos).size === 41 &&
      !nos.includes(37) &&
      LK_BRAIN_HOUSES.every(
        (b) => b.house >= 1 && b.house <= 12 && b.planets.length && b.quality.hi && b.text.hi,
      ),
  );
  check(
    'Mind: book example — Jupiter in 4 brings out sympathy (brain house 21, AS p353)',
    lalKitabMind(chart({ ...{ Su: 5, Me: 5, Ma: 3, Mo: 1, Ve: 7, Sa: 10, Ra: 12, Ke: 6 }, Ju: 4 }))
      .houses.find((h) => h.house === 4)!
      .qualities.some((q) => q.no === 21),
  );
  check(
    'Mind: book example — Saturn in 8 brings out self-regard (brain house 14, AS p353)',
    lalKitabMind(chart({ Su: 5, Me: 5, Ma: 3, Mo: 4, Ju: 9, Ve: 7, Sa: 8, Ra: 12, Ke: 6 }))
      .houses.find((h) => h.house === 8)!
      .qualities.some((q) => q.no === 14),
  );
  const mind = lalKitabMind(sm);
  check(
    'Mind: only occupied houses, in order',
    mind.houses.map((h) => h.house).join() === '3,4,5,6,7,9,10,12',
  );
  check(
    'Mind: ★ only where a brain house’s own planet sits; 27+ marked as results',
    mind.houses.every((h) =>
      h.qualities.every(
        (q) => q.strong === q.planets.some((g) => h.planets.includes(g)) && q.result === q.no >= 27,
      ),
    ) && mind.strong.every((q) => q.strong),
  );
  check(
    'Mind: no revenge, theft, fraud, ruin or foolish words',
    !/\b(revenge|theft|thief|fraud|ruin|fool(ish)?|stupid|deceit)\b|चोरी|धोखेबाज़?|तबाही|बेवकूफ़?|फरेब/i.test(
      JSON.stringify(LK_BRAIN_HOUSES),
    ),
  );
}

console.log(failed ? `\n${failed} check(s) FAILED` : '\nAll Lal Kitab checks passed');
process.exit(failed ? 1 : 0);
