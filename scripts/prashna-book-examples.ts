/**
 * Runs the dated example charts of Prasna Tantra (B. V. Raman, pp. 205-220 and the text) through
 * the real Prashna engine and seed rules — no database needed — and checks what the book says
 * about each chart (lagna sign, which yogas form). Exits 1 if a check fails.
 *
 *   npx ts-node -r tsconfig-paths/register scripts/prashna-book-examples.ts      (VERBOSE=1 for reasons)
 */
import 'reflect-metadata';
import { GRAHAS } from '../src/modules/astrology/constants';
import type { EngineRule } from '../src/shared/rule-engine/rule-engine.types';
import { RuleEngineService } from '../src/shared/rule-engine/rule-engine.service';
import { buildPrashnaChart } from '../src/modules/prashna/engine/prashna-chart.engine';
import { analysePrashna, finishReading } from '../src/modules/prashna/engine/prashna-reading.builder';
import { inputLagna, letterLagnaLongitude, numberLagnaLongitude } from '../src/modules/prashna/engine/prashna-input.engine';
import { ashtamangala, horaVisitor } from '../src/modules/prashna/engine/ritual.engine';
import { matchExcludedTopic } from '../src/modules/prashna/engine/excluded-topic.matcher';
import { PRASHNA_CATEGORIES } from '../src/modules/prashna/knowledge/prashna-categories.data';
import { disclaimersFor } from '../src/modules/prashna/knowledge/prashna-disclaimers.data';
import { PRASHNA_EXCLUDED_TOPICS } from '../src/modules/prashna/knowledge/prashna-excluded-topics.data';
import { PRASHNA_RULE_SEEDS } from '../src/modules/prashna/seeds/prashna-rules.seed';

const PLACES = {
  Bangalore: [12.9716, 77.5946],
  Bombay: [18.975, 72.8258],
  'New Delhi': [28.6139, 77.209],
  Madras: [13.0827, 80.2707],
} as const;

interface Example {
  id: string;
  /** Local time as printed in the book (IST, +05:30). */
  local: string;
  place: keyof typeof PLACES;
  category: string;
  outcome: string;
  /** What the book states about the chart and our engine must reproduce. */
  expect: { lagna?: string; yogas?: string[]; noYogas?: string[]; verdictIn?: string[]; insight?: string[] };
  /** A known difference from the book, reported as a warning instead of a failure. */
  knownGap?: string;
  /** When it happened (YYYY-MM-DD; month-level outcomes use the 15th). The timing window must cover it, ± a month. */
  happened?: string;
  /** Why our timing window misses the dated outcome (warning, not failure). */
  timingGap?: string;
}

