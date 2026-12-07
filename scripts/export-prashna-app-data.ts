/**
 * Writes the Prashna data the app's mocks use, computed by the real engine and the seed rules
 * (no database needed), as JSON into astroapp/src/data/prashna:
 *   categories.json, excluded-topics.json, answers.json (one sample reading per category),
 *   answers-variants.json (readings with a chosen sign or a number/letter lagna, P4; packed), inputs.json
 *   (number, letter and ritual options) dreams.json (good-dream meanings, P5)
 *   and ashtamangala.json (ritual-mode rows, so the mock shows the user's own cast).
 * Rerun after changing the engine, rules, categories, texts or the answer shape:
 *   npm run export:prashna-app
 */
import 'reflect-metadata';
import { mkdirSync, writeFileSync } from 'fs';
import { join, resolve } from 'path';
import { RuleEngineService } from '../src/shared/rule-engine/rule-engine.service';
import type { EngineRule } from '../src/shared/rule-engine/rule-engine.types';
import { buildPrashnaChart } from '../src/modules/prashna/engine/prashna-chart.engine';
import { analysePrashna, finishReading, lagnaSourceReason } from '../src/modules/prashna/engine/prashna-reading.builder';
import { ASHTAMANGALA_MAX, LAGNA_LETTERS, LETTER_LAGNA_GROUPS, NUMBER_LAGNA_MAX } from '../src/modules/prashna/constants';
import { aroodhaOf } from '../src/modules/prashna/engine/aroodha.engine';
import { letterLagnaLongitude, numberLagnaLongitude } from '../src/modules/prashna/engine/prashna-input.engine';
import { nextWeekRows, pastWeekRows, WEEK_PANEL } from '../src/modules/prashna/engine/week-check.engine';
import type { PrashnaAnswer, PrashnaCategory, PrashnaChart } from '../src/modules/prashna/interfaces/prashna.interface';
import { PRASHNA_CATEGORIES } from '../src/modules/prashna/knowledge/prashna-categories.data';
import { disclaimersFor } from '../src/modules/prashna/knowledge/prashna-disclaimers.data';
import {
  ASHTAMANGALA_TITLE,
  ashtamangalaNote,
  ashtamangalaRow,
} from '../src/modules/prashna/engine/ritual.engine';
import { DREAM_NOTE, DREAM_SOURCE, DREAM_SYMBOLS, DREAM_WATCHES } from '../src/modules/prashna/knowledge/prashna-dreams.data';
import { PRASHNA_EXCLUDED_TOPICS } from '../src/modules/prashna/knowledge/prashna-excluded-topics.data';
import { PRASHNA_RULE_SEEDS } from '../src/modules/prashna/seeds/prashna-rules.seed';

const OUT = resolve(__dirname, '../../astroapp/src/data/prashna');
/** The mock asks from Jaipur, like the rest of the app's sample data. */
const PLACE = { latitude: 26.9124, longitude: 75.7873, timeZone: 'Asia/Kolkata', name: 'Jaipur, Rajasthan' };
/** Sample moments start here and step by this many hours, so each category gets its own chart. */
const START_UTC = Date.parse('2026-12-04T04:30:00Z');
const STEP_HOURS = 7;

const rules: EngineRule[] = PRASHNA_RULE_SEEDS.map((r, i) => ({ ...(r as EngineRule), id: `seed-${i}` }));
const engine = new RuleEngineService();

function reading(category: PrashnaCategory, chart: PrashnaChart, aroodhaSign?: number) {
  const analysis = analysePrashna(chart, category, undefined, { aroodhaSign });
  const { matches } = engine.evaluate(rules, [
    { id: 'q', label: category.title, scope: 'question', facts: analysis.facts },
  ]);
  const { significators: _s, ...r } = finishReading(analysis, matches, (t) => disclaimersFor(category.topicNote, t));
  return r;
}

function sampleAnswer(category: PrashnaCategory, i: number): PrashnaAnswer {
  const utcMs = START_UTC + i * STEP_HOURS * 3_600_000;
  return {
    id: `prq_${category.id}`,
    categoryId: category.id,
    categoryTitle: category.title,
    categoryTitleHi: category.titleHi,
    question: category.examples[0],
    askedAt: new Date(utcMs).toISOString(),
    location: PLACE.name,
    locationSource: 'device',
    status: 'ready',
    ...reading(category, buildPrashnaChart({ utcMs, ...PLACE })),
  };
}

const answers: Record<string, PrashnaAnswer> = {};
PRASHNA_CATEGORIES.forEach((category, i) => {
  answers[category.id] = sampleAnswer(category, i);
});

