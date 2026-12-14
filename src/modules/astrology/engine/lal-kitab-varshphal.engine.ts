/**
 * Lal Kitab varshphal (P4): the yearly chart from the 120-year table, the year's ruling planet,
 * month of peak effect, deceit planet, mahadasha watch, travel and this year's remedies.
 * Pure: takes the birth chart and dates; nothing stored.
 */
import { GRAHA_ORDER, GrahaCode, LK_PLANET_NAMES } from '../constants';
import type {
  LkChart,
  LkNote,
  LkText,
  LkVarshphal,
  LkYearPlanet,
} from '../interfaces/lal-kitab.interface';
import {
  LK_AGE_RULERS,
  LK_AVOID_TITHIS,
  LK_CYCLE_YEARS,
  LK_DECEIT_EMPTY,
  LK_DECEIT_ORDER,
  LK_HOUSE_MONTH,
  LK_MAHADASHA_RULES,
  LK_MAHADASHA_YEARS,
  LK_TRAVEL,
  LK_TRAVEL_BAD,
  LK_VARSHPHAL_CORRECTED_ROWS,
  LK_VARSHPHAL_TABLE,
  LK_WEEKDAY_NAMES,
} from '../knowledge/lal-kitab-varshphal.data';
import { LkPlacement, occupants } from './lal-kitab-geometry.engine';
import { lalKitabRemedies } from './lal-kitab-remedies.engine';
import { lkAnalyse } from './lal-kitab.engine';

export const LK_MAX_AGE = 120;

const note = (code: string, en: string, hi: string, source: string): LkNote => ({
  code,
  en,
  hi,
  source,
});
const en = (g: GrahaCode) => LK_PLANET_NAMES[g].en;
const hi = (g: GrahaCode) => LK_PLANET_NAMES[g].hi;
const list = (gs: GrahaCode[], f: (g: GrahaCode) => string, join: string) => gs.map(f).join(join);

/* ---------- dates (UTC calendar maths on "YYYY-MM-DD") ---------- */

const parts = (local: string) => local.slice(0, 10).split('-').map(Number);
const iso = (d: Date) => d.toISOString().slice(0, 10);
function shift(local: string, years: number, months = 0): Date {
  const [y, m, d] = parts(local);
  return new Date(Date.UTC(y + years, m - 1 + months, d));
}

/** Year of life running on `today` (1 until the first birthday), clamped to 1–120. */
export function lkCurrentAge(birthDateTime: string, today: Date): number {
  const [y, m, d] = parts(birthDateTime);
  const t = today.getUTCFullYear() * 10000 + (today.getUTCMonth() + 1) * 100 + today.getUTCDate();
  const b = y * 10000 + m * 100 + d;
  const full = Math.floor((t - b) / 10000);
  return Math.min(LK_MAX_AGE, Math.max(1, full + 1));
}

/* ---------- year chart ---------- */

export const lkYearRow = (age: number) => LK_VARSHPHAL_TABLE[age - 1];

/** Birth placement → year placement for a year of life (AS p71–73). */
export function lkYearPlacement(birth: LkPlacement, age: number): LkPlacement {
  const row = lkYearRow(age);
  return Object.fromEntries(GRAHA_ORDER.map((g) => [g, row[birth[g] - 1]])) as LkPlacement;
}

export const placementOf = (c: LkChart): LkPlacement =>
  Object.fromEntries(c.planets.map((p) => [p.code, p.house])) as LkPlacement;

/* ---------- rules ---------- */

export function ageRuler(age: number) {
  const pos = ((age - 1) % LK_CYCLE_YEARS) + 1;
  const r = LK_AGE_RULERS.find((x) => pos >= x.from && pos <= x.to)!;
  const base = age - pos;
  return { planet: r.planet, from: base + r.from, to: base + r.to };
}