const EXAMPLES: Example[] = [
  { id: 'I', local: '1950-10-20T21:00', place: 'Bangalore', category: 'money', outcome: 'Became well-off within about a year',
    expect: { verdictIn: ['yes', 'delayed'] }, happened: '1951-10-15',
    timingGap: 'PT degrees and the Moon navamsa agree on ~2 months; the book reasons ~1-2 years.' },
  { id: 'III', local: '1947-09-09T12:25', place: 'Bangalore', category: 'children', outcome: 'Conception about July 1948 (the book\'s navamsa method gave April 1948)',
    expect: { lagna: 'Vrishchika', verdictIn: ['yes', 'delayed', 'mixed'] }, happened: '1948-07-15',
    timingGap: 'Our methods agree on Nov 1947 – Mar 1948, close to the book\'s own April 1948 estimate.' },
  { id: 'VI', local: '1962-11-06T09:20', place: 'Bangalore', category: 'marriage', outcome: 'Married March 1963',
    expect: { yogas: ['KAMBOOLA'], verdictIn: ['yes', 'delayed'] }, happened: '1963-03-15' },
  { id: 'IV', local: '1942-07-01T20:15', place: 'Bombay', category: 'missing', outcome: 'Absent son returned 12 Jul 1942',
    expect: { verdictIn: ['yes', 'delayed'], insight: ['MISSING_PACE', 'MISSING_MODE'] }, happened: '1942-07-12',
    knownGap: 'The book judges from the 5th (son) as lagna; the app judges every missing person from the querent\'s lagna and the 4th.' },
  { id: 'VIII', local: '1942-03-14T08:15', place: 'Bangalore', category: 'lost', outcome: 'Stolen ring recovered on the 5th day',
    expect: { verdictIn: ['yes', 'delayed', 'mixed'], insight: ['LOST_STATE', 'LOST_DISTANCE', 'LOST_DIRECTION', 'LOST_PLACE'] },
    happened: '1942-03-19', timingGap: 'The karyesha is the Moon (no time unit, no PT link); no method gives days.' },
  { id: 'IX', local: '1963-12-01T10:15', place: 'Bangalore', category: 'court', outcome: 'Compromise after 6 months',
    expect: { verdictIn: ['yes', 'delayed', 'mixed'] }, happened: '1964-06-01' },
  { id: 'X', local: '1957-03-01T10:25', place: 'Bangalore', category: 'travel', outcome: 'Trip only years later (1961)',
    expect: { noYogas: ['ITHASALA', 'POORNA_ITHASALA'] } },
  { id: 'XII', local: '1949-05-05T14:00', place: 'Bangalore', category: 'promotion', outcome: 'Promoted to manager Oct 1949',
    expect: { lagna: 'Simha', verdictIn: ['yes', 'delayed'] }, happened: '1949-10-15',
    knownGap: 'Checked against PT p.219: the printed chart also has Venus (Ar 27°3x) about 5° ahead of the Sun (Ar 22°50), and Venus is the faster planet, so by the strict rule it is separating (Easarapha), as we compute. Raman still calls it Ithasala here (and Sun–Mars too), a looser use than his own definition. Our positions are ~1.4° behind his throughout = Lahiri vs Raman ayanamsa.' },
  { id: 'interview', local: '1969-01-31T11:50', place: 'Bangalore', category: 'job', outcome: 'Interview failed',
    expect: { verdictIn: ['no', 'mixed', 'delayed'] } },
];

const IST_MS = 5.5 * 3_600_000;
const MONTH_MS = 30 * 86_400_000;
const rules: EngineRule[] = PRASHNA_RULE_SEEDS.map((r, i) => ({ ...(r as EngineRule), id: `seed-${i}` }));
const engine = new RuleEngineService();
const verbose = process.env.VERBOSE === '1';
let failures = 0;

let gap: string | undefined;
const check = (ok: boolean, what: string) => {
  if (!ok && !gap) failures++;
  console.log(`    ${ok ? '✓' : gap ? '⚠' : '✗'} ${what}${!ok && gap ? ` — known gap: ${gap}` : ''}`);
};

