/**
 * Lal Kitab P3 remedy selector (plan §C). Pure: takes the P1 chart facts and the remedies
 * catalogue, returns what to do, in order, with reasons. No DB, no HTTP.
 *
 * - Only remediable (rashiphal) planets that are troubled or mixed get remedies; fixed results
 *   (grahphal) are shown, not "fixed" (AS p10, p43).
 * - Order: wake a sleeping planet → enemy in its house or pakka house → sinful planets → other
 *   troubled planets → Mercury last. At most 3 active, one done at a time for 40–43 days.
 * - Don'ts override do's: a step that gives away the exalted planet's things is dropped (AS p401).
 * - Catalogue lines with an `omit` reason (owner decision, §H0) are never returned.
 */
import { GrahaCode, LK_PLANET_NAMES, LK_PLANETS, LK_RIN_PITRI, LK_STRENGTH } from '../constants';
import type {
  LkChart,
  LkNote,
  LkPlanet,
  LkRemedies,
  LkRemedyPick,
  LkRinRemedy,
  LkText,
} from '../interfaces/lal-kitab.interface';
import { LK_PLANET_THINGS } from '../knowledge/lal-kitab-planet-house.data';
import { LK_REMEDIES, LkRemedyGroup, LkRemedyStep } from '../knowledge/lal-kitab-remedies.data';
import { isEnemy } from './lal-kitab-geometry.engine';

/** Remedies run 43 days by default (40–43, AS p43). */
export const LK_REMEDY_DAYS = 43;
/** At most this many active remedies (plan §C.7). */
export const LK_MAX_ACTIVE = 3;

const STEP_ORDER: LkRemedyPick['step'][] = ['wake', 'enemy', 'sinful', 'troubled', 'mercury'];

const note = (code: string, en: string, hi: string, source = ''): LkNote => ({
  code,
  en,
  hi,
  source,
});
const nameEn = (g: GrahaCode) => LK_PLANET_NAMES[g].en;
const nameHi = (g: GrahaCode) => LK_PLANET_NAMES[g].hi;
const listEn = (gs: GrahaCode[]) => gs.map(nameEn).join(', ');
const listHi = (gs: GrahaCode[]) => gs.map(nameHi).join(', ');

const BY_CODE = new Map(LK_REMEDIES.map((g) => [g.code, g]));
const group = (code: string): LkRemedyGroup | undefined => BY_CODE.get(code);

