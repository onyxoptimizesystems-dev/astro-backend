/**
 * Doshas of a birth chart (Manglik with its reducing factors, Kaal Sarp with its type, Sade Sati
 * with the lifetime Saturn periods, Guru Chandal, Grahan). Texts and rules live in
 * knowledge/kundali-doshas.data.ts. Pure — no Nest, DB or HTTP.
 */
import * as jsonLogic from 'json-logic-js';
import { MANGLIK_HOUSES, SATURN_PERIOD_SEARCH, SIGNS, SIGNS_HI } from '../constants';
import type { Dosha } from '../interfaces/kundali.interface';
import type { SaturnPeriod } from '../interfaces/yoga.interface';
import {
  DOSHA_TEXTS,
  KAAL_SARP_TYPES,
  MANGLIK_REDUCTIONS,
  SADE_SATI_PHASES,
  SATURN_PERIOD_HOUSES,
} from '../knowledge/kundali-doshas.data';
import { houseFrom, signOf } from './chart.utils';
import { grahaState } from './ephemeris.engine';
import type { KundaliFacts } from './kundali-facts.builder';
import { DAY_MS, zoneDate } from './time.utils';

type Kind = SaturnPeriod['kind'];

const dosha = (
  code: Dosha['code'],
  rest: Omit<Dosha, 'code' | 'name' | 'nameHi' | 'source'>,
): Dosha => ({ code, ...DOSHA_TEXTS[code], ...rest });

function manglik(f: KundaliFacts): Dosha {
  const fromLagna = f.g.Ma.house;
  const fromMoon = f.g.Ma.houseFromMoon;
  const formed = MANGLIK_HOUSES.includes(fromLagna);
  const moonOnly = !formed && MANGLIK_HOUSES.includes(fromMoon);
  const reductions =
    formed || moonOnly
      ? MANGLIK_REDUCTIONS.filter((r) => jsonLogic.truthy(jsonLogic.apply(r.condition, f))).map(
          ({ text, textHi }) => ({ text, textHi }),
        )
      : [];
  const status = formed
    ? reductions.length
      ? 'reduced'
      : 'present'
    : moonOnly
      ? 'mild'
      : 'absent';
  const verdict = {
    present: ['Manglik.', 'मांगलिक।'],
    reduced: ['Manglik, reduced by the factors below.', 'मांगलिक, नीचे दिए कारणों से दोष कम।'],
    mild: ['mild (from the Moon only).', 'हल्का (केवल चन्द्र से)।'],
    absent: ['not Manglik.', 'मांगलिक नहीं।'],
  }[status];
  return dosha('manglik', {
    present: formed,
    status,
    note: `Mars in house ${fromLagna} from the lagna and ${fromMoon} from the Moon — ${verdict[0]}`,
    noteHi: `मंगल लग्न से भाव ${fromLagna} और चन्द्र से भाव ${fromMoon} में — ${verdict[1]}`,
    reductions,
  });
}

function kaalSarp(f: KundaliFacts): Dosha {
  const type = KAAL_SARP_TYPES[f.rahuHouse - 1];
  return dosha('kaal-sarp', {
    present: f.kaalSarp,
    status: f.kaalSarp ? 'present' : 'absent',
    note: f.kaalSarp
      ? `All seven grahas sit on one side of the Rahu–Ketu axis; Rahu in house ${f.rahuHouse} makes it ${type.name} Kaal Sarp.`
      : 'Grahas fall on both sides of the Rahu–Ketu axis.',
    noteHi: f.kaalSarp
      ? `सातों ग्रह राहु–केतु अक्ष के एक ओर हैं; राहु भाव ${f.rahuHouse} में होने से ${type.nameHi} कालसर्प।`
      : 'ग्रह राहु–केतु अक्ष के दोनों ओर हैं।',
    reductions: [],
  });
}

/** Which Saturn period (if any) Saturn's sign makes for this Moon sign, e.g. "dhaiya:8". */
function periodKey(moonSign: number, ms: number): string | null {
  const h = houseFrom(moonSign, signOf(grahaState('Sa', ms).longitude));
  if ((SATURN_PERIOD_HOUSES['sade-sati'] as readonly number[]).includes(h)) return 'sade-sati';
  if ((SATURN_PERIOD_HOUSES.dhaiya as readonly number[]).includes(h)) return `dhaiya:${h}`;
  return null;
}

/** Narrows a change of period key between a and b down to about an hour. */
function boundary(moonSign: number, a: number, b: number): number {
  const keyA = periodKey(moonSign, a);
  while (b - a > DAY_MS / 24) {
    const mid = (a + b) / 2;
    if (periodKey(moonSign, mid) === keyA) a = mid;
    else b = mid;
  }
  return b;
}

