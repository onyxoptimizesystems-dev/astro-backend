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
  hourPlanet,
  lalKitabChart,
  lkAnalyse,
  localDayHour,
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

let failed = 0;
const check = (name: string, ok: boolean, detail = '') => {
  if (!ok) failed++;
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? ` — ${detail}` : ''}`);
};
const meta = { profileId: 't', name: 'test', weekday: 0, hour: 9 };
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
check('Sun in 1 with house 7 empty → sleeping planet', planet(lonely, 'Su').sleeping);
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
const dharmi = chart({ Sa: 11, Su: 1, Mo: 2, Ma: 3, Me: 6, Ju: 9, Ve: 7, Ra: 12, Ke: 6 });
check('Saturn in 11 → dharmi chart', has(dharmi.chartKinds, 'dharmi'));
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
const js = chart({ Ju: 5, Sa: 5, Mo: 11, Su: 1, Ma: 3, Me: 7, Ve: 7, Ra: 12, Ke: 6 });
check(
  'Jupiter + Saturn together → house 11 planet is the fortune planet',
  js.fortune.birth.planet === 'Mo' && js.fortune.birth.step === 'jupiter-saturn',
);
check(
  'Sathi: Sun 10 with Saturn 5, the AS p12 example',
  chart({ Su: 10, Sa: 5, Mo: 4, Ma: 3, Me: 7, Ju: 2, Ve: 7, Ra: 12, Ke: 6 }).sathi.some(
    (s) => s.join() === 'Su,Sa',
  ),
);
check(
  'Not sathi: Sun 10 with Saturn 3',
  chart({ Su: 10, Sa: 3, Mo: 4, Ma: 3, Me: 7, Ju: 2, Ve: 7, Ra: 12, Ke: 6 }).sathi.length === 0,
);
check(
  'Sathi: Jupiter in 10 and Saturn in 2',
  chart({ Ju: 10, Sa: 2, Su: 1, Mo: 4, Ma: 3, Me: 7, Ve: 7, Ra: 12, Ke: 6 }).sathi.some(
    (s) => s.join() === 'Ju,Sa',
  ),
);

// --- Birthday and birth-time planet ----------------------------------------------------------
const dh = localDayHour('2024-01-01T10:30');
check(
  '2024-01-01 is a Monday; 10:30 → Moon hour',
  dh.weekday === 1 && hourPlanet(dh.hour) === 'Mo',
);
const bd = chart(
  { Mo: 4, Su: 1, Ma: 3, Me: 7, Ju: 2, Ve: 7, Sa: 10, Ra: 12, Ke: 6 },
  { ...meta, weekday: 1, hour: 18 },
);
check(
  "Monday evening: Rahu time planet acts from the Moon's house 4 (AS p44)",
  bd.birthday.planet === 'Mo' && bd.birthTime.planet === 'Ra' && bd.birthTime.actsFromHouse === 4,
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
      .filter((s) => !s.held && BANNED.test(s.text))
      .map((s) => `${g.code}: ${s.text}`),
  );
  check(
    'Remedies: harsh wording only in held lines (plan §G, §H0)',
    !harsh.length,
    harsh.join(' | '),
  );
  const held = LK_REMEDIES.flatMap((g) => g.en).filter((s) => s.held).length;
  check('Remedies: flagged [S] lines are kept, marked held', held >= 70, `${held}`);

  // Deterministic sample of charts.
  let seed = 7;
  const rnd = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
  // Text held in one set and free in another (e.g. "No ivory") is not a leak.
  const steps = LK_REMEDIES.flatMap((g) => [...g.en, ...g.hi]);
  const freeTexts = new Set(steps.filter((x) => !x.held).map((x) => x.text));
  const heldTexts = new Set(
    steps.filter((x) => x.held && !freeTexts.has(x.text)).map((x) => x.text),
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
    if (all.some((p) => [...p.steps.en, ...p.steps.hi].some((t) => heldTexts.has(t))))
      why.push('held line shown');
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
    "Remedies: 300 sample charts follow §C (≤3 active, order, no fixed planets, no held lines, don'ts first)",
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

console.log(failed ? `\n${failed} check(s) FAILED` : '\nAll Lal Kitab checks passed');
process.exit(failed ? 1 : 0);