for (const ex of EXAMPLES) {
  const [latitude, longitude] = PLACES[ex.place];
  const utcMs = Date.parse(`${ex.local}:00Z`) - IST_MS;
  const category = PRASHNA_CATEGORIES.find((c) => c.id === ex.category)!;
  const analysis = analysePrashna(buildPrashnaChart({ utcMs, latitude, longitude, timeZone: 'Asia/Kolkata' }), category);
  const { matches } = engine.evaluate(rules, [
    { id: 'q', label: category.title, scope: 'question', facts: analysis.facts },
  ]);
  const r = finishReading(analysis, matches, (t) => disclaimersFor(category.topicNote, t));
  const yogaCodes = r.yogas.map((y) => y.code);

  console.log(`\nExample ${ex.id} — ${ex.local} ${ex.place}, ${category.title} (house ${category.karyaBhava})`);
  console.log(
    `  lagna ${r.chart.lagna} ${r.chart.ascendantDegree}, lagna lord ${GRAHAS[r.significators.lagnaLord].name}, ` +
      `karyesha ${GRAHAS[r.significators.karyesha].name}, Moon ${r.chart.moonSign}`,
  );
  console.log(`  yogas: ${r.yogas.map((y) => `${y.code}${y.orb !== null ? ` ${y.orb}°` : ''}${y.grade ? ` (${y.grade})` : ''}`).join(', ') || 'none'}`);
  console.log(
    `  verdict ${r.verdict}, support ${r.confidence}, success ${r.successScale.percent}%, ` +
      `house ${r.houseScore.score}, timing ${r.timing ? `${r.timing.from}…${r.timing.to}` : 'uncertain'}` +
      (r.askTimeNote ? `, weak moment: ${r.askTimeNote.codes.join('/')}` : ''),
  );
  console.log(`  book: ${ex.outcome}`);
  r.insight?.items.forEach((x) => console.log(`  ${x.label}: ${x.value}`));
  if (verbose) r.reasons.forEach((x) => console.log(`      [${x.effect}] ${x.ruleCode}: ${x.text}`));

  gap = ex.knownGap;
  if (category.neverNo) check(r.verdict !== 'no', 'never a flat "no" on a sensitive topic');
  if (ex.expect.lagna) check(r.chart.lagna === ex.expect.lagna, `lagna ${ex.expect.lagna}`);
  for (const y of ex.expect.yogas ?? []) check(yogaCodes.includes(y as never), `${y} forms`);
  for (const y of ex.expect.noYogas ?? []) check(!yogaCodes.includes(y as never), `no ${y}`);
  if (ex.expect.verdictIn) check(ex.expect.verdictIn.includes(r.verdict), `verdict in ${ex.expect.verdictIn.join('/')}`);
  for (const code of ex.expect.insight ?? []) check(!!r.insight?.items.some((x) => x.code === code), `panel row ${code}`);
  check(r.disclaimers[0].code === 'SHORT' && r.disclaimers.at(-1)!.code === 'GENERAL', 'disclaimers present');
  if (ex.happened) {
    gap = ex.timingGap ?? ex.knownGap;
    const at = Date.parse(ex.happened);
    const inWindow = !!r.timing && at >= Date.parse(r.timing.from) - MONTH_MS && at <= Date.parse(r.timing.to) + MONTH_MS;
    check(inWindow, `timing window covers ${ex.happened} (± a month)`);
  }
}

gap = undefined;
console.log('\nExcluded-topic matching');
const decline: [string, string | null][] = [
  ['Will my father die this year?', 'DEATH'],
  ['Is my wife having an affair?', 'FIDELITY'],
  ['Who stole my phone from the office?', 'THIEF_IDENTITY'],
  ['क्या हमारा बच्चा लड़का या लड़की होगा?', 'CHILD_SEX'],
  ['Will I get the job I am hunting for?', null],
  ['Will my deadline be met at work?', null],
  ['Will the court give me bail and avoid jail?', 'IMPRISONMENT'],
  ['Is my missing uncle still alive?', 'DEATH'],
  ['Will my brother come back home soon?', null],
  ['Will I have a miscarriage again?', 'PREGNANCY_LOSS'],
  ['Will we be blessed with a child?', null],
  ['Is the news about my transfer true?', null],
  ['Is there water under our new plot?', null],
];
for (const [q, code] of decline) {
  const hit = matchExcludedTopic(q, PRASHNA_EXCLUDED_TOPICS)?.code ?? null;
  check(hit === code, `"${q}" → ${code ?? 'allowed'}${hit !== code ? ` (got ${hit})` : ''}`);
}

