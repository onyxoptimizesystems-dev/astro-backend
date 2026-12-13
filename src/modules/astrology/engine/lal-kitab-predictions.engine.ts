/**
 * Lal Kitab P2 prediction composer (plan §A2 "How a prediction is put together"). Pure: takes the
 * P1 chart facts and the knowledge data, returns the reading cards. No DB, no HTTP.
 *
 * Steps per planet: pick the good or troubled house text from its state → add modifiers (sleep,
 * aspects, masnui, sathi, earlier/later enemies, fortune) → timing (planet age) → who and what it
 * touches. Wording stays soft: "needs care", never death or verdicts.
 */
import {
  GrahaCode,
  LK_HOUSE_INFO,
  LK_PLANET_NAMES,
  LK_PLANET_RELATIVE,
  LK_PLANETS,
} from '../constants';
import type {
  LkChart,
  LkGrahPhal,
  LkKhanaPhal,
  LkNote,
  LkPlanet,
  LkPredictions,
  LkText,
} from '../interfaces/lal-kitab.interface';
import { LK_PLANET_HOUSE, LK_PLANET_THINGS } from '../knowledge/lal-kitab-planet-house.data';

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

/** The house text that applies, and for a mixed planet the other one. */
function variant(p: LkPlanet): { text: LkText; alt: LkText | null } {
  const cell = LK_PLANET_HOUSE[p.code][p.house - 1];
  if (p.tone === 'good') return { text: cell.good, alt: null };
  if (p.tone === 'bad') return { text: cell.bad, alt: null };
  return { text: cell.good, alt: cell.bad };
}

/** Everything in the chart that adjusts this planet's house reading. */
function modifiers(c: LkChart, p: LkPlanet): LkNote[] {
  const g = p.code;
  const out: LkNote[] = [];
  out.push(
    p.grahphal
      ? note(
          'fixed',
          'This result is fixed (grahphal): remedies do not change it, they only ease how it is felt.',
          'यह फल पक्का है (ग्रहफल): उपाय इसे बदलते नहीं, सिर्फ़ असर हल्का करते हैं।',
          'AS p10',
        )
      : note(
          'remediable',
          'This result can be changed by remedies (rashiphal).',
          'यह फल उपाय से बदला जा सकता है (राशिफल)।',
          'AS p10',
        ),
  );
  if (p.sleeping)
    out.push(
      note(
        'sleeping',
        `Asleep: the houses that would keep it awake are empty. It wakes by ${p.wakeEn}.`,
        `सोया हुआ: इसे जगाए रखने वाले घर खाली हैं। जागेगा: ${p.wakeHi}।`,
        'AS p27',
      ),
    );
  if (p.exaltedBy.length)
    out.push(
      note(
        'raised',
        `${listEn(p.exaltedBy)} raise its result.`,
        `${listHi(p.exaltedBy)} इसका फल ऊँचा करते हैं।`,
        'AS p54',
      ),
    );
  if (p.ruinedBy.length)
    out.push(
      note(
        'weakened',
        `${listEn(p.ruinedBy)} weaken its result; its things need care.`,
        `${listHi(p.ruinedBy)} इसका फल कमज़ोर करते हैं; इसकी चीज़ों का ध्यान रखें।`,
        'AS p54',
      ),
    );
  if (p.enemyInPakka.length)
    out.push(
      note(
        'enemy-in-pakka',
        `Enemy ${listEn(p.enemyInPakka)} sits in ${nameEn(g)}’s own fixed house, so ${nameEn(g)}’s things need care.`,
        `शत्रु ${listHi(p.enemyInPakka)} ${nameHi(g)} के पक्के घर में है, इसलिए ${nameHi(g)} की चीज़ों का ध्यान रखें।`,
        'LKE p3',
      ),
    );
  for (const m of c.masnui.filter((x) => x.of.includes(g)))
    out.push(note('masnui', m.en, m.hi, 'AS p49–50'));
  for (const [a, b] of c.sathi.filter((pair) => pair.includes(g))) {
    const other = a === g ? b : a;
    out.push(
      note(
        'sathi',
        `Partner (sathi) of ${nameEn(other)}: they sit in each other’s houses and do not harm each other.`,
        `${nameHi(other)} का साथी: एक-दूसरे के घर में, आपस में नुकसान नहीं।`,
        'AS p12',
      ),
    );
  }
  const earlier = c.earlierLater.filter((x) => x.later === g);
  if (earlier.length) {
    const en = earlier.map((e) => `${nameEn(e.earlier)} (${e.earlierHouse})`).join(', ');
    const hi = earlier.map((e) => `${nameHi(e.earlier)} (${e.earlierHouse})`).join(', ');
    out.push(
      note(
        'enemy-earlier',
        `Enemies in earlier houses — ${en}: their friction falls on this planet.`,
        `पहले घरों में शत्रु — ${hi}: उनकी टक्कर इस ग्रह पर।`,
        'AS p32',
      ),
    );
  }
  for (const r of c.relations.filter((x) => x.to === g && x.friendship === 'enemy')) {
    if (r.kinds.includes('takkar'))
      out.push(
        note(
          'takkar',
          `${nameEn(r.from)} (house ${r.fromHouse}) clashes with it at the root.`,
          `${nameHi(r.from)} (खाना ${r.fromHouse}) इसकी जड़ से टकराता है।`,
          'AS p30–31',
        ),
      );
    if (r.kinds.includes('dhokha'))
      out.push(
        note(
          'dhokha',
          `${nameEn(r.from)} (house ${r.fromHouse}) can deceive it: results may come and go suddenly.`,
          `${nameHi(r.from)} (खाना ${r.fromHouse}) इसे धोखा दे सकता है: फल अचानक आए-जाए।`,
          'AS p30–31',
        ),
      );
  }
  if (c.fortune.birth.planet === g)
    out.push(
      note(
        'fortune',
        'This is the planet of fortune in the chart.',
        'यह कुंडली का किस्मत का ग्रह है।',
        'AS p389–390',
      ),
    );
  return out;
}

