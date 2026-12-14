/// <reference path="../src/types/svg-to-pdfkit.d.ts" />
/**
 * K1 checks for the kundali yogas and doshas: synthetic charts that must (or must not) form a
 * given yoga, Sade Sati dates against a known Saturn ingress, and the sample chart's output.
 *   npm run test:kundali        (VERBOSE=1 prints the sample chart's yogas and doshas)
 * Exits 1 on any failure.
 */
import {
  ChartCode,
  GRAHA_ORDER,
  JYOTISH_SETTINGS,
  NAKSHATRA_SPAN,
  SOURCE_BOOKS_HI,
  SOURCE_CHAPTERS_HI,
  YOGINI_TOTAL_YEARS,
  YOGINIS,
} from '../src/modules/astrology/constants';
import { position, withCombustion } from '../src/modules/astrology/engine/chart.utils';
import { findDoshas, saturnPeriods } from '../src/modules/astrology/engine/dosha.engine';
import { kundaliFacts } from '../src/modules/astrology/engine/kundali-facts.builder';
import { buildKundali } from '../src/modules/astrology/engine/kundali.builder';
import { localToUtc, zoneDate } from '../src/modules/astrology/engine/time.utils';
import { findYogas } from '../src/modules/astrology/engine/yoga.engine';
import { DOSHA_TEXTS } from '../src/modules/astrology/knowledge/kundali-doshas.data';
import { KUNDALI_YOGAS } from '../src/modules/astrology/knowledge/kundali-yogas.data';
import { HOUSE_THEMES } from '../src/modules/astrology/knowledge/dasha-meanings.data';
import {
  AREA_FACTORS,
  PREDICTION_AREAS,
  PREDICTION_NOTES,
} from '../src/modules/astrology/knowledge/kundali-areas.data';
import {
  HOUSE_MODIFIERS,
  HOUSE_NAMES,
  PLANET_IN_HOUSE,
} from '../src/modules/astrology/knowledge/kundali-houses.data';
import { lordInHouse } from '../src/modules/astrology/engine/house-reading.engine';
import { remedies } from '../src/modules/astrology/engine/remedy.engine';
import {
  GEMSTONE_RULE,
  GENERAL_PRACTICE,
  GRAHA_REMEDIES,
  MANTRA_HOW,
  REMEDY_DISCLAIMER,
  REMEDY_LINKS,
  REMEDY_SOURCES,
} from '../src/modules/astrology/knowledge/kundali-remedies.data';
import type { ShadbalaRow } from '../src/modules/astrology/interfaces/divisional.interface';
import type { Dosha } from '../src/modules/astrology/interfaces/kundali.interface';
import { join } from 'path';
import PDFDocument from 'pdfkit';
import { UserRole } from '../src/common/constants';
import { DEVANAGARI_FONT } from '../src/modules/astrology/constants';
import type { AstrologyBirthProfile } from '../src/modules/astrology/entities/astrology-birth-profile.entity';
import { buildKundaliReportPdf } from '../src/modules/astrology/report/kundali-report.pdf';
import { AstrologyKundaliService } from '../src/modules/astrology/services/astrology-kundali.service';
import { AstrologyProfilesService } from '../src/modules/astrology/services/astrology-profiles.service';
import type { PlacesService } from '../src/modules/astrology/services/places.service';