/**
 * Readings with one optional input, for the mock (P4): per category, the lagna in each sign (from a
 * number or a letter; mid-sign, label "{input}" for the mock to fill in) and each chosen aroodha
 * sign. All are cast for one shared moment so charts repeat, and repeated pieces are stored once in
 * `table` and referenced as {"$": index}; the app unpacks them (utils/prashna.ts unpackShared).
 */
const VARIANT_UTC = START_UTC;
const SIGNS_1_12 = Array.from({ length: 12 }, (_, i) => i + 1);
const lagnaCharts = SIGNS_1_12.map((sign) =>
  buildPrashnaChart({ utcMs: VARIANT_UTC, ...PLACE }, { longitude: (sign - 1) * 30 + 15, source: 'letter', label: '{input}' }),
);
const timeChart = buildPrashnaChart({ utcMs: VARIANT_UTC, ...PLACE });
const table: unknown[] = [];
const tableIndex = new Map<string, number>();
const SHARE_MIN_CHARS = 40;
function share(x: unknown): unknown {
  if (x === null || typeof x !== 'object') return x;
  const inner = Array.isArray(x)
    ? x.map(share)
    : Object.fromEntries(Object.entries(x as Record<string, unknown>).map(([k, v]) => [k, share(v)]));
  const key = JSON.stringify(inner);
  if (key.length < SHARE_MIN_CHARS) return inner;
  let n = tableIndex.get(key);
  if (n === undefined) {
    n = table.length;
    table.push(inner);
    tableIndex.set(key, n);
  }
  return { $: n };
}
const variants = Object.fromEntries(
  PRASHNA_CATEGORIES.map((category) => [
    category.id,
    {
      lagna: lagnaCharts.map((chart) => share(reading(category, chart))),
      aroodha: SIGNS_1_12.map((sign) => share(reading(category, timeChart, sign))),
    },
  ]),
);
/** For a sign plus a number/letter lagna together: the week panel's two halves, so the mock can join them. */
const week = {
  panel: WEEK_PANEL,
  pastBySign: SIGNS_1_12.map((sign) => pastWeekRows(timeChart, aroodhaOf(timeChart, sign))),
  nextByLagna: lagnaCharts.map((chart) => nextWeekRows(chart)),
};
/** Which lagna sign each number (1–108) and each first letter gives. */
const lagnaSignOf = {
  numbers: Array.from({ length: NUMBER_LAGNA_MAX }, (_, i) => Math.floor(numberLagnaLongitude(i + 1) / 30) + 1),
  letters: Object.fromEntries(LAGNA_LETTERS.map((l) => [l, Math.floor(letterLagnaLongitude(l)! / 30) + 1])),
};
const lagnaReasons = {
  number: lagnaSourceReason({ lagnaSource: 'number', lagnaInput: '{input}' }),
  letter: lagnaSourceReason({ lagnaSource: 'letter', lagnaInput: '{input}' }),
};

mkdirSync(OUT, { recursive: true });
const write = (file: string, data: unknown) =>
  writeFileSync(join(OUT, file), `${JSON.stringify(data, null, 2)}\n`);
write('categories.json', PRASHNA_CATEGORIES);
write('excluded-topics.json', PRASHNA_EXCLUDED_TOPICS);
write('answers.json', answers);
writeFileSync(
  join(OUT, 'answers-variants.json'),
  `${JSON.stringify({ askedAt: new Date(VARIANT_UTC).toISOString(), lagnaSignOf, lagnaReasons, week, table, categories: variants })}\n`,
);
/** Ritual mode pieces (rows[heap][number - 1], notes by odd/even/mixed) so the mock builds the user's own panel. */
write('ashtamangala.json', {
  title: ASHTAMANGALA_TITLE,
  rows: [0, 1, 2].map((heap) => Array.from({ length: ASHTAMANGALA_MAX }, (_, i) => ashtamangalaRow(heap, i + 1))),
  notes: { odd: ashtamangalaNote('odd'), even: ashtamangalaNote('even'), mixed: ashtamangalaNote('mixed') },
});
write('dreams.json', { symbols: DREAM_SYMBOLS, watches: DREAM_WATCHES, note: DREAM_NOTE, source: DREAM_SOURCE });
write('inputs.json', {
  numberMax: NUMBER_LAGNA_MAX,
  ashtamangalaMax: ASHTAMANGALA_MAX,
  letterGroups: LETTER_LAGNA_GROUPS.map(({ label, letters }) => ({ label, letters })),
});
console.log(
  `Wrote ${PRASHNA_CATEGORIES.length} categories, ${PRASHNA_EXCLUDED_TOPICS.length} excluded topics and ` +
    `${Object.keys(answers).length} sample answers (+ ${table.length} shared pieces of input variants) to ${OUT}`,
);
