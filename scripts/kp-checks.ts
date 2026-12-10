/**
 * KP Phase 1 checks: sub lords and ayanamsa against worked values in "Astro Secrets & KP",
 * a cusp from a book chart, node agency on synthetic charts, and the house-group data.
 *   npm run test:kp      (VERBOSE=1 prints the book chart's node agency and four-fold chains)
 * Exits 1 on any failure.
 */
import { GrahaCode } from '../src/modules/astrology/constants';
import {
  kpChart,
  kpLords,
  kpNodeAgency,
  kpSignificators,
} from '../src/modules/astrology/engine/kp.engine';
import { krishnamurtiAyanamsa } from '../src/modules/astrology/engine/ephemeris.engine';
import { localToUtc } from '../src/modules/astrology/engine/time.utils';
import { KP_HOUSE_GROUPS } from '../src/modules/astrology/knowledge/kp-house-groups.data';
import { kpPromise, kpPromises } from '../src/modules/astrology/engine/kp-promise.engine';
import { kpTimeline } from '../src/modules/astrology/engine/kp-timeline.engine';
import { mahaSpans, vimshottari } from '../src/modules/astrology/engine/dasha.engine';
import { zoneDate } from '../src/modules/astrology/engine/time.utils';
import type { KpChart, KpHouseGroup } from '../src/modules/astrology/interfaces/kp.interface';
import {
  KP_RULING_NOTES,
  kpRulingPlanets,
  rulingPlanets,
} from '../src/modules/astrology/engine/kp-ruling.engine';
import { KP_RULING } from '../src/modules/astrology/constants';