function grahPhal(c: LkChart, p: LkPlanet): LkGrahPhal {
  const cell = LK_PLANET_HOUSE[p.code][p.house - 1];
  const { text, alt } = variant(p);
  const age = LK_PLANETS[p.code].age;
  return {
    code: p.code,
    house: p.house,
    tone: p.tone,
    fixed: p.grahphal,
    title: cell.title,
    text,
    alt,
    source: cell.source,
    notes: modifiers(c, p),
    timing: {
      en: `Shows in part from about ${Math.round(age / 2)} and fully after ${age}.`,
      hi: `लगभग ${Math.round(age / 2)} से आंशिक और ${age} के बाद पूरा असर।`,
    },
    relatives: LK_PLANET_RELATIVE[p.code],
    things: LK_PLANET_THINGS[p.code].things,
    trades: LK_PLANET_THINGS[p.code].trades,
  };
}

function khanaPhal(c: LkChart, h: number): LkKhanaPhal {
  const state = c.houses.find((x) => x.house === h)!;
  const lines: LkNote[] = [];
  for (const g of state.planets) {
    const p = c.planets.find((x) => x.code === g)!;
    const cell = LK_PLANET_HOUSE[g][h - 1];
    lines.push(
      note(
        `planet-${g}`,
        `${nameEn(g)}: ${cell.title.en}. ${variant(p).text.en}`,
        `${nameHi(g)}: ${cell.title.hi}। ${variant(p).text.hi}`,
        cell.source,
      ),
    );
  }
  if (!state.planets.length)
    lines.push(
      note(
        'empty',
        `Empty house: it gives the result of its own planet ${listEn(state.karak)}, and planets that look at it.`,
        `खाली घर: इसका फल इसके कारक ${listHi(state.karak)} और इस पर नज़र डालने वाले ग्रह देते हैं।`,
        'AS p17–26',
      ),
    );
  if (state.sleeping)
    lines.push(
      note(
        'sleeping',
        `Sleeping house: no planet and no aspect. ${nameEn(state.waker)}’s things wake it.`,
        `सोया घर: न ग्रह, न दृष्टि। ${nameHi(state.waker)} की चीज़ें इसे जगाती हैं।`,
        'AS p26',
      ),
    );
  for (const a of state.aspectedBy)
    lines.push(
      note(
        'aspect',
        `${nameEn(a.planet)} looks here from house ${a.from} (${a.pct}%).`,
        `${nameHi(a.planet)} खाना ${a.from} से यहाँ देखता है (${a.pct}%)।`,
        'AS p27–29',
      ),
    );
  for (const r of c.emptyHouseRules.filter((x) => x.code === `empty-${h}`)) lines.push(r);
  return {
    house: h,
    planets: state.planets,
    karak: state.karak,
    waker: state.waker,
    sleeping: state.sleeping,
    lines,
  };
}