function rulerText(birth: LkChart, r: { planet: GrahaCode; from: number; to: number }): LkText {
  const tone = birth.planets.find((p) => p.code === r.planet)!.tone;
  const toneEn =
    tone === 'good'
      ? 'It is well placed in your birth chart, so these years tend to support you.'
      : tone === 'bad'
        ? 'It is troubled in your birth chart, so these years ask for care and its remedy.'
        : 'It is mixed in your birth chart: its good side shows when its houses are kept well.';
  const toneHi =
    tone === 'good'
      ? 'जन्म टेवे में यह अच्छा है, इसलिए ये साल साथ देते हैं।'
      : tone === 'bad'
        ? 'जन्म टेवे में यह मंदा है, इसलिए इन सालों में सावधानी और इसका उपाय रखें।'
        : 'जन्म टेवे में यह मिला-जुला है: इसके घर ठीक रखने से अच्छा पक्ष दिखता है।';
  return {
    en: `Years ${r.from}–${r.to} of life are ruled by ${en(r.planet)} in the 35-year cycle. ${toneEn}`,
    hi: `35 साल के चक्र में उम्र के ${r.from}–${r.to} साल ${hi(r.planet)} के हैं। ${toneHi}`,
  };
}

function peakMonth(yearP: LkPlacement, start: string, age: number) {
  const month = yearP.Su;
  const indian = LK_HOUSE_MONTH[month];
  const from = iso(shift(start, age - 1, month - 1));
  const to = iso(shift(start, age - 1, month));
  return {
    month,
    from,
    to,
    indian,
    text: {
      en: `The Sun sits in house ${month} of this year's chart, so the year's results show most strongly in month ${month} counted from the birthday.`,
      hi: `इस साल के टेवे में सूर्य खाना ${month} में है, इसलिए साल का असर जन्मदिन से गिने ${month}वें महीने में सबसे ज़्यादा दिखता है।`,
    },
  };
}

/** Column the Sun is written in for the deceit grid (AS p42). */
function sunColumn(birth: LkPlacement): number {
  const s = birth.Su;
  if (s === 6) return 9;
  if (s === 9) return 6;
  if (s === 7) return occupants(birth, 1).length ? 7 : 5;
  return s;
}

/** Planet(s) heading each column 1–12 of the deceit grid. */
export function deceitColumns(birth: LkPlacement): GrahaCode[][] {
  const start = sunColumn(birth);
  const cols: GrahaCode[][] = Array.from({ length: 12 }, () => []);
  LK_DECEIT_ORDER.forEach((item, i) => {
    const col = ((start - 1 + i) % 12) + 1;
    if (item === 'h8' || item === 'h9' || item === 'h12') {
      const occ = occupants(birth, Number(item.slice(1)));
      cols[col - 1] = occ.length ? occ : LK_DECEIT_EMPTY[item];
    } else cols[col - 1] = [item];
  });
  return cols;
}

function deceit(birth: LkPlacement, year: LkChart, yearP: LkPlacement, age: number) {
  const planets = deceitColumns(birth)[(age - 1) % 12];
  const notes: LkNote[] = [];
  const names = { en: list(planets, en, ' and '), hi: list(planets, hi, ' और ') };
  notes.push(
    note(
      'deceit-year',
      `${names.en} ${planets.length > 1 ? 'are' : 'is'} this year's deceit planet: results tied to ${planets.length > 1 ? 'them' : 'it'} may not turn out as they first look.`,
      `${names.hi} इस साल का धोखे का ग्रह है: इससे जुड़े फल जैसे पहले दिखें वैसे न निकलें।`,
      'AS p42',
    ),
  );
  if (planets.some((g) => yearP[g] === 1))
    notes.push(
      note(
        'deceit-h1',
        'It sits in house 1 of this year’s chart, so its deceit works in full — check twice before big steps.',
        'यह इस साल के टेवे के खाना 1 में है, इसलिए धोखा पूरा असर करता है — बड़े कदम से पहले दो बार जाँचें।',
        'AS p42',
      ),
    );
  const h10 = year.planets.filter((p) => p.house === 10);
  const tenBad = h10.some((p) => p.tone === 'bad');
  notes.push(
    tenBad
      ? note(
          'deceit-h10-bad',
          'House 10 of this year’s chart is troubled, so the deceit planet can double troubles — keep its remedy.',
          'इस साल के टेवे का खाना 10 मंदा है, इसलिए धोखे का ग्रह मुश्किलें दोगुनी कर सकता है — इसका उपाय रखें।',
          'AS p42',
        )
      : note(
          'deceit-h10-good',
          'House 10 of this year’s chart is not troubled, so the deceit planet tends to double the good instead.',
          'इस साल के टेवे का खाना 10 मंदा नहीं, इसलिए धोखे का ग्रह अच्छाई दोगुनी करता है।',
          'AS p42',
        ),
  );
  const back10 = occupants(birth, 10).filter((g) => yearP[g] === 10);
  if (back10.length)
    notes.push(
      note(
        'deceit-back10',
        `${list(back10, en, ' and ')} returns to house 10 this year, so it also acts as a deceit planet.`,
        `${list(back10, hi, ' और ')} इस साल फिर खाना 10 में है, इसलिए यह भी धोखे का ग्रह है।`,
        'AS p42',
      ),
    );
  return { planets: back10.length ? [...new Set([...planets, ...back10])] : planets, notes };
}