let failed = 0;
const check = (name: string, ok: boolean, detail = '') => {
  if (!ok) failed++;
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? ` — ${detail}` : ''}`);
};
const dms = (d: number, m: number, s = 0) => d + m / 60 + s / 3600;
const sign = (n: number, deg: number) => (n - 1) * 30 + deg; // n = 1 Mesha … 12 Meena
const lordStr = (l: ReturnType<typeof kpLords>) => `${l.sign}-${l.star}-${l.sub}-${l.subSub}`;

// --- Sub lords (KP1 p.119–120; KP4 p.71–74) -------------------------------------------------
{
  const l = kpLords(sign(2, dms(24, 15)));
  check(
    'Vrishabha 24°15′ is Mars star, Rahu sub (KP1 p.119–120)',
    l.star === 'Ma' && l.sub === 'Ra',
    lordStr(l),
  );
  const mid = kpLords(sign(5, dms(26, 22)));
  check(
    'Simha 26°22′ is Venus star, Ketu sub, Jupiter sub-sub (KP4 p.71–74)',
    mid.sign === 'Su' && mid.star === 'Ve' && mid.sub === 'Ke' && mid.subSub === 'Ju',
    lordStr(mid),
  );
}

// --- Ayanamsa (KP1 p.175–178: 23°05′ for 1952; p.334–336: 23°07′ for 1954) -----------------
for (const [year, want] of [
  [1952, dms(23, 5)],
  [1954, dms(23, 7)],
] as const) {
  const got = krishnamurtiAyanamsa(Date.UTC(year, 6, 1));
  check(
    `KP ayanamsa ${year} ≈ ${want.toFixed(3)}° (±2′)`,
    Math.abs(got - want) < 2 / 60,
    got.toFixed(4),
  );
}

// --- Book lagnas (rectified times, KP1 p.175–178 and KP4 p.71–74) ----------------------------
// The books do not name the birth place; both authors work from Coimbatore, so the charts are
// cast there and only the sign and star (±1.5°) are compared, not the exact sub.
{
  let chart = kpChart({ profileId: 'x', name: 'x', utcMs: 0, latitude: 0, longitude: 0 });
  for (const [local, deg, label] of [
    ['1952-04-28T14:56:13', dms(20, 37, 47), 'KP1 p.175–178'],
    ['1932-09-07T06:32:52', dms(26, 22), 'KP4 p.71–74'],
  ] as const) {
    chart = kpChart({
      profileId: 'book',
      name: label,
      utcMs: localToUtc(local, 'Asia/Kolkata'),
      latitude: 11.0168,
      longitude: 76.9558,
    });
    const asc = chart.cusps[0];
    check(
      `Lagna ${local}: Simha ${deg.toFixed(2)}°, Venus star (${label}) ±1.5°`,
      Math.abs(asc.longitude - sign(5, deg)) < 1.5 && asc.lords.star === 'Ve',
      `${asc.sign} ${asc.degree} ${lordStr(asc.lords)}`,
    );
  }
  check(
    'Chart carries node agency for Rahu and Ketu',
    chart.nodeAgency.map((n) => n.node).join() === 'Ra,Ke',
  );
  check(
    'Every graha has a four-fold chain planet → star → sub → sub-sub',
    chart.fourFold.length === 9 &&
      chart.fourFold.every((f) => f.chain.map((c) => c.level).join() === 'planet,star,sub,subSub'),
  );
  if (process.env.VERBOSE) {
    for (const n of chart.nodeAgency)
      console.log(n.node, n.agents.map((a) => `${a.via}:${a.graha}[${a.houses}]`).join('  '));
    for (const f of chart.fourFold)
      console.log(f.graha, f.chain.map((c) => `${c.graha}[${c.houses}]`).join(' → '));
  }
}

// --- Node agency on a synthetic chart (equal 30° houses from 0° Mesha) ----------------------
{
  const cusps = Array.from({ length: 12 }, (_, i) => i * 30);
  const at = (code: GrahaCode, lon: number) => ({ code, longitude: lon });
  const grahas = [
    at('Su', sign(1, 15)), // Mesha
    at('Mo', sign(5, 5)), // Simha, with Rahu
    at('Ma', sign(11, 10)), // Kumbha, with Ketu; 4th/8th aspect not on Simha
    at('Me', sign(2, 5)),
    at('Ju', sign(1, 20)), // Mesha → 5th aspect on Simha
    at('Ve', sign(3, 5)),
    at('Sa', sign(9, 20)), // Dhanu (Venus star, not Ketu's) → 3rd aspect on Kumbha (Ketu)
    at('Ra', sign(5, 20)), // Simha
    at('Ke', sign(11, 20)), // Kumbha
  ];
  const [ra, ke] = kpNodeAgency(cusps, grahas);
  const via = (n: typeof ra, v: string) => n.agents.filter((a) => a.via === v).map((a) => a.graha);
  check('Rahu acts for the conjoined Moon', via(ra, 'conjunction').join() === 'Mo');
  check('Rahu acts for Jupiter aspecting it (5th)', via(ra, 'aspect').includes('Ju'));
  check(
    'Rahu acts for its sign lord last (Sun for Simha)',
    ra.agents.at(-1)?.graha === 'Su' && ra.agents.at(-1)?.via === 'sign-lord',
  );
  check('Ketu does not act for a conjoined graha (Mars)', via(ke, 'conjunction').length === 0);
  check('Ketu takes Saturn’s special 3rd aspect', via(ke, 'aspect').includes('Sa'));
  check(
    'Ketu ignores plain 7th aspects (Moon, Sun from Simha/…)',
    !via(ke, 'aspect').includes('Mo'),
  );
  check(
    'Each graha is listed once per node',
    [ra, ke].every((n) => new Set(n.agents.map((a) => a.graha)).size === n.agents.length),
  );
  const sig = kpSignificators(cusps, grahas);
  const raSig = sig.find((p) => p.graha === 'Ra')!;
  check('Rahu’s level D includes the Moon’s house (5) and owned house (4)', raSig.d.includes(4));
  check(
    'noneInStar marks grahas with no planet in their stars',
    sig.every((p) => p.noneInStar === !grahas.some((g) => kpLords(g.longitude).star === p.graha)),
  );
}

// --- House groups ---------------------------------------------------------------------------
{
  const want = ['marriage', 'job', 'children', 'property', 'foreign', 'wealth'];
  check(
    'First six matters present',
    want.every((m) => KP_HOUSE_GROUPS.some((g) => g.matter === m)),
  );
  check(
    'Each group: cusp, favourable houses, Hindi title/note and a page source',
    KP_HOUSE_GROUPS.every(
      (g) =>
        g.cusp >= 1 &&
        g.cusp <= 12 &&
        g.favourable.length > 0 &&
        g.titleHi &&
        g.noteHi &&
        g.source.pages,
    ),
  );
  check(
    'No house is both favourable and negating',
    KP_HOUSE_GROUPS.every((g) => !g.favourable.some((h) => g.negating.includes(h))),
  );
  check(
    'No longevity group',
    !KP_HOUSE_GROUPS.some((g) => /longevity|death/i.test(g.matter + g.title)),
  );
}

// --- Promise verdicts on a stub chart --------------------------------------------------------
{
  // Cusp 7's sub lord is Venus, in the star of Mercury; Venus's own sub lord is Saturn.
  const stub = (
    merc: { a: number[]; c: number[] },
    ven: { b: number[]; d: number[] },
    sat: number[],
  ) =>
    ({
      profileId: 'stub',
      name: 'stub',
      cusps: Array.from({ length: 12 }, (_, i) => ({
        house: i + 1,
        lords: { sign: 'Su', star: 'Su', sub: i === 6 ? 'Ve' : 'Su', subSub: 'Su' },
      })),
      planets: [{ code: 'Ve', lords: { sign: 'Ve', star: 'Me', sub: 'Sa', subSub: 'Ve' } }],
      planetSignificators: [
        { graha: 'Ve', a: merc.a, b: ven.b, c: merc.c, d: ven.d, noneInStar: false },
        { graha: 'Sa', a: sat, b: [], c: [], d: [], noneInStar: false },
      ],
    }) as unknown as KpChart;
  const marriage = KP_HOUSE_GROUPS.find((g) => g.matter === 'marriage') as KpHouseGroup;
  const v = (c: KpChart) => kpPromise(c, marriage).status;
  check(
    'Star lord on 2/11, no 6/10/12 → promised',
    v(stub({ a: [2], c: [11] }, { b: [4], d: [9] }, [1])) === 'promised',
  );
  check(
    'Star lord on 7 and 12, sub lord on 11 → mixed',
    v(stub({ a: [7], c: [12] }, { b: [4], d: [9] }, [11])) === 'mixed',
  );
  check(
    'Star lord on 7 and 12, sub lord not helping → not promised',
    v(stub({ a: [7], c: [12] }, { b: [4], d: [9] }, [6])) === 'not-promised',
  );
  check(
    'Only the CSL itself on 7 → mixed',
    v(stub({ a: [4], c: [9] }, { b: [7], d: [1] }, [3])) === 'mixed',
  );
  check(
    'Star lord only on 6, 12 → not promised',
    v(stub({ a: [6], c: [12] }, { b: [4], d: [9] }, [2])) === 'not-promised',
  );
  const love = kpPromise(stub({ a: [2], c: [5, 11] }, { b: [4], d: [9] }, [1]), marriage);
  check(
    '5th link adds the love-marriage hint',
    love.hints.length === 1 && /love/.test(love.hints[0].text),
  );
}

// --- Promises for the sample profile (Jaipur, 17-08-1994 06:40) -----------------------------
{
  const chart = kpChart({
    profileId: 'aarav',
    name: 'Aarav Sharma',
    utcMs: localToUtc('1994-08-17T06:40', 'Asia/Kolkata'),
    latitude: 26.9124,
    longitude: 75.7873,
  });
  const out = kpPromises(chart, KP_HOUSE_GROUPS);
  check('Six promises, one per house group', out.promises.length === KP_HOUSE_GROUPS.length);
  check(
    'Each promise is bilingual, has reasons and a page source',
    out.promises.every(
      (p) =>
        p.titleHi &&
        p.summaryHi &&
        p.reasons.length >= 4 &&
        p.reasons.every((r) => r.textHi) &&
        p.source.pages,
    ),
  );
  check(
    'CSL matches the cusp table',
    out.promises.every((p) => chart.cusps[p.cusp - 1].lords.sub === p.cuspSubLord),
  );
  check(
    'No hints on a matter that is not promised',
    out.promises.every((p) => p.status !== 'not-promised' || !p.hints.length),
  );
  check(
    'No death, longevity or fear wording',
    !out.promises.some((p) => /death|die|longevity|never|doom|curse/i.test(JSON.stringify(p))),
  );
  if (process.env.VERBOSE)
    for (const p of out.promises)
      console.log(
        `${p.matter}: ${p.status} — CSL ${p.cuspSubLord} star ${p.starLord} [${p.starHouses}] own [${p.ownHouses}] sub ${p.subLord} [${p.subLordHouses}] ${p.hints.map((h) => h.text).join(' ')}`,
      );
}

// --- Timeline (sample profile) ------------------------------------------------------------
{
  const birthMs = localToUtc('1994-08-17T06:40', 'Asia/Kolkata');
  const nowMs = Date.UTC(2026, 11, 8);
  const chart = kpChart({
    profileId: 'aarav',
    name: 'Aarav Sharma',
    utcMs: birthMs,
    latitude: 26.9124,
    longitude: 75.7873,
  });
  // mahaSpans must agree with the kundali's Vimshottari for the same Moon.
  const moon = 250.5;
  const md = vimshottari(moon, birthMs, nowMs, 'Asia/Kolkata');
  const spans = mahaSpans(moon, birthMs);
  check(
    'mahaSpans matches the Vimshottari mahadasha ends',
    md.every((m, i) => m.lord === spans[i].lord && m.end === zoneDate(spans[i].e, 'Asia/Kolkata')),
  );
  const sig = new Map(chart.planetSignificators.map((p) => [p.graha, p]));
  const houses = (g: GrahaCode) => {
    const p = sig.get(g)!;
    return [...p.a, ...p.b, ...p.c, ...p.d];
  };
  for (const group of KP_HOUSE_GROUPS) {
    const status = kpPromise(chart, group).status;
    const t = kpTimeline({ chart, group, status, birthMs, nowMs, timeZone: 'Asia/Kolkata' });
    const label = `${group.matter} (${status}, ${t.windows.length} windows)`;
    if (status === 'not-promised') {
      check(`${label}: no windows when not promised`, t.windows.length === 0);
      continue;
    }
    check(
      `${label}: every window's three lords signify a favourable house`,
      t.windows.every((w) =>
        [w.dasa, w.bhukti, w.antara].every((g) =>
          houses(g).some((h) => group.favourable.includes(h)),
        ),
      ),
    );
    check(
      `${label}: windows are in order, after today and the minimum age`,
      t.windows.every(
        (w, i) =>
          w.start >=
            zoneDate(Math.max(nowMs, birthMs + group.minAge * 365.25 * 86400000), 'Asia/Kolkata') &&
          (i === 0 || w.start >= t.windows[i - 1].start) &&
          w.start <= w.end,
      ),
    );
    check(
      `${label}: Sun date falls inside its window`,
      t.windows.every((w) => w.sunDate === null || (w.sunDate >= w.start && w.sunDate <= w.end)),
    );
    check(
      `${label}: bilingual text`,
      t.windows.every((w) => w.textHi.length > 0) && t.notes.every((n) => n.textHi),
    );
    if (process.env.VERBOSE)
      for (const w of t.windows)
        console.log(
          `  ${w.start}→${w.end} ${w.dasa}/${w.bhukti}/${w.antara} [${w.covers}] ${w.strength} sun ${w.sunDate} retro ${w.retrograde}`,
        );
  }
}