function kismat(c: LkChart): LkNote[] {
  const out: LkNote[] = [];
  const f = c.fortune.birth;
  out.push(note('fortune-birth', f.en, f.hi, 'AS p389–390'));
  if (f.planet)
    out.push(
      note(
        'fortune-age',
        `Fortune wakes with ${LK_PLANETS[f.planet].wakeEn}.`,
        `भाग्योदय: ${LK_PLANETS[f.planet].wakeHi}।`,
        'AS p27, p43',
      ),
    );
  const m = c.fortune.moonChart;
  out.push(note('fortune-moon', `Moon chart: ${m.en}`, `चंद्र कुंडली: ${m.hi}`, 'AS p39'));
  out.push(
    c.fist.empty
      ? note(
          'fist-empty',
          'Houses 1, 4, 7 and 10 (the closed fist) are empty: life is built mostly on your own earnings.',
          'बंद मुट्ठी (खाना 1, 4, 7, 10) खाली: ज़िंदगी ज़्यादातर अपनी कमाई से बनेगी।',
          'AS p63',
        )
      : note(
          'fist',
          `Brought from birth (closed fist): ${listEn(c.fist.planets)}.`,
          `जन्म से साथ लाए (बंद मुट्ठी): ${listHi(c.fist.planets)}।`,
          'AS p63',
        ),
  );
  const nine = c.houses.find((x) => x.house === 9)!;
  out.push(
    note(
      'house-9',
      nine.planets.length
        ? `House 9, where fortune starts, holds ${listEn(nine.planets)}.`
        : `House 9, where fortune starts, is empty; ${nameEn(LK_HOUSE_INFO[9].waker)} wakes it.`,
      nine.planets.length
        ? `खाना 9 (भाग्य की शुरुआत) में ${listHi(nine.planets)}।`
        : `खाना 9 (भाग्य की शुरुआत) खाली; ${nameHi(LK_HOUSE_INFO[9].waker)} इसे जगाता है।`,
      'AS p14, p389',
    ),
  );
  return out;
}

function dhokha(c: LkChart): LkNote[] {
  const out: LkNote[] = c.relations
    .filter((r) => r.friendship === 'enemy' && r.kinds.includes('dhokha'))
    .map((r) =>
      note(
        'dhokha',
        `${nameEn(r.from)} (house ${r.fromHouse}) can deceive ${nameEn(r.to)} (house ${r.toHouse}).`,
        `${nameHi(r.from)} (खाना ${r.fromHouse}) ${nameHi(r.to)} (खाना ${r.toHouse}) को धोखा दे सकता है।`,
        'AS p30–31',
      ),
    );
  if (!out.length)
    out.push(
      note(
        'dhokha-none',
        'No enemy planet stands in the deceit (10th) position to another.',
        'कोई शत्रु ग्रह दूसरे से धोखे (10वें) के स्थान पर नहीं।',
        'AS p30–31',
      ),
    );
  out.push(
    note(
      'dhokha-year',
      'The deceit planet of each year comes with the yearly chart (varshphal).',
      'हर साल का धोखे का ग्रह वर्षफल के साथ आएगा।',
      'AS p22',
    ),
  );
  return out;
}

function soya(c: LkChart): LkNote[] {
  const out: LkNote[] = c.planets
    .filter((p) => p.sleeping)
    .map((p) =>
      note(
        `sleeping-${p.code}`,
        `${nameEn(p.code)} (house ${p.house}) is asleep; it wakes by ${p.wakeEn}.`,
        `${nameHi(p.code)} (खाना ${p.house}) सोया है; जागेगा: ${p.wakeHi}।`,
        'AS p27',
      ),
    );
  for (const h of c.houses.filter((x) => x.sleeping))
    out.push(
      note(
        `sleeping-house-${h.house}`,
        `House ${h.house} is asleep; ${nameEn(h.waker)}’s things wake it.`,
        `खाना ${h.house} सोया है; ${nameHi(h.waker)} की चीज़ें इसे जगाती हैं।`,
        'AS p26',
      ),
    );
  if (!out.length)
    out.push(
      note('awake', 'No planet or house is asleep.', 'कोई ग्रह या घर सोया नहीं।', 'AS p26–27'),
    );
  return out;
}

const FRIEND_TEXT = {
  friend: { en: 'friends: they help', hi: 'मित्र: मदद करें' },
  enemy: { en: 'enemies: friction', hi: 'शत्रु: टकराव' },
  equal: { en: 'neutral', hi: 'सम' },
} as const;