/** Words that mean giving a thing away, in each language. */
const GIVE_EN = /\b(donat\w*|(give|gives|given)(?! up\b)|gift\w*)\b/i;
/** "No gifts of…" is already a don't, not a giving step. */
const DONT_EN = /^(no|never|don't|don’t)\b/i;
/** Not the "दान" inside कन्यादान, which is a ceremony. */
const GIVE_HI = /(?<!कन्या)दान|दें|बाँट/;

/** A planet's things as search words (from LK_PLANET_THINGS), minus words too common to judge by. */
const thingWords = (g: GrahaCode, lang: 'en' | 'hi'): string[] =>
  LK_PLANET_THINGS[g].things[lang]
    .split(/,\s*/)
    .map((w) => w.replace(/\(.*\)/, '').trim())
    .filter(
      (w) =>
        w && !['water', 'पानी', 'black things', 'काली चीज़ें', 'green things', 'हरी चीज़ें'].includes(w),
    );

/** True when a step gives away a thing of one of the exalted planets. */
function givesAway(text: string, lang: 'en' | 'hi', exalted: GrahaCode[]): boolean {
  if (!(lang === 'en' ? GIVE_EN : GIVE_HI).test(text)) return false;
  if (lang === 'en' && DONT_EN.test(text)) return false;
  const lower = text.toLowerCase();
  return exalted.some((g) =>
    thingWords(g, lang).some((w) =>
      lang === 'en'
        ? new RegExp(`\\b${w.toLowerCase()}`).test(lower)
        : lower.includes(w) || (w.endsWith('ा') && lower.includes(`${w.slice(0, -1)}े`)),
    ),
  );
}

interface Filtered {
  steps: { en: string[]; hi: string[] };
  omitted: number;
  dropped: number;
}

/** Usable lines of a catalogue group: not omitted, in the right house, not breaking a don't. */
function usable(g: LkRemedyGroup, house: number | null, exalted: GrahaCode[]): Filtered {
  let omitted = 0;
  let dropped = 0;
  const pick = (steps: LkRemedyStep[], lang: 'en' | 'hi') =>
    steps
      .filter((s) => !s.houses || (house !== null && s.houses.includes(house)))
      .filter((s) => {
        if (s.omit) {
          if (lang === 'en') omitted++;
          return false;
        }
        if (givesAway(s.text, lang, exalted)) {
          if (lang === 'en') dropped++;
          return false;
        }
        return true;
      })
      .map((s) => s.text);
  return { steps: { en: pick(g.en, 'en'), hi: pick(g.hi, 'hi') }, omitted, dropped };
}

/** Remediable planets that need help: rashiphal, and troubled or mixed. */
const needsRemedy = (p: LkPlanet) => !p.grahphal && p.tone !== 'good';

function stepOf(c: LkChart, p: LkPlanet): LkRemedyPick['step'] {
  if (p.code === 'Me') return 'mercury';
  if (p.sleeping) return 'wake';
  if (p.enemyInPakka.length || p.with.some((w) => isEnemy(p.code, w))) return 'enemy';
  if (LK_PLANETS[p.code].sinful) return 'sinful';
  return 'troubled';
}

/** Why this planet gets a remedy, in plain words. */
function reasonOf(c: LkChart, p: LkPlanet, step: LkRemedyPick['step']): LkText {
  const g = p.code;
  const en = [
    `${nameEn(g)} in house ${p.house} is ${p.tone === 'bad' ? 'troubled' : 'mixed'}, and remedies can change it.`,
  ];
  const hi = [
    `खाना ${p.house} में ${nameHi(g)} ${p.tone === 'bad' ? 'मंदा' : 'मिला-जुला'} है, और उपाय से बदल सकता है।`,
  ];
  if (step === 'wake') {
    en.push(`It is asleep; it wakes by ${p.wakeEn}.`);
    hi.push(`यह सोया है; जागेगा: ${p.wakeHi}।`);
  }
  const enemiesWith = p.with.filter((w) => isEnemy(g, w));
  if (enemiesWith.length) {
    en.push(`Enemy ${listEn(enemiesWith)} shares its house.`);
    hi.push(`शत्रु ${listHi(enemiesWith)} इसी घर में है।`);
  }
  if (p.enemyInPakka.length) {
    en.push(`Enemy ${listEn(p.enemyInPakka)} sits in ${nameEn(g)}’s own fixed house.`);
    hi.push(`शत्रु ${listHi(p.enemyInPakka)} ${nameHi(g)} के पक्के घर में बैठा है।`);
  }
  const masnui = c.masnui.filter((m) => m.acts === g);
  if (masnui.length) {
    const parts = masnui.flatMap((m) => m.of);
    en.push(`It is also formed by ${listEn(parts)} together; their remedy helps too.`);
    hi.push(`यह ${listHi(parts)} के मेल से भी बनता है; उनका उपाय भी मदद करता है।`);
  }
  if (g === 'Ra' || g === 'Ke') {
    const other = g === 'Ra' ? 'Ke' : 'Ra';
    en.push(`${nameEn(other)}'s remedy also helps ${nameEn(g)}.`);
    hi.push(`${nameHi(other)} का उपाय भी ${nameHi(g)} को ठीक करता है।`);
  }
  if (step === 'mercury') {
    en.push('Mercury is remedied last.');
    hi.push('बुध का उपाय सबसे आख़िर में।');
  }
  return { en: en.join(' '), hi: hi.join(' ') };
}

interface Tally {
  omitted: number;
  dropped: number;
}

function cellPick(c: LkChart, p: LkPlanet, exalted: GrahaCode[], t: Tally): LkRemedyPick | null {
  const cell = group(`cell-${p.code}-${p.house}`);
  const general = group(`cell-${p.code}-general`);
  for (const g of [cell, general]) {
    if (!g || g.none) continue;
    const f = usable(g, p.house, exalted);
    t.omitted += f.omitted;
    t.dropped += f.dropped;
    if (!f.steps.en.length) continue;
    const step = stepOf(c, p);
    return {
      code: g.code,
      planets: [p.code],
      house: p.house,
      step,
      title: g.title,
      steps: f.steps,
      reason: reasonOf(c, p, step),
      days: LK_REMEDY_DAYS,
      source: g.source,
    };
  }
  return null;
}

const strength = (g: GrahaCode) => LK_STRENGTH.indexOf(g);

function ordered(c: LkChart, planets: LkPlanet[]): LkPlanet[] {
  return [...planets].sort(
    (a, b) =>
      STEP_ORDER.indexOf(stepOf(c, a)) - STEP_ORDER.indexOf(stepOf(c, b)) ||
      (a.tone === 'bad' ? 0 : 1) - (b.tone === 'bad' ? 0 : 1) ||
      strength(a.code) - strength(b.code),
  );
}

/** k-sized subsets of a small list. */
function subsets<T>(xs: T[], k: number): T[][] {
  if (k === 0) return [[]];
  if (xs.length < k) return [];
  const [h, ...rest] = xs;
  return [...subsets(rest, k - 1).map((s) => [h, ...s]), ...subsets(rest, k)];
}

/** Pair and group remedies for planets sharing a house where at least one needs help. */
function comboPicks(c: LkChart, exalted: GrahaCode[], t: Tally): LkRemedyPick[] {
  const out: LkRemedyPick[] = [];
  const needy = new Set(c.planets.filter(needsRemedy).map((p) => p.code));
  for (const h of c.houses) {
    if (h.planets.length < 2 || !h.planets.some((g) => needy.has(g))) continue;
    for (let k = Math.min(h.planets.length, 5); k >= 2; k--) {
      for (const set of subsets(h.planets, k)) {
        const key = [...set].sort().join('-');
        const prefix = k === 2 ? 'pair' : 'group';
        for (const code of [`${prefix}-${key}-${h.house}`, `${prefix}-${key}`]) {
          const g = group(code);
          if (!g || g.none || (g.house !== null && g.house !== h.house)) continue;
          const f = usable(g, h.house, exalted);
          t.omitted += f.omitted;
          t.dropped += f.dropped;
          if (!f.steps.en.length) continue;
          out.push({
            code: g.code,
            planets: g.planets,
            house: h.house,
            step: 'combo',
            title: g.title,
            steps: f.steps,
            reason: {
              en: `${listEn(set)} share house ${h.house}.`,
              hi: `${listHi(set)} एक साथ खाना ${h.house} में।`,
            },
            days: LK_REMEDY_DAYS,
            source: g.source,
          });
        }
      }
    }
  }
  return out;
}

/** Quick remedies (effect in hours, AS p44) plus the first remedy when a planet turns bad (AS p55). */
function quickPicks(
  c: LkChart,
  planets: LkPlanet[],
  exalted: GrahaCode[],
  t: Tally,
): LkRemedyPick[] {
  return planets.flatMap((p) => {
    const key = p.code === 'Ma' ? `Ma-${c.mars.kind === 'nek' ? 'good' : 'bad'}` : p.code;
    const sign = group(`sign-${key}`);
    const quick = group(`quick-${key}`);
    const parts = [sign, quick]
      .filter((g): g is LkRemedyGroup => !!g)
      .map((g) => usable(g, null, exalted));
    parts.forEach((f) => {
      t.omitted += f.omitted;
      t.dropped += f.dropped;
    });
    const en = parts.flatMap((f) => f.steps.en);
    const hi = parts.flatMap((f) => f.steps.hi);
    if (!en.length) return [];
    const signTitle = sign?.title ?? { en: nameEn(p.code), hi: nameHi(p.code) };
    return [
      {
        code: `quick-${key}`,
        planets: [p.code],
        house: p.house,
        step: 'quick' as const,
        title: { en: `${nameEn(p.code)} — quick help`, hi: `${nameHi(p.code)} — तुरंत मदद` },
        steps: { en, hi },
        reason: {
          en: sign
            ? `Use when you notice: ${signTitle.en.split('— Signs: ')[1] ?? ''}.`
            : 'Effect in hours.',
          hi: sign ? `जब दिखे: ${signTitle.hi.split('— निशानी: ')[1] ?? ''}।` : 'असर घंटों में।',
        },
        days: 1,
        source: [sign?.source, quick?.source].filter(Boolean).join('; '),
      },
    ];
  });
}

function rinRemedies(c: LkChart, exalted: GrahaCode[], t: Tally): LkRinRemedy[] {
  return c.rinPitri.flatMap((r) => {
    const g = group(`rin-${r.planet}`);
    if (!g) return [];
    const f = usable(g, null, exalted);
    t.omitted += f.omitted;
    t.dropped += f.dropped;
    const debt = LK_RIN_PITRI.find((d) => d.planet === r.planet);
    return [
      {
        planet: r.planet,
        house: r.house,
        by: r.by,
        debt: { en: debt?.en ?? r.en, hi: debt?.hi ?? r.hi },
        steps: f.steps,
        source: `${r.source}; ${g.source}`,
      },
    ];
  });
}

const at = (c: LkChart, g: GrahaCode) => c.planets.find((p) => p.code === g)!;
const inHouse = (c: LkChart, g: GrahaCode, ...hs: number[]) => hs.includes(at(c, g).house);
const houseOf = (c: LkChart, h: number) => c.houses[h - 1];

/** Charity bans and cautions for this chart (plan §D.12). Birth chart only (AS p401). */
function donts(c: LkChart): LkNote[] {
  const out: LkNote[] = [];
  for (const p of c.planets) {
    if (p.uchch)
      out.push(
        note(
          `dont-give-${p.code}`,
          `${nameEn(p.code)} is exalted: never donate its things (${LK_PLANET_THINGS[p.code].things.en}).`,
          `${nameHi(p.code)} उच्च है: इसकी चीज़ें (${LK_PLANET_THINGS[p.code].things.hi}) कभी दान न करें।`,
          'AS p401',
        ),
      );
    if (p.neech)
      out.push(
        note(
          `dont-take-${p.code}`,
          `${nameEn(p.code)} is debilitated: never accept its things as gifts (${LK_PLANET_THINGS[p.code].things.en}).`,
          `${nameHi(p.code)} नीच है: इसकी चीज़ें (${LK_PLANET_THINGS[p.code].things.hi}) दान में न लें।`,
          'AS p401',
        ),
      );
  }
  const rules: { when: boolean; code: string; en: string; hi: string; source: string }[] = [
    {
      when: inHouse(c, 'Mo', 6),
      code: 'dont-Mo6',
      en: 'Moon in 6: do not build public wells or water posts.',
      hi: 'चंद्र 6: सार्वजनिक कुआँ या प्याऊ न लगवाएँ।',
      source: 'LKE p48',
    },
    {
      when: inHouse(c, 'Sa', 8),
      code: 'dont-Sa8',
      en: 'Saturn in 8: do not build a dharamshala (rest house).',
      hi: 'शनि 8: धर्मशाला न बनवाएँ।',
      source: 'LKE p48',
    },
    {
      when: inHouse(c, 'Sa', 1) && inHouse(c, 'Ju', 5),
      code: 'dont-Sa1-Ju5',
      en: 'Saturn in 1 with Jupiter in 5: do not give copper coins as alms.',
      hi: 'शनि 1 और बृहस्पति 5: ताँबे के पैसे का दान न करें।',
      source: 'LKE p48',
    },
    {
      when: inHouse(c, 'Ju', 10) && inHouse(c, 'Mo', 4),
      code: 'dont-Ju10-Mo4',
      en: 'Jupiter in 10 with Moon in 4: do not build a temple.',
      hi: 'बृहस्पति 10 और चंद्र 4: मंदिर न बनवाएँ।',
      source: 'LKE p48',
    },
    {
      when: inHouse(c, 'Ve', 9),
      code: 'dont-Ve9',
      en: 'Venus in 9: do not fund pensions or scholarships.',
      hi: 'शुक्र 9: पेंशन या छात्रवृत्ति का दान न करें।',
      source: 'LKE p48',
    },
    {
      when: inHouse(c, 'Mo', 12),
      code: 'dont-Mo12',
      en: 'Moon in 12: do not give free food or open a free school.',
      hi: 'चंद्र 12: मुफ़्त भोजन या मुफ़्त स्कूल न चलाएँ।',
      source: 'LKE p48',
    },
    {
      when: inHouse(c, 'Ju', 7),
      code: 'dont-Ju7',
      en: 'Jupiter in 7: do not give new clothes to priests.',
      hi: 'बृहस्पति 7: पुरोहित को नए कपड़े न दें।',
      source: 'LKE p48',
    },
    {
      when: inHouse(c, 'Su', 7, 8),
      code: 'dont-Su78',
      en: 'Sun in 7 or 8: do not give alms at dawn or dusk.',
      hi: 'सूर्य 7 या 8: सुबह-शाम दान न करें।',
      source: 'LKE p48',
    },
    {
      when:
        houseOf(c, 2).planets.length === 0 &&
        houseOf(c, 8).planets.some((a) => houseOf(c, 12).planets.some((b) => isEnemy(a, b))),
      code: 'dont-temple',
      en: 'Enemy planets in 8 and 12 with house 2 empty: bow at temples from outside; do not go in.',
      hi: 'खाना 8 और 12 में शत्रु ग्रह, खाना 2 खाली: मंदिर के बाहर से प्रणाम करें, अंदर न जाएँ।',
      source: 'LKE p49; AS p51',
    },
    {
      when: inHouse(c, 'Ra', 4),
      code: 'dont-Ra4',
      en: 'Rahu in 4: avoid Rahu work at home — rebuilding only the roof, or storing coal.',
      hi: 'राहु 4: घर में राहु के काम न करें — सिर्फ़ छत बदलना या कोयला जमा करना।',
      source: 'AS p48',
    },
    {
      when: at(c, 'Ra').tone !== 'good',
      code: 'dont-sapphire',
      en: 'Rahu is troubled: never wear a blue sapphire.',
      hi: 'राहु मंदा है: नीलम कभी न पहनें।',
      source: 'AS p46, p349',
    },
  ];
  for (const r of rules) if (r.when) out.push(note(r.code, r.en, r.hi, r.source));
  out.push(
    note(
      'dont-tithi',
      'Do not start new work on tithis 4, 9 and 14.',
      'तिथि 4, 9 और 14 को नया काम शुरू न करें।',
      'AS p387',
    ),
    note(
      'dont-brother',
      "A younger brother should not adopt the elder brother's children or pay for his daughter's wedding.",
      'छोटा भाई बड़े भाई के बच्चे गोद न ले, न उसकी बेटी की शादी का खर्च उठाए।',
      'LKE p49',
    ),
  );
  return out;
}

/** Marriage-time remedies that apply to this chart (plan §D.6), worded for either partner's family. */
function marriage(c: LkChart): LkNote[] {
  const out: LkNote[] = [];
  const GIFT: Record<GrahaCode, LkText> = {
    Ju: { en: 'gold, or chana dal', hi: 'सोना या चने की दाल' },
    Su: { en: 'copper', hi: 'ताँबा' },
    Mo: { en: 'a real pearl, or silver', hi: 'असली मोती या चाँदी' },
    Ve: { en: 'a white pearl', hi: 'सफ़ेद मोती' },
    Ma: { en: 'a red stone without shine', hi: 'लाल (बिना चमक) पत्थर' },
    Me: { en: 'a diamond, or a shell', hi: 'हीरा या सीप' },
    Sa: { en: 'iron or steel, black salt, black surma', hi: 'लोहा/स्टील, काला नमक, काला सुरमा' },
    Ra: {
      en: 'a real pearl, or silver — never a blue sapphire',
      hi: 'असली मोती या चाँदी — नीलम कभी नहीं',
    },
    Ke: { en: 'a two-coloured stone', hi: 'दोरंगा पत्थर' },
  };
  const bad = c.planets.filter((p) => p.tone === 'bad');
  if (bad.length)
    out.push(
      note(
        'marriage-gift',
        `If this is a bride's chart, her parents give at the wedding: ${bad.map((p) => `${nameEn(p.code)} — ${GIFT[p.code].en}`).join('; ')}.`,
        `अगर यह वधू का टेवा है, तो माता-पिता विवाह पर दें: ${bad.map((p) => `${nameHi(p.code)} — ${GIFT[p.code].hi}`).join('; ')}।`,
        'AS p45–46',
      ),
    );
  if (inHouse(c, 'Ve', 6))
    out.push(
      note(
        'marriage-Ve6',
        "If this is a bride's chart — Venus in 6: her parents give her pure gold to wear now and then.",
        'अगर यह वधू का टेवा है — शुक्र 6: माता-पिता उसे कभी-कभी शुद्ध सोना पहनाएँ।',
        'AS p46',
      ),
    );
  const ve = at(c, 'Ve');
  const ke = at(c, 'Ke');
  const alone = (p: LkPlanet) => p.with.length === 0;
  const silver =
    ve.with.some((w) => isEnemy('Ve', w)) ||
    (inHouse(c, 'Ve', 4) && alone(ve)) ||
    (inHouse(c, 'Ra', 4) && alone(at(c, 'Ra'))) ||
    inHouse(c, 'Sa', 1, 5, 7) ||
    (inHouse(c, 'Ke', 8) && alone(ke)) ||
    (inHouse(c, 'Ke', 5) && ke.with.some((w) => isEnemy('Ke', w)));
  if (silver)
    out.push(
      note(
        'marriage-silver',
        "If this is a bride's chart, her parents give pure silver at the wedding.",
        'अगर यह वधू का टेवा है, तो माता-पिता विवाह पर शुद्ध चाँदी दें।',
        'AS p45',
      ),
    );
  if (c.rinPitri.some((r) => r.planet === 'Ke'))
    out.push(
      note(
        'marriage-Ke-rin',
        'Debt of the dog: feed 100 dogs before sunset on the wedding day.',
        'कुत्ते का ऋण: विवाह के दिन सूर्यास्त से पहले 100 कुत्तों को भोजन।',
        'AS p38, p45',
      ),
    );
  if (inHouse(c, 'Me', 12))
    out.push(
      note(
        'marriage-Me12',
        'Mercury in 12: float a seamless iron ring you have touched, and wear one like it.',
        'बुध 12: बिना जोड़ का लोहे का छल्ला छूकर बहाएँ, वैसा ही पहनें।',
        'AS p46',
      ),
    );
  const su = at(c, 'Su');
  if (su.house === ve.house && su.house === at(c, 'Me').house)
    out.push(
      note(
        'marriage-kanyadaan',
        'Sun, Venus and Mercury together: right after the kanyadaan, fill a copper pot with whole moong, close it and float it in a river by day.',
        'सूर्य, शुक्र, बुध साथ: कन्यादान संकल्प के तुरंत बाद ताँबे की गागर में साबुत मूँग भरकर, ढक्कन लगाकर दिन में नदी में बहाएँ।',
        'AS p329',
      ),
    );
  return out;
}

/** How to do any Lal Kitab remedy (AS p43–46, p10). */
export const LK_REMEDY_RULES: LkNote[] = [
  note(
    'rule-one',
    'Do one remedy at a time, for 40–43 days in a row, between sunrise and sunset. Pause, then start the next.',
    'एक बार में एक उपाय, लगातार 40–43 दिन, सूर्योदय से सूर्यास्त के बीच। फिर रुककर अगला शुरू करें।',
    'AS p43–44',
  ),
  note(
    'rule-break',
    'Do not break it. Missing a day near the end (day 39 or 40) means starting again. If you must stop, keep milk-washed rice with you.',
    'बीच में न तोड़ें। आख़िर के पास (39वाँ-40वाँ दिन) छूटे तो फिर से शुरू करें। रुकना पड़े तो दूध में धुले चावल पास रखें।',
    'AS p44',
  ),
  note(
    'rule-who',
    'You, or any blood relative on your behalf, can do it. Family debt remedies need the whole family, on one day, in equal shares.',
    'आप या आपकी ओर से कोई भी खून का रिश्तेदार कर सकता है। पितृ ऋण के उपाय पूरा परिवार, एक दिन, बराबर हिस्से से करे।',
    'AS p35, p44',
  ),
  note(
    'rule-fixed',
    'Fixed results (grahphal) are not changed by remedies; only remediable planets are listed here.',
    'पक्का फल (ग्रहफल) उपाय से नहीं बदलता; यहाँ सिर्फ़ उपाय से बदलने वाले ग्रह हैं।',
    'AS p10',
  ),
  note(
    'rule-care',
    'Remedies are traditional practice, not medical, legal or financial advice. Keep animals’ welfare first.',
    'उपाय पारंपरिक हैं — इलाज, क़ानूनी या आर्थिक सलाह नहीं। जानवरों की भलाई सबसे पहले।',
    '',
  ),
];

/** Exposed for checks. */
export const lkGivesAway = givesAway;

export function lalKitabRemedies(c: LkChart): LkRemedies {
  const exalted = c.planets.filter((p) => p.uchch).map((p) => p.code);
  const t: Tally = { omitted: 0, dropped: 0 };
  const needy = ordered(c, c.planets.filter(needsRemedy));
  const picks = needy.map((p) => cellPick(c, p, exalted, t)).filter((x): x is LkRemedyPick => !!x);
  const everyone = usable(group('everyone')!, null, exalted);

  const notes: LkNote[] = [];
  if (!needy.length)
    notes.push(
      note(
        'no-remedy',
        'No planet needs a remedy now: the troubled results in this chart are fixed (grahphal), or every planet is well placed.',
        'अभी किसी ग्रह को उपाय की ज़रूरत नहीं: इस टेवे के मंदे फल पक्के (ग्रहफल) हैं, या सब ग्रह अच्छे हैं।',
        'AS p10',
      ),
    );
  const quick = quickPicks(c, needy, exalted, t);
  const combos = comboPicks(c, exalted, t);
  const rin = rinRemedies(c, exalted, t);
  if (t.dropped)
    notes.push(
      note(
        'dropped',
        `${t.dropped} step${t.dropped > 1 ? 's were' : ' was'} left out: giving away an exalted planet's things harms it.`,
        `${t.dropped} कदम छोड़े गए: उच्च ग्रह की चीज़ें दान करने से वह कमज़ोर होता है।`,
        'AS p401',
      ),
    );
  return {
    profileId: c.profileId,
    name: c.name,
    rules: LK_REMEDY_RULES,
    active: picks.slice(0, LK_MAX_ACTIVE),
    more: picks.slice(LK_MAX_ACTIVE),
    combos,
    quick,
    donts: donts(c),
    rinPitri: rin,
    marriage: marriage(c),
    forEveryone: everyone.steps,
    omitted: t.omitted,
    notes,
  };
}