// --- Ruling Planets: order, node stand-ins, rejection (synthetic) ----------------------------
{
  const at = (lon: number, retrograde = false) => ({ longitude: lon, retrograde });
  // Lagna Mesha 15° (Bharani, Venus star); Moon Karka 5° (Pushya, Saturn star); Thursday.
  const pos = new Map<GrahaCode, { longitude: number; retrograde: boolean }>([
    ['Su', at(sign(9, 5))],
    ['Mo', at(sign(4, 5))],
    ['Ma', at(sign(10, 5))],
    ['Me', at(sign(9, 20))],
    ['Ju', at(sign(11, 10))],
    ['Ve', at(sign(7, 10))],
    ['Sa', at(sign(12, 10), true)],
    ['Ra', at(sign(2, 20))], // Vrishabha: Venus's sign
    ['Ke', at(sign(8, 20))], // Vrischika: Mars's sign
  ]);
  const lagna = sign(1, 15);
  const rs = rulingPlanets(lagna, sign(4, 5), 'Ju', pos);
  const order = rs.filter((r) => r.roles.length).map((r) => r.graha);
  check(
    'RP order: lagna star, lagna sign, Moon star, Moon sign, day (KP6 PDF71, 102)',
    ['Ve', 'Ma', 'Sa', 'Mo', 'Ju'].every((g, i) => order[i] === g),
    order.join(' '),
  );
  check(
    'Lagna sub lord is an RP',
    rs.some((r) => r.roles.includes('lagna-sub') && r.graha === kpLords(lagna).sub),
  );
  const idx = (g: GrahaCode) => rs.findIndex((r) => r.graha === g);
  check(
    'Rahu in Venus’s sign stands for Venus, just before it (KP2 p.128–129)',
    rs[idx('Ra')]?.node?.for === 'Ve' &&
      rs[idx('Ra')].node?.via === 'sign' &&
      idx('Ra') === idx('Ve') - 1,
  );
  check(
    'Ketu in Mars’s sign stands for Mars, just before it',
    rs[idx('Ke')]?.node?.for === 'Ma' && idx('Ke') === idx('Ma') - 1,
  );
  check(
    'Moon in retrograde Saturn’s star is rejected; Saturn itself is flagged retrograde (KP2 p.128–130)',
    rs[idx('Mo')].rejected && rs[idx('Sa')].retrograde && !rs[idx('Sa')].rejected,
  );
}