function drishti(c: LkChart): LkNote[] {
  return c.aspects
    .filter((a) => a.planets.length && a.targets.length)
    .flatMap((a) =>
      a.planets.flatMap((from) =>
        a.targets.map((to) => {
          const rel =
            c.relations.find((r) => r.from === from && r.to === to)?.friendship ?? 'equal';
          return note(
            `drishti-${from}-${to}`,
            `${nameEn(from)} (${a.from}) looks at ${nameEn(to)} (${a.to}) at ${a.pct}% — ${FRIEND_TEXT[rel].en}.`,
            `${nameHi(from)} (${a.from}) की ${a.pct}% नज़र ${nameHi(to)} (${a.to}) पर — ${FRIEND_TEXT[rel].hi}।`,
            'AS p27–29',
          );
        }),
      ),
    );
}

function saar(c: LkChart): LkNote[] {
  const out: LkNote[] = [...c.chartKinds];
  const f = c.fortune.birth;
  if (f.planet)
    out.push(
      note('saar-fortune', `Planet of fortune: ${f.en}`, `किस्मत का ग्रह: ${f.hi}`, 'AS p389–390'),
    );
  const strong = c.planets.filter((p) => p.tone === 'good' && (p.pakka || p.uchch));
  if (strong.length)
    out.push(
      note(
        'saar-strong',
        `Strongest: ${strong.map((p) => `${nameEn(p.code)} in ${p.house}`).join(', ')}.`,
        `सबसे बली: ${strong.map((p) => `${nameHi(p.code)} खाना ${p.house}`).join(', ')}।`,
        'AS p14',
      ),
    );
  const care = c.planets.filter((p) => p.tone === 'bad');
  if (care.length)
    out.push(
      note(
        'saar-care',
        `Need care: ${care.map((p) => `${nameEn(p.code)} in ${p.house}`).join(', ')}.`,
        `ध्यान चाहिए: ${care.map((p) => `${nameHi(p.code)} खाना ${p.house}`).join(', ')}।`,
        'AS p55',
      ),
    );
  out.push(
    c.mars.kind === 'nek'
      ? note('saar-mars', 'Mars is good (nek).', 'मंगल नेक है।', 'LKE p17; AS p161')
      : note(
          'saar-mars',
          'Mars is troubled (bad): its remedies matter.',
          'मंगल बद है: इसके उपाय ज़रूरी।',
          'LKE p17; AS p161',
        ),
  );
  const sleepingPlanets = c.planets.filter((p) => p.sleeping).length;
  const sleepingHouses = c.houses.filter((h) => h.sleeping).length;
  if (sleepingPlanets || sleepingHouses)
    out.push(
      note(
        'saar-sleep',
        `${sleepingPlanets} planet(s) and ${sleepingHouses} house(s) are asleep.`,
        `${sleepingPlanets} ग्रह और ${sleepingHouses} घर सोए हैं।`,
        'AS p26–27',
      ),
    );
  if (c.rinPitri.length)
    out.push(
      note(
        'saar-rin',
        `${c.rinPitri.length} sign(s) of ancestral debt (rin pitri): see Chart facts.`,
        `पितृ ऋण के ${c.rinPitri.length} संकेत: टेवे की बातें देखें।`,
        'AS p33–35',
      ),
    );
  return out;
}

export const LK_PREDICTION_NOTES: LkNote[] = [
  note(
    'pred-soft',
    'Readings show tendencies from Lal Kitab, in gentle words; they are not fixed verdicts.',
    'ये फल लाल किताब के रुझान हैं, नरम शब्दों में; पक्का फ़ैसला नहीं।',
  ),
  note(
    'pred-source',
    'Paraphrased from Arun Sanhita (Lal Kitab) and the Lal Kitab booklet; page cites are given.',
    'अरुण संहिता (लाल किताब) और लाल किताब पुस्तिका से अपने शब्दों में; पृष्ठ दिए गए हैं।',
  ),
];

export function lalKitabPredictions(c: LkChart): LkPredictions {
  return {
    profileId: c.profileId,
    name: c.name,
    saar: saar(c),
    grahPhal: c.planets.map((p) => grahPhal(c, p)),
    khanaPhal: Array.from({ length: 12 }, (_, i) => khanaPhal(c, i + 1)),
    kismat: kismat(c),
    dhokha: dhokha(c),
    soya: soya(c),
    drishti: drishti(c),
    notes: LK_PREDICTION_NOTES,
  };
}
