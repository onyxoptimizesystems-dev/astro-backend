/**
 * Marriage panel (PKV pp.315-321, Q1 and T6): pace (quick / hurdles), prospects after marriage,
 * the direction of the other family's home, and the Moon-transit marker date.
 * Whether the match happens is judged by the verdict and the seed rules.
 */
import { GRAHA_ORDER, GrahaCode, SIGN_LORDS } from '../../../astrology/constants';
import { zoneDate } from '../../../astrology/engine/time.utils';
import { DIRECTIONS, DUSTHANAS, SIGN_DIRECTION, UPACHAYAS } from '../../constants';
import type { CategoryInsight, InsightItem } from '../../interfaces/prashna.interface';
import { houseFromAroodha } from '../aroodha.engine';
import { aspectsHouse } from '../house-strength.engine';
import { moonEntersSign } from '../moon-transit.engine';
import { isBenefic, isMalefic, lordOfHouse } from '../prashna-chart.engine';
import { formatDay, InsightInput, item, signName, src } from './insight.utils';

const MARRIAGE_PAGES = 'Marriage (pp.315-321)';
/** PKV: these lagnas, with the Moon well placed, make for a quick match. */
const QUICK_LAGNAS = [3, 6, 7, 11];

const touches = (i: InsightInput, by: GrahaCode, target: GrahaCode) =>
  by !== target && (i.chart.grahas[by].house === i.chart.grahas[target].house ||
    aspectsHouse(i.chart, by, i.chart.grahas[target].house));

function isQuick(i: InsightInput): boolean {
  const c = i.chart;
  const g = c.grahas;
  const inSeventh = (['Ju', 'Me', 'Ve'] as GrahaCode[]).some(
    (x) => g[x].house === 7 || houseFromAroodha(i.aroodha, g[x].sign) === 7,
  );
  const moonHelped =
    (g.Mo.house === 7 || UPACHAYAS.includes(g.Mo.house)) &&
    GRAHA_ORDER.some((x) => isBenefic(c, x) && touches(i, x, 'Mo')) &&
    QUICK_LAGNAS.includes(c.ascSign);
  const moonNavamsa = c.positions.find((p) => p.code === 'Mo')!.navamsaSign;
  const venusMoon = g.Ve.sign % 2 === 0 && moonNavamsa % 2 === 0 && aspectsHouse(c, 'Mo', 1);
  return inSeventh || moonHelped || venusMoon;
}

function hasHurdles(i: InsightInput): boolean {
  const c = i.chart;
  const fromAroodha = (x: GrahaCode) => houseFromAroodha(i.aroodha, c.grahas[x].sign);
  const venusOrTenth = DUSTHANAS.includes(fromAroodha('Ve')) || DUSTHANAS.includes(fromAroodha(lordOfHouse(c, 10)));
  const moonTroubled =
    !c.moonWaxing && (c.grahas.Mo.house === 8 || GRAHA_ORDER.some((x) => isMalefic(c, x) && touches(i, x, 'Mo')));
  return venusOrTenth || moonTroubled;
}

function pace(i: InsightInput): InsightItem {
  const quick = isQuick(i);
  const hurdles = hasHurdles(i);
  const label = { en: 'Pace', hi: 'गति' };
  const s = src('PKV', 317, MARRIAGE_PAGES);
  const sQuick = src('PKV', 319, MARRIAGE_PAGES);
  if (quick && hurdles) {
    return item('MARRIAGE_PACE', label, { en: 'Quick start, some hurdles', hi: 'शीघ्र शुरुआत, कुछ बाधाएँ' }, {
      en: 'Some factors favour a quick match, others point to hurdles along the way.',
      hi: 'कुछ योग शीघ्र विवाह के पक्ष में हैं, कुछ रास्ते की बाधाओं की ओर संकेत करते हैं।',
    }, s);
  }
  if (quick) {
    return item('MARRIAGE_PACE', label, { en: 'Quick', hi: 'शीघ्र' }, {
      en: 'A benefic placement for the 7th, or a well-supported Moon, favours things moving quickly.',
      hi: 'सप्तम के लिए शुभ ग्रह स्थिति, या समर्थित चंद्रमा, बात के जल्दी आगे बढ़ने के पक्ष में है।',
    }, sQuick);
  }
  if (hurdles) {
    return item('MARRIAGE_PACE', label, { en: 'Hurdles first', hi: 'पहले बाधाएँ' }, {
      en: 'Venus or the 10th lord sits in a difficult place from the aroodha, or the Moon is waning and troubled — expect hurdles before progress.',
      hi: 'शुक्र या दशमेश आरूढ़ से कठिन स्थान में है, या क्षीण चंद्रमा पीड़ित है — प्रगति से पहले बाधाएँ संभव हैं।',
    }, s);
  }
  return item('MARRIAGE_PACE', label, { en: 'Usual pace', hi: 'सामान्य गति' }, {
    en: 'Nothing in the chart marks this out as especially quick or slow.',
    hi: 'कुंडली में विशेष शीघ्रता या देरी का संकेत नहीं है।',
  }, s);
}