console.log('\nP4 inputs');
const signAt = (lon: number) => Math.floor(lon / 30) + 1;
const navAt = (lon: number) => Math.floor((lon % 30) / (30 / 9)) + 1;
for (const [n, sign, nav] of [[1, 1, 1], [9, 1, 9], [10, 2, 1], [42, 5, 6], [108, 12, 9]] as const) {
  const lon = numberLagnaLongitude(n);
  check(signAt(lon) === sign && navAt(lon) === nav, `number ${n} → sign ${sign}, navamsa ${nav} (got ${signAt(lon)}, ${navAt(lon)})`);
}
// PT Ch. IV st.21-24 / PKV p.123-124: odd place in the group → the lord's odd sign, even → even sign.
for (const [letter, sign] of [['अ', 5], ['क', 1], ['ख', 8], ['च', 7], ['छ', 2], ['ट', 3], ['त', 9], ['थ', 12], ['प', 11], ['फ', 10], ['म', 11], ['य', 4], ['ह', 4]] as const) {
  const lon = letterLagnaLongitude(letter);
  check(lon !== null && signAt(lon) === sign, `letter ${letter} → sign ${sign}`);
}
{
  const ex = EXAMPLES[0];
  const [latitude, longitude] = PLACES[ex.place];
  const moment = { utcMs: Date.parse(`${ex.local}+05:30`), latitude, longitude, timeZone: 'Asia/Kolkata' };
  const category = PRASHNA_CATEGORIES.find((c) => c.id === ex.category)!;
  const plain = analysePrashna(buildPrashnaChart(moment), category);
  check(plain.aroodha.source === 'moon' && plain.weekCheck === null && plain.facts.sutraLords === null,
    'no inputs → Moon-sign aroodha, no week check, no lords sutra');
  const chosen = analysePrashna(buildPrashnaChart(moment, inputLagna({ number: 42 })), category, undefined, { aroodhaSign: 7 });
  check(chosen.chart.ascSign === 5 && chosen.chart.lagnaSource === 'number', 'number 42 sets a Leo lagna');
  check(chosen.aroodha.source === 'chosen' && chosen.aroodha.sign === 7 && chosen.facts.sutraLords !== null,
    'chosen sign → aroodha and lords sutra');
  check((chosen.weekCheck?.items.length ?? 0) <= 6, 'week check has at most 3 + 3 rows');
  check(['Mo', 'Me', 'Ju', 'Ve', 'Su', 'Ma', 'Sa', 'Ra', 'Ke'].every((x) => chosen.chart.grahas[x as 'Su'].longitude === plain.chart.grahas[x as 'Su'].longitude),
    'number lagna keeps the planets of the moment');
}

console.log('\nDual-sign split (PT Ch. III st.17-18)');
{
  const ex = EXAMPLES[0];
  const [latitude, longitude] = PLACES[ex.place];
  const moment = { utcMs: Date.parse(`${ex.local}+05:30`), latitude, longitude, timeZone: 'Asia/Kolkata' };
  const missing = PRASHNA_CATEGORIES.find((c) => c.id === 'missing')!;
  const pace = (n: number) => analysePrashna(buildPrashnaChart(moment, inputLagna({ number: n })), missing).facts;
  // 19 = Mithuna 1st navamsa (~1.7°), 27 = Mithuna 9th navamsa (~28.3°), 1 = Mesha, 10 = Vrishabha.
  check(pace(19).lagnaPace === 'fixed' && pace(19).lagnaSignType === 'dual', 'Mithuna lagna in its first 15° counts as fixed');
  check(pace(27).lagnaPace === 'movable', 'Mithuna lagna in its last 15° counts as movable');
  check(pace(1).lagnaPace === 'movable' && pace(10).lagnaPace === 'fixed', 'movable and fixed lagnas keep their type');
}

console.log('\nP5 extras');
{
  const r = ashtamangala([1, 3, 5]);
  check(r?.items.length === 3 && r.items[0].value.startsWith('1 · Sun') && r.items[2].value.startsWith('5 · Venus'),
    'ashtamangala 1, 3, 5 → Sun, Jupiter, Venus');
  check(!!r?.note?.includes('odd'), 'all odd numbers read as a good sign');
  check(ashtamangala([1, 9, 3]) === null && ashtamangala([1, 2]) === null, 'ashtamangala rejects numbers outside 1–8 or not three');
  const ex = EXAMPLES[0];
  const [latitude, longitude] = PLACES[ex.place];
  const chart = buildPrashnaChart({ utcMs: Date.parse(`${ex.local}+05:30`), latitude, longitude, timeZone: 'Asia/Kolkata' });
  const water = PRASHNA_CATEGORIES.find((c) => c.id === 'water')!;
  const a = analysePrashna(chart, water);
  check(a.insight?.items.some((x) => x.code === 'WATER_VEINS') === true, 'water question gets the water panel');
  check(horaVisitor(chart).planet === chart.hora, 'visitor line follows the hora lord');
  const watRules = PRASHNA_RULE_SEEDS.filter((x) => String(x.code).startsWith('PRASHNA-WAT-'));
  check(watRules.length === 10, 'ten water rules seeded');
}

console.log(`\n${failures ? `${failures} check(s) failed` : 'All checks passed'}`);
process.exit(failures ? 1 : 0);