let failures = 0;
const check = (name: string, ok: boolean, detail = '') => {
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? ` — ${detail}` : ''}`);
  if (!ok) failures++;
};

/** Longitude at 15° (mid-sign) of a 1-based sign, plus an offset in degrees. */
const at = (sign: number, deg = 15) => (sign - 1) * 30 + deg;

/** A synthetic chart: sign (and optional degree) per graha; Ketu opposite Rahu. */
function chartOf(ascSign: number, signs: Partial<Record<ChartCode, number | [number, number]>>) {
  const lon = (c: ChartCode) => {
    const s = signs[c];
    return Array.isArray(s) ? at(s[0], s[1]) : at(s ?? 1);
  };
  const ra = lon('Ra');
  const planets = withCombustion([
    position('As', at(ascSign, 10), ascSign, false),
    ...GRAHA_ORDER.map((c) =>
      position(c, c === 'Ke' ? (ra + 180) % 360 : lon(c), ascSign, ['Ra', 'Ke'].includes(c)),
    ),
  ]);
  return kundaliFacts(planets, ascSign);
}

const codes = (f: ReturnType<typeof chartOf>) => findYogas(KUNDALI_YOGAS, f).map((y) => y.code);

// 1. Hamsa + Gaja Kesari: Karka lagna, Jupiter exalted in Karka (house 1), Moon in Tula (4th from Ju).
{
  const f = chartOf(4, { Su: 6, Mo: 7, Ma: 11, Me: [6, 2], Ju: 4, Ve: 8, Sa: 11, Ra: 2 });
  const c = codes(f);
  check('Hamsa: exalted Jupiter in the lagna', c.includes('YOGA-HAMSA'));
  check('Gaja Kesari: Jupiter 10th from the Moon', c.includes('YOGA-GAJAKESARI'));
  check('No Malavya: Venus in Vrishchika is not own/exalted', !c.includes('YOGA-MALAVYA'));
}

// 2. Sasa + Yogakaraka: Tula lagna, Saturn exalted in Tula; Saturn rules 4 and 5.
{
  const f = chartOf(7, { Su: 1, Mo: 3, Ma: 9, Me: 12, Ju: 5, Ve: 2, Sa: 7, Ra: 4 });
  const c = codes(f);
  check('Sasa: exalted Saturn in the lagna', c.includes('YOGA-SASA'));
  check('Yogakaraka: Saturn for Tula lagna', c.includes('YOGA-YOGAKARAKA'));
}

// 3. Kemadruma: Moon alone, nothing in the 2nd/12th from it or in kendras from lagna/Moon.
{
  // Mesha lagna, Moon in Mesha (house 1). Kendras from both: 1, 4, 7, 10 → signs 1, 4, 7, 10.
  // Put Ma..Sa in signs 3, 5, 6, 9 (houses 3, 5, 6, 9) — not 2nd (2) or 12th (12) from the Moon.
  const f = chartOf(1, { Su: 5, Mo: 1, Ma: 3, Me: 6, Ju: 9, Ve: 5, Sa: 3, Ra: 6 });
  const c = codes(f);
  check('Kemadruma: lone Moon', c.includes('YOGA-KEMADRUMA'));
  check(
    'No Sunapha/Anapha with a lone Moon',
    !c.includes('YOGA-SUNAPHA') && !c.includes('YOGA-ANAPHA'),
  );
}

// 4. Kemadruma cancelled by a graha in a kendra from the Moon.
{
  const f = chartOf(1, { Su: 5, Mo: 1, Ma: 4, Me: 6, Ju: 9, Ve: 5, Sa: 3, Ra: 6 });
  check('Kemadruma cancelled by Mars in a kendra', !codes(f).includes('YOGA-KEMADRUMA'));
}

// 5. Maha Parivartana: Mesha lagna, Mars (1st lord) in Dhanu (9th), Jupiter (9th lord) in Mesha.
{
  const f = chartOf(1, { Su: 4, Mo: 2, Ma: 9, Me: 3, Ju: 1, Ve: 2, Sa: 11, Ra: 6 });
  const ys = findYogas(KUNDALI_YOGAS, f);
  check(
    'Maha Parivartana: 1st and 9th lords exchange',
    ys.some((y) => y.code === 'YOGA-MAHA-PARIVARTANA'),
  );
  const raja = ys.find(
    (y) => y.code === 'YOGA-RAJA-KT' && y.why.includes('house 1') && y.why.includes('house 9'),
  );
  check('Raja yoga from the same exchange, with its reason', !!raja, raja?.why);
}

// 6. Viparita: Mesha lagna, Mercury (6th lord) in house 8 (Vrishchika).
{
  const f = chartOf(1, { Su: 4, Mo: 2, Ma: 1, Me: 8, Ju: 9, Ve: 2, Sa: 11, Ra: 6 });
  check('Harsha: 6th lord in the 8th', codes(f).includes('YOGA-HARSHA'));
}

// 7. Neecha Bhanga: Mesha lagna, Sun debilitated in Tula (7th); Venus (Tula's lord) in Mesha (kendra).
{
  const f = chartOf(1, { Su: 7, Mo: 3, Ma: 10, Me: 8, Ju: 9, Ve: 1, Sa: 11, Ra: 6 });
  const c = codes(f);
  check('Neecha Bhanga for the debilitated Sun', c.includes('YOGA-NEECHA-BHANGA'));
}

// 8. Manglik: Mars in the 7th → present; in own sign → reduced.
{
  const now = Date.UTC(2026, 11, 7);
  const birth = { utcMs: Date.UTC(1990, 0, 1), timeZone: 'Asia/Kolkata' };
  const present = findDoshas(
    chartOf(1, { Su: 4, Mo: 2, Ma: 7, Me: 3, Ju: 4, Ve: 2, Sa: 11, Ra: 6 }),
    birth,
    now,
  );
  const reduced = findDoshas(
    chartOf(2, { Su: 4, Mo: 2, Ma: 8, Me: 3, Ju: 3, Ve: 2, Sa: 11, Ra: 6 }),
    birth,
    now,
  );
  const m1 = present.find((d) => d.code === 'manglik')!;
  const m2 = reduced.find((d) => d.code === 'manglik')!;
  check('Manglik present: Mars in the 7th', m1.status === 'present', m1.note);
  check(
    'Manglik reduced: Mars in own Vrishchika in the 7th',
    m2.status === 'reduced' && m2.reductions.length > 0,
    m2.note,
  );
  check(
    'Every dosha has Hindi text and a source',
    present.every((d) => !!d.nameHi && !!d.noteHi && !!d.source.book),
  );
}

// 8b. Budhaditya: Sun and Mercury in one sign; weak when Mercury is combust.
{
  const base = { Mo: 2, Ma: 9, Ju: 11, Ve: 7, Sa: 12, Ra: 6 };
  const yoga = (me: number | [number, number]) =>
    findYogas(KUNDALI_YOGAS, chartOf(1, { ...base, Su: [5, 2], Me: me })).find(
      (y) => y.code === 'YOGA-BUDHADITYA',
    );
  const clear = yoga([5, 28]);
  check('Budhaditya: Sun and Mercury in Simha', !!clear?.strong, clear?.why);
  check('Budhaditya is weak with a combust Mercury', yoga([5, 6])?.strong === false);
  check('No Budhaditya with Mercury in the next sign', !yoga([6, 2]));
}

// 8c. Every yoga and dosha source has Hindi for its book and chapter.
{
  const sources = [...KUNDALI_YOGAS, ...Object.values(DOSHA_TEXTS)].map((x) => x.source);
  const missing = sources.filter(
    (x) => !SOURCE_BOOKS_HI[x.book] || (x.chapter && !SOURCE_CHAPTERS_HI[x.chapter]),
  );
  check(
    'Source lines have Hindi',
    !missing.length,
    missing.map((x) => `${x.book} ${x.chapter}`).join('; '),
  );
}

// 9. Sade Sati for a Meena Moon: Saturn first entered sidereal Kumbha on 2022-04-29 (then
//    went back to Makara and re-entered on 2023-01-17); the period starts at the first entry.
{
  const birth = localToUtc('1990-06-01T12:00:00', 'Asia/Kolkata');
  const now = Date.UTC(2026, 11, 7);
  const ps = saturnPeriods(12, birth, now, 'Asia/Kolkata');
  const cur = ps.find((p) => p.current);
  check('Meena Moon is in Sade Sati on 2026-12-07', cur?.kind === 'sade-sati', JSON.stringify(cur));
  check(
    'It started around 2022-04-29',
    !!cur && cur.start >= '2022-04-22' && cur.start <= '2022-05-06',
    cur?.start,
  );
  const full = ps.filter(
    (p) => p.kind === 'sade-sati' && p.start > '1991-01-01' && p.end < '2085-01-01',
  );
  const years = full.map((p) => (Date.parse(p.end) - Date.parse(p.start)) / 3.15576e10);
  check(
    'Full Sade Satis last 6.5–8.5 years',
    years.length > 0 && years.every((y) => y > 6.5 && y < 8.5),
    years.map((y) => y.toFixed(2)).join(', '),
  );
}

// 10. The sample chart (mock profile): yogas and doshas build and carry Hindi + sources.
{
  const t0 = Date.now();
  const k = buildKundali({
    profileId: 'bp_self',
    name: 'Aarav Sharma',
    utcMs: localToUtc('1994-08-17T06:40:00', 'Asia/Kolkata'),
    latitude: 26.91962,
    longitude: 75.78781,
    timeZone: 'Asia/Kolkata',
  });
  const ms = Date.now() - t0;
  check('Sample chart builds in under 1.5 s', ms < 1500, `${ms} ms`);
  check(
    'Every yoga has Hindi and a source',
    k.yogas.every(
      (y) => !!y.nameHi && !!y.whyHi && !/\{\w+\}/.test(y.why + y.whyHi) && !!y.source.book,
    ),
  );
  if (process.env.VERBOSE) {
    for (const y of k.yogas) console.log(`  yoga  ${y.name}${y.strong ? '' : ' (weak)'}: ${y.why}`);
    for (const d of k.doshas) console.log(`  dosha ${d.name}: ${d.status} — ${d.note}`);
  }
}

// ── K2: dasha depth ──
{
  const now = Date.UTC(2026, 11, 7);
  const birthMs = localToUtc('1994-08-17T06:40:00', 'Asia/Kolkata');
  const k = buildKundali(
    {
      profileId: 'bp_self',
      name: 'Aarav Sharma',
      utcMs: birthMs,
      latitude: 26.91962,
      longitude: 75.78781,
      timeZone: 'Asia/Kolkata',
    },
    now,
  );
  const moon = k.planets.find((p) => p.code === 'Mo')!;
  const yearMs = JYOTISH_SETTINGS.dashaYearDays * 86_400_000;
  const elapsed = (moon.longitude % NAKSHATRA_SPAN) / NAKSHATRA_SPAN;
  const days = (a: string, b: string) => Math.abs(Date.parse(a) - Date.parse(b)) / 86_400_000;

  // 11. Known chart: Moon in Mula (ruled by Ketu) → Ketu balance, then Venus, Sun, Moon (running).
  check('Aarav: Moon nakshatra is Mula', k.nakshatra === 'Mula', k.nakshatra);
  const ketuEnd = zoneDate(birthMs + (1 - elapsed) * 7 * yearMs, 'Asia/Kolkata');
  check('Vimshottari: first mahadasha is Ketu', k.dashas[0].lord === 'Ke');
  check(
    'Ketu balance ends at (1 − elapsed) × 7 years',
    days(k.dashas[0].end, ketuEnd) <= 1,
    `${k.dashas[0].end} vs ${ketuEnd}`,
  );
  check(
    'Sequence Ke → Ve → Su → Mo, Moon running on 2026-12-07',
    k.dashas
      .slice(0, 4)
      .map((d) => d.lord)
      .join(',') === 'Ke,Ve,Su,Mo' && k.dashas[3].current,
    k.dashas.map((d) => `${d.lord} ${d.start}`).join(' | '),
  );

  // 12. Levels nest and join up; pratyantars only in the running mahadasha.
  let nests = true;
  for (let i = 0; i < k.dashas.length; i++) {
    const d = k.dashas[i];
    if (i > 0 && d.start !== k.dashas[i - 1].end) nests = false;
    if (d.antardashas[0].start !== d.start || d.antardashas[d.antardashas.length - 1].end !== d.end)
      nests = false;
    d.antardashas.forEach((a, j) => {
      if (j > 0 && a.start !== d.antardashas[j - 1].end) nests = false;
      if (!d.current && a.pratyantars) nests = false;
      if (d.current) {
        const ps = a.pratyantars ?? [];
        if (
          ps.length !== 9 ||
          ps[0].start !== a.start ||
          ps[8].end !== a.end ||
          ps[0].lord !== a.lord
        )
          nests = false;
      }
    });
  }
  check('Maha / antar / pratyantar periods nest without gaps', nests);
  const maha = k.dashas.find((d) => d.current)!;
  const antar = maha.antardashas.find((a) => a.current);
  const prat = antar?.pratyantars?.find((p) => p.current);
  check(
    'Exactly one running maha, antar and pratyantar',
    k.dashas.filter((d) => d.current).length === 1 && !!antar && !!prat,
    `${maha.planet} › ${antar?.planet} › ${prat?.planet}`,
  );

  // 13. Yogini: Mula (19) → (19 + 3) mod 8 = 6 → Ulka; 36-year cycle.
  check(
    'Yogini years add up to 36',
    YOGINIS.reduce((n, y) => n + y.years, 0) === YOGINI_TOTAL_YEARS,
  );
  check(
    'Yogini at birth for Mula is Ulka (Saturn)',
    k.yogini[0].yogini === 'Ulka' && k.yogini[0].lord === 'Sa',
    k.yogini[0].yogini,
  );
  const order = k.yogini.map((y) => YOGINIS.findIndex((x) => x.name === y.yogini));
  check(
    'Yoginis follow in order',
    order.every((v, i) => i === 0 || v === (order[i - 1] + 1) % 8),
  );
  const cycle = days(k.yogini[1].start, k.yogini[9].start) / JYOTISH_SETTINGS.dashaYearDays;
  check('One full Yogini cycle lasts 36 years', Math.abs(cycle - 36) < 0.01, cycle.toFixed(3));
  const yBal = zoneDate(birthMs + (1 - elapsed) * 6 * yearMs, 'Asia/Kolkata');
  check(
    'Ulka balance ends at (1 − elapsed) × 6 years',
    days(k.yogini[0].end, yBal) <= 1,
    `${k.yogini[0].end} vs ${yBal}`,
  );
  const yNow = k.yogini.find((y) => y.current);
  const ya = yNow?.antardashas ?? [];
  const yNests =
    !!yNow &&
    ya.length === 8 &&
    ya[0].start === yNow.start &&
    ya[7].end === yNow.end &&
    ya.filter((a) => a.current).length === 1 &&
    k.yogini.filter((y) => !y.current).every((y) => !y.antardashas);
  check(
    'Running Yogini has 8 antardashas filling it; others none',
    yNests,
    `${yNow?.yogini} › ${ya.find((a) => a.current)?.yogini}`,
  );
  check('Exactly one running Yogini', k.yogini.filter((y) => y.current).length === 1);

  // 14. Meanings: a reading per lord, relation groups cover houses 1–12 once.
  const m = k.dashaMeanings;
  check(
    'Nine bilingual lord readings',
    m.lords.length === 9 && m.lords.every((l) => !!l.textHi && !/[{}]/.test(l.text + l.textHi)),
    m.lords.find((l) => l.lord === maha.lord)?.text,
  );
  const houses = m.relations.flatMap((r) => r.houses).sort((a, b) => a - b);
  check(
    'Relation groups cover houses 1–12 once',
    houses.join(',') === '1,2,3,4,5,6,7,8,9,10,11,12',
  );
  check('Meaning source is marked provisional', !!m.source.note && !!m.source.noteHi);
}

// ── K3: house readings (bhava phal) and the area readings as data ──
{
  const k = buildKundali(
    {
      profileId: 'bp_self',
      name: 'Aarav Sharma',
      utcMs: localToUtc('1994-08-17T06:40:00', 'Asia/Kolkata'),
      latitude: 26.91962,
      longitude: 75.78781,
      timeZone: 'Asia/Kolkata',
    },
    Date.UTC(2026, 11, 7),
  );
  const devanagari = /[\u0900-\u097F]/;
  const filled = (t: string) => !!t && !/\{\w+\}/.test(t);

  // 15. Coverage: every graha × house and every lord × house pair reads in both languages.
  const pih = GRAHA_ORDER.flatMap((c) => PLANET_IN_HOUSE[c]);
  check(
    'Planet in house: 9 × 12 readings, English + Hindi',
    GRAHA_ORDER.every((c) => PLANET_IN_HOUSE[c].length === 12) &&
      pih.length === 108 &&
      pih.every(([en, hi]) => en.length > 10 && devanagari.test(hi)),
    `${pih.length}`,
  );
  const fakeLord = chartOf(5, {}).g.Su;
  const lih = Array.from({ length: 12 }, (_, a) =>
    Array.from({ length: 12 }, (_, b) => lordInHouse(a + 1, b + 1, fakeLord)),
  ).flat();
  check(
    'Lord in house: 12 × 12 readings, English + Hindi, all distinct',
    lih.length === 144 &&
      lih.every((r) => filled(r.text) && filled(r.textHi) && devanagari.test(r.textHi)) &&
      new Set(lih.map((r) => r.text)).size === 144 &&
      new Set(lih.map((r) => r.textHi)).size === 144,
  );
  check(
    'House names, themes and modifiers are bilingual',
    Array.from({ length: 12 }, (_, i) => i + 1).every(
      (h) => devanagari.test(HOUSE_NAMES[h].hi) && devanagari.test(HOUSE_THEMES[h].hi),
    ) && HOUSE_MODIFIERS.every((m) => !!m.text && devanagari.test(m.textHi)),
  );
  const banned = /\b(death|die|dies|dying|longevity|short life|fatal|disease|illness|surgery)\b/i;
  const allText = [
    ...pih.map(([en]) => en),
    ...lih.map((r) => r.text),
    ...HOUSE_MODIFIERS.map((m) => m.text),
    ...PREDICTION_AREAS.flatMap((a) => [...Object.values(a.tone).map((t) => t.en), a.active.en]),
  ];
  const harsh = allText.filter((t) => banned.test(t));
  check('No death, longevity or illness wording', harsh.length === 0, harsh.join(' | '));

  // 16. Sources are present and marked provisional.
  const { planets: ps, lords: ls } = k.houseReadings.sources;
  check(
    'House reading sources carry a book, chapter and provisional note',
    [ps, ls].every((s) => !!s.book && !!s.chapter && !!s.note && !!s.noteHi),
  );

  // 17. Aarav (Simha lagna): expected rows.
  const H = (n: number) => k.houseReadings.houses[n - 1];
  check(
    '12 houses in order',
    k.houseReadings.houses.map((h) => h.house).join() === '1,2,3,4,5,6,7,8,9,10,11,12',
  );
  check(
    'House 1: Simha, lord Sun in house 1 (own house), Sun and Mercury in it',
    H(1).signName === 'Simha' &&
      H(1).lord === 'Su' &&
      H(1).lordHouse === 1 &&
      H(1).lordText.includes('own house') &&
      H(1)
        .occupants.map((o) => o.graha)
        .join() === 'Su,Me',
    `${H(1).signName} ${H(1).lord}→${H(1).lordHouse} [${H(1).occupants.map((o) => o.graha)}]`,
  );
  check(
    'House 1: Sun gets the own-sign modifier',
    H(1).occupants[0].notes.some((n) => n.text.includes('own sign')),
  );
  check(
    'House 10: Vrishabha, lord Venus in house 2 (debilitated note)',
    H(10).signName === 'Vrishabha' &&
      H(10).lord === 'Ve' &&
      H(10).lordHouse === 2 &&
      H(10).lordNotes.some((n) => /debilitated/.test(n.text)),
    `${H(10).signName} ${H(10).lord}→${H(10).lordHouse}: ${H(10)
      .lordNotes.map((n) => n.text)
      .join(' ')}`,
  );
  check(
    'House 7: Saturn in its own sign in the 7th, reading from the table',
    H(7).occupants.length === 1 &&
      H(7).occupants[0].graha === 'Sa' &&
      H(7).occupants[0].text === PLANET_IN_HOUSE.Sa[6][0],
  );
  check(
    'Own-house lord notes are not repeated (house 7: only under Saturn as occupant)',
    H(7).lordNotes.length === 0 && H(7).occupants[0].notes.length > 0,
  );
  check(
    'Every graha appears in exactly one house',
    k.houseReadings.houses.flatMap((h) => h.occupants).length === 9,
  );

  // 18. Area readings: still 5, now bilingual with a source; English factor text unchanged.
  check(
    'Area readings: 5, each with Hindi title, text, factors and a source',
    k.predictions.length === 5 &&
      k.predictions.every(
        (p) =>
          devanagari.test(p.titleHi) &&
          devanagari.test(p.textHi) &&
          p.factors.every((f) => filled(f.text) && filled(f.textHi)) &&
          !!p.citation.book &&
          !!p.citation.note,
      ),
  );
  const career = k.predictions.find((p) => p.area === 'career')!;
  check(
    'Career (Aarav): tone mixed, score 1, first factor unchanged',
    career.tone === 'mixed' &&
      career.score === 1 &&
      career.factors[0].text === '10th-house lord Venus is debilitated in Kanya.',
    `${career.tone} ${career.score} ${career.factors[0].text}`,
  );
  check(
    'Area factor templates and notes are bilingual',
    Object.values(AREA_FACTORS).every((t) => !!t.en && devanagari.test(t.hi)) &&
      k.predictionNotesHi.length === PREDICTION_NOTES.length,
  );
  if (process.env.VERBOSE) {
    for (const h of k.houseReadings.houses)
      console.log(
        `  house ${h.house}: ${h.lordText} | ${h.occupants.map((o) => o.name).join(', ')}`,
      );
  }
}

// ── K4: remedies (upaya) ──
{
  const devanagari = /[\u0900-\u097F]/;
  const bi = (t: { en: string; hi: string }) => !!t.en && devanagari.test(t.hi);

  // 18. Every graha has a full bilingual set with a source.
  const missing = GRAHA_ORDER.filter((c) => {
    const r = GRAHA_REMEDIES[c];
    return !(
      devanagari.test(r.mantra.deva) &&
      /^Om /.test(r.mantra.latin) &&
      r.mantra.count > 0 &&
      bi(r.daan) &&
      bi(r.fast) &&
      r.practices.length >= 2 &&
      r.practices.every(bi) &&
      bi(r.gemstone.name) &&
      bi(r.gemstone.how)
    );
  });
  check(
    'Every graha: mantra (Devanagari + latin + count), daan, fast, practices, gemstone in EN + HI',
    !missing.length,
    missing.join(),
  );
  check(
    'Remedy sources carry a book, chapter and provisional note',
    Object.values(REMEDY_SOURCES).every((x) => !!x.book && !!x.chapter && !!x.note && !!x.noteHi),
  );
  check(
    'Link reasons, extras, gemstone notes, disclaimer and general practice are bilingual',
    REMEDY_LINKS.every((l) => bi(l.because) && (l.practices ?? []).every(bi)) &&
      [
        GEMSTONE_RULE.caution,
        GEMSTONE_RULE.notDusthanaLord,
        GEMSTONE_RULE.notNode,
        GEMSTONE_RULE.notForDosha,
        GEMSTONE_RULE.notTrikonaLord,
        REMEDY_DISCLAIMER,
        MANTRA_HOW,
        ...GENERAL_PRACTICE,
      ].every(bi),
  );

  // 19. Each dosha links to remedies for the right graha(s).
  const blank = { shadbala: [] as ShadbalaRow[], dashas: [] };
  const dosha = (code: Dosha['code']) => [{ code, status: 'present' } as Dosha];
  const expect: Record<Dosha['code'], string[]> = {
    manglik: ['Ma'],
    'kaal-sarp': ['Ra', 'Ke'],
    'sade-sati': ['Sa'],
    'guru-chandal': ['Ju', 'Ra'],
    grahan: ['Su', 'Ra'],
  };
  // Sun with Rahu in Mesha (grahan); everything else spread out.
  const f = chartOf(1, { Su: 1, Mo: 4, Ma: 7, Me: 2, Ju: 9, Ve: 11, Sa: 10, Ra: 1 });
  for (const [code, want] of Object.entries(expect) as [Dosha['code'], string[]][]) {
    const got = remedies({ facts: f, doshas: dosha(code), ...blank })
      .items.filter((i) => i.reasons.some((r) => r.code === code))
      .map((i) => i.graha);
    check(
      `Dosha ${code} links to ${want.join(' + ')}`,
      want.every((w) => got.includes(w as never)),
      got.join(),
    );
  }
  const none = remedies({
    facts: f,
    doshas: [{ code: 'manglik', status: 'absent' } as Dosha],
    ...blank,
  });
  check(
    'An absent dosha links nothing; general practice shown instead',
    !none.items.length && none.general.length > 0,
  );

  // 20. Gemstones: never for a 6th/8th/12th lord or a node, across all 12 lagnas, even when weak.
  const weakAll = GRAHA_ORDER.filter((c) => c !== 'Ra' && c !== 'Ke').map(
    (c) => ({ graha: c, ratio: 0.5 }) as ShadbalaRow,
  );
  let gems = 0;
  const bad: string[] = [];
  for (let asc = 1; asc <= 12; asc++) {
    const fc = chartOf(asc, { Su: 3, Mo: 6, Ma: 8, Me: 4, Ju: 10, Ve: 2, Sa: 12, Ra: 5 });
    for (const i of remedies({ facts: fc, doshas: [], shadbala: weakAll, dashas: [] }).items) {
      if (!i.gemstone) continue;
      gems++;
      const lordOf = fc.g[i.graha].lordOf;
      if (
        ['Ra', 'Ke'].includes(i.graha) ||
        lordOf.some((h) => [6, 8, 12].includes(h)) ||
        !lordOf.some((h) => [1, 5, 9].includes(h))
      )
        bad.push(`lagna ${asc} ${i.graha} rules ${lordOf.join('/')}`);
      if (!i.gemstone.caution || !devanagari.test(i.gemstone.cautionHi))
        bad.push(`lagna ${asc} ${i.graha} no caution`);
    }
  }
  check(
    'No gemstone for a 6/8/12 lord or node; only 1/5/9 lords, always with the caution',
    !bad.length && gems > 0,
    `${gems} gems; ${bad.join(' | ')}`,
  );
  const doshaOnly = remedies({ facts: f, doshas: dosha('manglik'), ...blank }).items[0];
  check('A dosha alone never brings a gemstone', !doshaOnly.gemstone && !!doshaOnly.gemstoneNote);

  // 21. Product wording: no fear, no promises, no paid puja, no medical advice.
  const banned =
    /\b(death|die|fatal|danger|curse|disaster|guarantee[sd]?|surely|definitely|cures?|must|disease|illness|medicine|doctor|book (a|your) puja|pay)\b/i;
  const texts = [
    ...GRAHA_ORDER.flatMap((c) => {
      const r = GRAHA_REMEDIES[c];
      return [r.daan.en, r.fast.en, r.gemstone.how.en, ...r.practices.map((p) => p.en)];
    }),
    ...REMEDY_LINKS.flatMap((l) => [l.because.en, ...(l.practices ?? []).map((p) => p.en)]),
    ...[
      GEMSTONE_RULE.caution,
      GEMSTONE_RULE.notDusthanaLord,
      GEMSTONE_RULE.notNode,
      GEMSTONE_RULE.notForDosha,
      GEMSTONE_RULE.notTrikonaLord,
      MANTRA_HOW,
      ...GENERAL_PRACTICE,
    ].map((t) => t.en),
  ];
  const harsh = texts.filter((t) => banned.test(t));
  check(
    'No fear, guarantee, paid-puja or medical wording in remedies',
    !harsh.length,
    harsh.join(' | '),
  );
  check(
    'Disclaimer says optional, no guaranteed result, not medical advice, no paid puja',
    /optional/i.test(REMEDY_DISCLAIMER.en) &&
      /guarantee/i.test(REMEDY_DISCLAIMER.en) &&
      /medical/i.test(REMEDY_DISCLAIMER.en) &&
      /puja/i.test(REMEDY_DISCLAIMER.en),
  );

  // 22. Aarav (Simha lagna, 2026-12-07): the expected remedies.
  const k = buildKundali(
    {
      profileId: 'bp_self',
      name: 'Aarav Sharma',
      utcMs: localToUtc('1994-08-17T06:40:00', 'Asia/Kolkata'),
      latitude: 26.91962,
      longitude: 75.78781,
      timeZone: 'Asia/Kolkata',
    },
    Date.UTC(2026, 11, 7),
  );
  const R = (c: string) => k.remedies.items.find((i) => i.graha === c);
  const why = (c: string) =>
    R(c)
      ?.reasons.map((r) => r.code)
      .join() ?? '';
  check(
    'Aarav: Mars, Jupiter, Saturn, Rahu, Mercury, in that order',
    k.remedies.items.map((i) => i.graha).join() === 'Ma,Ju,Sa,Ra,Me',
    k.remedies.items.map((i) => `${i.graha}:${i.reasons.map((r) => r.code)}`).join(' '),
  );
  check(
    'Aarav: Mars for Manglik (mild)',
    why('Ma') === 'manglik' && /mild/.test(R('Ma')!.reasons[0].text),
  );
  check(
    'Aarav: Jupiter and Rahu for Guru Chandal',
    why('Ju') === 'guru-chandal' && why('Ra') === 'guru-chandal',
  );
  check('Aarav: Saturn for Sade Sati / Dhaiya', why('Sa') === 'sade-sati');
  check('Aarav: Mercury because combust', why('Me') === 'combust');
  check(
    'Aarav: no gemstones (Jupiter rules 8, Saturn rules 6, Rahu a node, Mars only for a dosha, Mercury not a 1/5/9 lord)',
    k.remedies.items.every((i) => !i.gemstone && !!i.gemstoneNote) &&
      /house 8\b/.test(R('Ju')!.gemstoneNote!.text) &&
      /house 6\b/.test(R('Sa')!.gemstoneNote!.text),
  );
  check(
    'Aarav: Manglik extra practice and the disclaimer are present',
    R('Ma')!.extras.length === 1 && !!k.remedies.disclaimer.textHi,
  );
  if (process.env.VERBOSE)
    for (const i of k.remedies.items)
      console.log(
        `  remedy ${i.name}: ${i.reasons.map((r) => r.text).join(' ')} | ${i.gemstone?.name ?? i.gemstoneNote?.text}`,
      );
}

// ── K5: Hindi PDF and profile edit / delete / self ──
async function k5() {
  const aarav = {
    profileId: 'bp_self',
    name: 'Aarav Sharma',
    utcMs: localToUtc('1994-08-17T06:40:00', 'Asia/Kolkata'),
    latitude: 26.91962,
    longitude: 75.78781,
    timeZone: 'Asia/Kolkata',
  };
  const k = buildKundali(aarav, Date.UTC(2026, 11, 7));
  const meta = {
    birthDateTime: '1994-08-17T06:40:00',
    place: 'Jaipur, Rajasthan',
    timezone: 'Asia/Kolkata',
    generatedAt: new Date(Date.UTC(2026, 11, 7)),
  };

  // 23. Hindi PDF: every string drawn is in a font that has its glyphs, and nothing is empty.
  const drawn: { font: string; text: string }[] = [];
  const proto = PDFDocument.prototype as unknown as {
    text: (...a: unknown[]) => unknown;
  };
  const original = proto.text;
  proto.text = function (this: { _font: { name: string } }, ...a: unknown[]) {
    if (typeof a[0] === 'string') drawn.push({ font: this._font.name, text: a[0] });
    return original.apply(this, a);
  };
  const render = async (lang: 'en' | 'hi') => {
    const start = drawn.length;
    const pdf = await buildKundaliReportPdf(k, { ...meta, lang });
    return { pdf, drawn: drawn.slice(start) };
  };
  const hi = await render('hi');
  const en = await render('en');
  proto.text = original;
  const hiPdf = hi.pdf;
  const enPdf = en.pdf;
  const dir = join(__dirname, '..', DEVANAGARI_FONT.dir);
  type Glyphs = { hasGlyphForCodePoint(cp: number): boolean };
  const probe = new PDFDocument();
  const glyphsOf = (file: string): Glyphs => {
    probe.font(join(dir, file));
    return (probe as unknown as { _font: { font: Glyphs } })._font.font;
  };
  const noto = { R: glyphsOf(DEVANAGARI_FONT.regular), B: glyphsOf(DEVANAGARI_FONT.bold) };
  // Helvetica's WinAnsi set: Latin-1 plus the cp1252 extras pdfkit maps.
  const winAnsi = (c: string) => {
    const cp = c.codePointAt(0)!;
    return (
      (cp >= 0x20 && cp <= 0x7e) ||
      (cp >= 0xa0 && cp <= 0xff) ||
      '€‚ƒ„…†‡ˆ‰Š‹ŒŽ‘’“”•–—˜™š›œžŸ'.includes(c)
    );
  };
  const missing: string[] = [];
  for (const d of hi.drawn) {
    const isNoto = /Noto/i.test(d.font);
    const f = /Bold/.test(d.font) ? noto.B : noto.R;
    for (const c of d.text) {
      const ok = isNoto ? f.hasGlyphForCodePoint(c.codePointAt(0)!) : winAnsi(c);
      if (!ok)
        missing.push(
          `${d.font}:${c}(${c.codePointAt(0)!.toString(16)}) in "${d.text.slice(0, 30)}"`,
        );
    }
  }
  const devaText = hi.drawn.filter((d) => /[ऀ-ॿ]/.test(d.text));
  check(
    'Hindi PDF builds (7 pages, larger than English for the embedded font)',
    hiPdf.length > enPdf.length && hiPdf.subarray(0, 5).toString() === '%PDF-',
    `${hiPdf.length} vs ${enPdf.length} bytes`,
  );
  check(
    'Hindi PDF: no glyph missing from the font that draws it',
    !missing.length,
    missing.slice(0, 5).join(' | '),
  );
  check(
    'Hindi PDF: Devanagari text drawn in Noto only, none empty',
    devaText.length > 150 && devaText.every((d) => /Noto/.test(d.font) && d.text.trim().length > 0),
    `${devaText.length} Devanagari strings`,
  );
  const hiAll = devaText.map((d) => d.text).join(' ');
  check(
    'Hindi PDF carries the Devanagari mantra, the running Yogini and the house and remedy headings',
    hiAll.includes(k.remedies.items[0].mantra.deva) &&
      hiAll.includes('योगिनी') &&
      hiAll.includes('भाव फल') &&
      hiAll.includes('उपाय'),
  );
  check(
    'English PDF draws only Helvetica, no Devanagari',
    en.drawn.length > 100 &&
      en.drawn.every((d) => /^Helvetica/.test(d.font) && !/[\u0900-\u097F]/.test(d.text)),
    `${en.drawn.length} strings`,
  );

  // 24. Profiles: edit, delete, self, ownership (in-memory repository, no database).
  const rows: AstrologyBirthProfile[] = [];
  let seq = 0;
  const match = (r: AstrologyBirthProfile, w: Partial<AstrologyBirthProfile>) =>
    Object.entries(w).every(([key, v]) => (r as unknown as Record<string, unknown>)[key] === v);
  const repo = {
    create: (x: Partial<AstrologyBirthProfile>) => ({ ...x }) as AstrologyBirthProfile,
    save: async (x: AstrologyBirthProfile) => {
      if (!x.id) {
        x.id = `00000000-0000-4000-8000-${String(++seq).padStart(12, '0')}`;
        x.createdAt = new Date(seq);
        rows.push(x);
      } else
        Object.assign(
          rows.find((r) => r.id === x.id)!,
          x,
        );
      return { ...x };
    },
    findOne: async ({ where }: { where: Partial<AstrologyBirthProfile> }) => {
      const r = rows.find((x) => match(x, where));
      return r ? { ...r } : null;
    },
    find: async ({ where }: { where: Partial<AstrologyBirthProfile> }) =>
      rows.filter((x) => match(x, where)),
    exist: async ({ where }: { where: Partial<AstrologyBirthProfile> }) =>
      rows.some((x) => match(x, where)),
    delete: async (w: Partial<AstrologyBirthProfile>) => {
      const i = rows.findIndex((x) => match(x, w));
      if (i >= 0) rows.splice(i, 1);
    },
    manager: {
      transaction: async (cb: (tx: unknown) => Promise<void>) =>
        cb({
          update: async (
            _e: unknown,
            w: Partial<AstrologyBirthProfile>,
            set: Partial<AstrologyBirthProfile>,
          ) => rows.filter((x) => match(x, w)).forEach((x) => Object.assign(x, set)),
        }),
    },
  };
  const places = {
    findById: async (id: string) =>
      ({
        '1269515': {
          name: 'Jaipur',
          region: 'Rajasthan',
          latitude: 26.91962,
          longitude: 75.78781,
          timezone: 'Asia/Kolkata',
        },
        '1275339': {
          name: 'Mumbai',
          region: 'Maharashtra',
          latitude: 19.07283,
          longitude: 72.88261,
          timezone: 'Asia/Kolkata',
        },
      })[id] ?? null,
  } as unknown as PlacesService;
  const svc = new AstrologyProfilesService(repo as never, places);
  const kundalis = new AstrologyKundaliService(svc);
  const owner = { id: 'u-owner', role: UserRole.USER };
  const other = { id: 'u-other', role: UserRole.USER };
  const expert = { id: 'u-expert', role: UserRole.EXPERT };
  const admin = { id: 'u-admin', role: UserRole.ADMIN };
  const notFound = async (f: () => Promise<unknown>) => {
    try {
      await f();
      return false;
    } catch (e) {
      return (e as { status?: number }).status === 404;
    }
  };

  const me = await svc.create(owner, {
    name: 'Aarav Sharma',
    relation: 'self',
    gender: 'male',
    birthDateTime: '1994-08-17T06:40',
    placeId: '1269515',
  });
  const kid = await svc.create(owner, {
    name: 'Child',
    relation: 'child',
    gender: 'female',
    birthDateTime: '2020-01-01T10:00',
    placeId: '1269515',
  });
  check('First "self" profile becomes the self chart; a child does not', me.isSelf && !kid.isSelf);

  const before = await kundalis.forProfile(owner, me.id);
  const edited = await svc.update(owner, me.id, {
    birthDateTime: '1994-08-17T18:40',
    placeId: '1275339',
  });
  const after = await kundalis.forProfile(owner, me.id);
  check(
    'Editing time and place changes the stored birth details and the kundali',
    edited.place === 'Mumbai, Maharashtra' &&
      edited.birthDateTime === '1994-08-17T18:40:00' &&
      before.lagnaSign !== after.lagnaSign,
    `${before.lagnaSign} → ${after.lagnaSign}`,
  );
  const renamed = await svc.update(owner, me.id, { name: '  Aarav S  ' });
  check(
    'Editing only the name keeps the birth details',
    renamed.name === 'Aarav S' && renamed.place === 'Mumbai, Maharashtra',
  );
  const status = (f: () => Promise<unknown>) =>
    f().then(
      () => 200,
      (e: { status?: number }) => e.status,
    );
  check(
    'A future birth time or an unknown place is refused (400)',
    (await status(() => svc.update(owner, me.id, { birthDateTime: '2999-01-01T00:00' }))) === 400 &&
      (await status(() => svc.update(owner, me.id, { placeId: 'x' }))) === 400,
  );

  check(
    'Another user cannot read, edit, delete or mark it (404)',
    (await notFound(() => svc.findAccessible(other, me.id))) &&
      (await notFound(() => svc.update(other, me.id, { name: 'X' }))) &&
      (await notFound(() => svc.remove(other, me.id))) &&
      (await notFound(() => svc.setSelf(other, me.id))),
  );
  check(
    'An expert can read but not edit or delete (404)',
    !(await notFound(() => svc.findAccessible(expert, me.id))) &&
      (await notFound(() => svc.update(expert, me.id, { name: 'X' }))) &&
      (await notFound(() => svc.remove(expert, me.id))),
  );
  check(
    'An admin can edit',
    (await svc.update(admin, kid.id, { name: 'Child A' })).name === 'Child A',
  );

  await svc.setSelf(owner, kid.id);
  const list = await svc.list(owner);
  check(
    'Marking another profile as self unmarks the old one (one per user)',
    list
      .filter((p) => p.isSelf)
      .map((p) => p.id)
      .join() === kid.id,
  );
  await svc.remove(owner, kid.id);
  check(
    'Deleting removes the profile; its kundali is then 404',
    (await svc.list(owner)).length === 1 &&
      (await notFound(() => kundalis.forProfile(owner, kid.id))) &&
      (await svc.findSelf(owner)) === null,
  );
}

k5()
  .catch((e) => {
    console.log('FAIL  K5 threw', e);
    failures++;
  })
  .finally(() => {
    console.log(failures ? `\n${failures} check(s) failed` : '\nAll kundali checks passed');
    process.exit(failures ? 1 : 0);
  });