/** Year of life (1–12) in which a birth house first comes to house 1 of the year chart. */
const throneYear = (house: number) => {
  let year = 1;
  while (lkYearRow(year)[house - 1] !== 1) year++;
  return year;
};

/**
 * Lal Kitab mahadasha (AS p38–41): immunity checks, then the p40 table. Only one planet can run it
 * in a 35-year cycle (p38), so the first to reach house 1 is kept. `age` is the year being read.
 */
export function lkMahadasha(birth: LkChart, p: LkPlacement, age: number) {
  const reasons: LkNote[] = [];
  const why = (code: string, enText: string, hiText: string) =>
    reasons.push(note(code, enText, hiText, 'AS p39, p41'));
  if (p.Mo === 2) why('mo2', 'Moon is in house 2.', 'चंद्र खाना 2 में है।');
  if (p.Ra === 3) why('ra3', 'Rahu is in house 3.', 'राहु खाना 3 में है।');
  if (p.Me === 6 || p.Ra === 6)
    why('h6', 'Mercury or Rahu is in house 6.', 'बुध या राहु खाना 6 में है।');
  if (p.Ke === 12 || p.Ve === 12)
    why('h12', 'Ketu or Venus is in house 12.', 'केतु या शुक्र खाना 12 में है।');
  const moon = birth.planets.find((x) => x.code === 'Mo')!;
  if (moon.tone === 'good') why('mo-good', 'The Moon is well placed.', 'चंद्र अच्छा है।');
  const h4 = birth.planets.filter((x) => x.house === 4);
  if (h4.length && h4.every((x) => x.tone === 'good'))
    why('h4-good', 'The planets in house 4 are well placed.', 'खाना 4 के ग्रह अच्छे हैं।');

  const immune = reasons.length > 0;
  const fortune = birth.fortune.birth.planet;
  const runs = LK_MAHADASHA_RULES.filter(({ planet, house, equals }) => {
    const x = birth.planets.find((b) => b.code === planet)!;
    return (
      !immune &&
      p[planet] === house &&
      x.grahphal &&
      x.tone !== 'good' &&
      planet !== fortune &&
      GRAHA_ORDER.some((g) => equals[g]?.includes(p[g]))
    );
  })
    .map((r) => ({ ...r, from: throneYear(r.house) }))
    .sort((a, b) => a.from - b.from)
    .slice(0, 1);
  const watch = runs.map(({ planet, house, from, weak }) => {
    const years = LK_MAHADASHA_YEARS[planet];
    const to = from + years - 1;
    const ages = weak.map((n) => from + n - 1);
    const now = ages.includes(age);
    return {
      planet,
      years,
      from,
      to,
      ages,
      text: {
        en: `${en(planet)} (house ${house}) can run its ${years}-year period from year ${from} to year ${to} of life. Years to take more care: ${ages.join(', ')}.${now ? ' The year shown here is one of them.' : ''} A possibility only; keep its remedy.`,
        hi: `${hi(planet)} (खाना ${house}) की ${years} साल की दशा उम्र के ${from}वें से ${to}वें साल तक चल सकती है। ज़्यादा ध्यान के साल: ${ages.join(', ')}।${now ? ' यहाँ दिखाया गया साल इनमें से एक है।' : ''} केवल संभावना; इसका उपाय रखें।`,
      },
    };
  });
  return { immune, reasons, watch };
}