function prospects(i: InsightInput): InsightItem | null {
  const g = i.chart.grahas;
  if (!UPACHAYAS.includes(g.Ve.house) || !UPACHAYAS.includes(g[lordOfHouse(i.chart, 7)].house)) return null;
  return item('MARRIAGE_PROSPECTS', { en: 'After marriage', hi: 'विवाह के बाद' }, { en: 'Comfort and growth', hi: 'सुख और उन्नति' }, {
    en: 'Venus and the 7th lord are both in houses of growth (3, 6, 10, 11), which suggests comfort after marriage.',
    hi: 'शुक्र और सप्तमेश दोनों उपचय भावों (३, ६, १०, ११) में हैं, जो विवाह के बाद सुख का संकेत है।',
  }, src('PKV', 319, MARRIAGE_PAGES));
}

function direction(i: InsightInput): InsightItem {
  const sign = i.chart.ascSign;
  const dir = DIRECTIONS[SIGN_DIRECTION[sign - 1]];
  return item('MARRIAGE_DIRECTION', { en: "Other family's direction", hi: 'दूसरे परिवार की दिशा' }, dir, {
    en: `The rising sign, ${signName(sign)}, points to the ${dir.en.toLowerCase()}. A traditional hint only.`,
    hi: `लग्न राशि ${signName(sign)} ${dir.hi} दिशा की ओर संकेत करती है। यह केवल पारंपरिक संकेत है।`,
  }, src('PKV', 321, MARRIAGE_PAGES));
}

/** T6: the Moon reaching the sign that holds the 7th lord counted from the aroodha. */
function moonMarker(i: InsightInput): InsightItem | null {
  const c = i.chart;
  const seventhSign = ((i.aroodha.sign - 1 + 6) % 12) + 1;
  const lord = SIGN_LORDS[seventhSign - 1];
  const sign = c.grahas[lord].sign;
  const t = moonEntersSign(c.utcMs, sign);
  if (t === null) return null;
  const day = formatDay(zoneDate(t, c.timeZone));
  const now = t === c.utcMs;
  return item('MARRIAGE_MOON', { en: 'Moon marker', hi: 'चंद्र संकेत' },
    { en: now ? 'Now' : `From ${day}`, hi: now ? 'अभी' : `${day} से` }, {
      en: `The book takes the Moon's passage through ${signName(sign)} (the sign holding the 7th lord counted from the aroodha) as a time when marriage matters come up.`,
      hi: `शास्त्र चंद्रमा के ${signName(sign)} राशि (आरूढ़ से सप्तमेश की राशि) में आने को विवाह की बात उठने का समय मानता है।`,
    }, src('PKV', 320, MARRIAGE_PAGES));
}

export const marriageInsight = (i: InsightInput): CategoryInsight => ({
  title: 'About the match',
  titleHi: 'रिश्ते के बारे में',
  items: [pace(i), prospects(i), direction(i), moonMarker(i)].filter((x): x is InsightItem => !!x),
  note: `The aroodha is taken as the Moon's sign (${signName(i.aroodha.sign)}) because no sign was chosen.`,
  noteHi: `कोई राशि नहीं चुनी गई, इसलिए आरूढ़ चंद्र राशि (${signName(i.aroodha.sign)}) मानी गई है।`,
});