/** Sade Sati and Dhaiya periods from birth over the searched lifetime. */
export function saturnPeriods(
  moonSign: number,
  birthMs: number,
  nowMs: number,
  timeZone: string,
): SaturnPeriod[] {
  const step = SATURN_PERIOD_SEARCH.stepDays * DAY_MS;
  const endMs = birthMs + SATURN_PERIOD_SEARCH.years * 365.25 * DAY_MS;
  const runs: { key: string; s: number; e: number }[] = [];
  let prevT = birthMs;
  let prevKey = periodKey(moonSign, birthMs);
  let runStart = birthMs;
  for (let t = birthMs + step; t <= endMs + step; t += step) {
    const key = t > endMs ? null : periodKey(moonSign, t);
    if (key === prevKey) {
      prevT = t;
      continue;
    }
    const at = t > endMs ? endMs : boundary(moonSign, prevT, t);
    if (prevKey) runs.push({ key: prevKey, s: runStart, e: at });
    runStart = at;
    prevKey = key;
    prevT = t;
  }

  // Saturn's retrograde loops step back out of a sign for a few months: join those pieces.
  const gap = SATURN_PERIOD_SEARCH.mergeGapDays * DAY_MS;
  const merged: typeof runs = [];
  for (const r of runs) {
    const same = [...merged].reverse().find((m) => m.key === r.key);
    if (same && r.s - same.e < gap) same.e = r.e;
    else merged.push({ ...r });
  }

  return merged.map((r) => {
    const kind: Kind = r.key === 'sade-sati' ? 'sade-sati' : 'dhaiya';
    return {
      kind,
      houses: kind === 'sade-sati' ? [12, 1, 2] : [Number(r.key.split(':')[1])],
      start: zoneDate(r.s, timeZone),
      end: zoneDate(r.e, timeZone),
      current: nowMs >= r.s && nowMs < r.e,
    };
  });
}

function sadeSati(f: KundaliFacts, periods: SaturnPeriod[], nowMs: number): Dosha {
  const saturnNow = signOf(grahaState('Sa', nowMs).longitude);
  const h = houseFrom(f.moonSign, saturnNow);
  const phase = SADE_SATI_PHASES[h];
  const current = periods.find((p) => p.current);
  const status = current?.kind === 'sade-sati' ? 'present' : current ? 'mild' : 'absent';
  const where = `Saturn now transits ${SIGNS[saturnNow - 1]}, house ${h} from the Moon`;
  const whereHi = `शनि अभी ${SIGNS_HI[saturnNow - 1]} में, चन्द्र से भाव ${h} में`;
  return dosha('sade-sati', {
    present: status === 'present',
    status,
    note: phase && current ? `${where} — ${phase.en}.` : `${where} — not in Sade Sati or Dhaiya.`,
    noteHi: phase && current ? `${whereHi} — ${phase.hi}।` : `${whereHi} — साढ़ेसाती या ढैया नहीं।`,
    reductions: [],
    periods,
  });
}

function guruChandal(f: KundaliFacts): Dosha {
  const on = f.g.Ju.sign === f.g.Ra.sign;
  return dosha('guru-chandal', {
    present: on,
    status: on ? 'present' : 'absent',
    note: on
      ? `Jupiter and Rahu together in ${f.g.Ju.signName} (house ${f.g.Ju.house}).`
      : 'Jupiter is not with Rahu.',
    noteHi: on
      ? `गुरु और राहु ${f.g.Ju.signNameHi} (भाव ${f.g.Ju.house}) में एक साथ।`
      : 'गुरु राहु के साथ नहीं है।',
    reductions: [],
  });
}

function grahan(f: KundaliFacts): Dosha {
  const pairs = (['Su', 'Mo'] as const).flatMap((l) =>
    (['Ra', 'Ke'] as const).filter((n) => f.g[l].sign === f.g[n].sign).map((n) => [l, n] as const),
  );
  const on = pairs.length > 0;
  return dosha('grahan', {
    present: on,
    status: on ? 'present' : 'absent',
    note: on
      ? pairs
          .map(([l, n]) => `${f.g[l].graha} with ${f.g[n].graha} in house ${f.g[l].house}`)
          .join('; ') + '.'
      : 'Neither the Sun nor the Moon is with Rahu or Ketu.',
    noteHi: on
      ? pairs
          .map(([l, n]) => `${f.g[l].grahaHi} ${f.g[n].grahaHi} के साथ भाव ${f.g[l].house} में`)
          .join('; ') + '।'
      : 'सूर्य या चन्द्र राहु/केतु के साथ नहीं हैं।',
    reductions: [],
  });
}

export function findDoshas(
  f: KundaliFacts,
  birth: { utcMs: number; timeZone: string },
  nowMs: number,
): Dosha[] {
  const periods = saturnPeriods(f.moonSign, birth.utcMs, nowMs, birth.timeZone);
  return [manglik(f), kaalSarp(f), sadeSati(f, periods, nowMs), guruChandal(f), grahan(f)];
}