function travel(yearP: LkPlacement) {
  const k = yearP.Ke;
  const bad = LK_TRAVEL_BAD.find((b) => b.houses.includes(k));
  return {
    ketuHouse: k,
    text: LK_TRAVEL[k],
    avoid: bad
      ? {
          weekdays: bad.weekdays,
          days: {
            en: bad.weekdays.map((d) => LK_WEEKDAY_NAMES[d].en).join(', '),
            hi: bad.weekdays.map((d) => LK_WEEKDAY_NAMES[d].hi).join(', '),
          },
          direction: bad.direction,
        }
      : null,
    source: 'AS p418–419',
  };
}

const TITHI: LkNote = note(
  'tithi',
  `Avoid starting new work on lunar tithis ${LK_AVOID_TITHIS.join(', ')} (chaturthi, navami, chaturdashi): the book says work begun then does not bear fruit.`,
  `चंद्र तिथि ${LK_AVOID_TITHIS.join(', ')} (चतुर्थी, नवमी, चतुर्दशी) पर नया काम शुरू न करें: किताब के अनुसार तब शुरू किया काम फल नहीं देता।`,
  'AS p387',
);

const NOTES: LkNote[] = [
  note(
    'how',
    'Each year of life has its own chart: every planet moves from its birth house to a new house by the 120-year table. Year 1 runs from birth to the first birthday.',
    'उम्र के हर साल का अपना टेवा है: 120 साल की तालिका से हर ग्रह जन्म के खाने से नए खाने में जाता है। पहला साल जन्म से पहले जन्मदिन तक।',
    'AS p66–73',
  ),
  note(
    'travel-100',
    'A stay away of less than 100 days does not count as travel in Lal Kitab.',
    'लाल किताब में 100 दिन से कम बाहर रहना यात्रा नहीं गिना जाता।',
    'AS p418',
  ),
];

export interface LkVarshphalInput {
  birth: LkChart;
  /** Local birth date-time "YYYY-MM-DDTHH:mm". */
  birthDateTime: string;
  today: Date;
  /** Year of life to show; defaults to the one running today. */
  age?: number;
}

export function lalKitabVarshphal({
  birth,
  birthDateTime,
  today,
  age,
}: LkVarshphalInput): LkVarshphal {
  const currentAge = lkCurrentAge(birthDateTime, today);
  const a = age ?? currentAge;
  const birthP = placementOf(birth);
  const yearP = lkYearPlacement(birthP, a);
  const start = shift(birthDateTime, a - 1);
  const year = lkAnalyse(yearP, {
    profileId: birth.profileId,
    name: birth.name,
    weekday: start.getUTCDay(),
    timePlanet: birth.birthTime.planet,
  });
  const yearPlanets: LkYearPlanet[] = year.planets.map((x) => ({
    planet: x.code,
    birthHouse: birthP[x.code],
    house: x.house,
    tone: x.tone,
  }));
  const ruler = ageRuler(a);
  const rem = lalKitabRemedies(year);
  const notes = [...NOTES];
  if (LK_VARSHPHAL_CORRECTED_ROWS.includes(a))
    notes.push(
      note(
        'row-check',
        'This year’s row in the book has a likely print error; it was corrected by the table’s 12-year pattern.',
        'किताब में इस साल की पंक्ति में छपाई की गलती लगती है; 12 साल के क्रम से ठीक की गई है।',
        'AS p72',
      ),
    );
  return {
    profileId: birth.profileId,
    name: birth.name,
    age: a,
    currentAge,
    from: iso(start),
    to: iso(shift(birthDateTime, a)),
    houseMap: lkYearRow(a),
    planets: yearPlanets,
    houses: year.houses.map((h) => ({ house: h.house, planets: h.planets })),
    ruler: { ...ruler, text: rulerText(birth, ruler) },
    peakMonth: peakMonth(yearP, birthDateTime, a),
    fortune: year.fortune.birth,
    moonChart: year.moonChart,
    deceit: deceit(birthP, year, yearP, a),
    mahadasha: lkMahadasha(birth, birthP, a),
    travel: travel(yearP),
    tithi: TITHI,
    remedies: { active: rem.active, quick: rem.quick, notes: rem.notes },
    notes,
  };
}