// --- Ruling Planets at a real moment (Jaipur) --------------------------------------------------
{
  const place = { id: '1269515', name: 'Jaipur' };
  const base = { latitude: 26.9124, longitude: 75.7873, timeZone: 'Asia/Kolkata', place };
  const r = kpRulingPlanets({ ...base, utcMs: localToUtc('2026-12-10T16:30', 'Asia/Kolkata') });
  const roles = r.rulers.flatMap((x) => x.roles);
  check(
    'Each RP role appears exactly once',
    ['lagna-star', 'lagna-sign', 'moon-star', 'moon-sign', 'day', 'lagna-sub'].every(
      (role) => roles.filter((x) => x === role).length === 1,
    ),
  );
  check(
    'Usable set leaves out rejected rulers',
    r.set.length === r.rulers.filter((x) => !x.rejected).length,
  );
  check('Weekday 2026-12-10 afternoon is Thursday', r.weekday === 'Thursday', r.weekday);
  const early = kpRulingPlanets({ ...base, utcMs: localToUtc('2026-12-10T05:00', 'Asia/Kolkata') });
  check(
    'Before sunrise the day still belongs to Wednesday',
    early.weekday === 'Wednesday',
    early.weekday,
  );
  check(
    'Days: weekday, Moon star and Moon sign lords are all RPs, in order, within the horizon',
    r.days.length > 0 &&
      r.days.length <= KP_RULING.maxDays &&
      r.days.every(
        (d, i) =>
          r.set.includes(d.dayLord) &&
          r.set.includes(d.moonStar) &&
          r.set.includes(d.moonSign) &&
          (i === 0 || d.date > r.days[i - 1].date) &&
          d.date >= '2026-12-10' &&
          d.date < '2027-01-09',
      ),
    r.days.map((d) => d.date).join(', '),
  );
  check(
    'Lagna times: sign, star and sub lords are all RPs; windows in order',
    r.lagnaWindows.length > 0 &&
      r.lagnaWindows.length <= KP_RULING.maxLagnaWindows &&
      r.lagnaWindows.every(
        (w, i) =>
          [w.sign, w.star, w.sub].every((g) => r.set.includes(g)) &&
          w.start < w.end &&
          (i === 0 || w.start >= r.lagnaWindows[i - 1].end),
      ),
  );
  check(
    'Ruling Planet notes are bilingual',
    KP_RULING_NOTES.every((n) => n.text && n.textHi),
  );
  if (process.env.VERBOSE) {
    console.log(
      '  rulers',
      r.rulers.map((x) => `${x.graha}[${x.roles.join(',')}]${x.rejected ? 'x' : ''}`).join(' '),
    );
    for (const w of r.lagnaWindows)
      console.log(`  ${w.start}→${w.end} ${w.sign}/${w.star}/${w.sub}`);
  }
}

console.log(failed ? `\n${failed} KP check(s) failed` : '\nAll KP checks passed');
process.exit(failed ? 1 : 0);
