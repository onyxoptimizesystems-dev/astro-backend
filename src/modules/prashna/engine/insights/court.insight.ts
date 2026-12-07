/**
 * Dispute panel: will the other side act (PKV p.392), and which approach the chart favours —
 * the four upayas (PKV p.289), worded without harm. Winning or losing is judged by the verdict
 * and the seed rules (including the birth-sign test).
 */
import { GRAHA_ORDER, GrahaCode } from '../../../astrology/constants';
import { navamsaOf } from '../../../astrology/engine/chart.utils';
import { DIGNITY_RANK, GRAHA_STRATEGY, GRAHA_WEEKDAY, KENDRAS, STRATEGY, UPACHAYAS } from '../../constants';
import type { CategoryInsight, InsightItem } from '../../interfaces/prashna.interface';
import { signType } from '../prashna-chart.engine';
import { InsightInput, item, src } from './insight.utils';

function opponent(i: InsightInput): InsightItem {
  const c = i.chart;
  const moon = signType(c.grahas.Mo.sign);
  const lagna = signType(c.ascSign);
  const navamsa = signType(navamsaOf(c.ascendant));
  const label = { en: 'Will the other side act?', hi: 'क्या विपक्ष कदम उठाएगा?' };
  const s = src('PKV', 392);
  if (moon === 'fixed' && lagna === 'movable' && navamsa === 'movable') {
    return item('COURT_OPPONENT', label, { en: 'Likely, soon', hi: 'संभवतः, जल्दी' }, {
      en: 'The Moon in a fixed sign with a movable lagna and navamsa suggests the other side will move soon.',
      hi: 'स्थिर राशि का चंद्रमा और चर लग्न व नवांश बताते हैं कि विपक्ष जल्दी कदम उठाएगा।',
    }, s);
  }
  if (moon === 'movable' && lagna === 'fixed' && navamsa === 'fixed') {
    return item('COURT_OPPONENT', label, { en: 'Unlikely', hi: 'संभावना कम' }, {
      en: 'The Moon in a movable sign with a fixed lagna and navamsa suggests the other side will not act for now.',
      hi: 'चर राशि का चंद्रमा और स्थिर लग्न व नवांश बताते हैं कि विपक्ष अभी कदम नहीं उठाएगा।',
    }, s);
  }
  return item('COURT_OPPONENT', label, { en: 'Unclear', hi: 'स्पष्ट नहीं' }, {
    en: 'The chart gives no clear sign either way about the other side acting.',
    hi: 'विपक्ष के कदम के बारे में कुंडली कोई स्पष्ट संकेत नहीं देती।',
  }, s);
}

/** The strongest planet in the lagna, an angle or a house of growth picks the approach. */
function strongestPlaced(i: InsightInput): GrahaCode {
  const c = i.chart;
  const placed = GRAHA_ORDER.filter((x) => KENDRAS.includes(c.grahas[x].house) || UPACHAYAS.includes(c.grahas[x].house));
  const pool = placed.length ? placed : GRAHA_ORDER;
  const score = (x: GrahaCode) => DIGNITY_RANK[c.grahas[x].dignity] - (c.grahas[x].combust ? 2 : 0);
  return pool.reduce((best, x) => (score(x) > score(best) ? x : best), pool[0]);
}

function strategy(i: InsightInput): InsightItem {
  const planet = strongestPlaced(i);
  const s = STRATEGY[GRAHA_STRATEGY[planet]];
  const day = GRAHA_WEEKDAY[planet];
  return item('COURT_STRATEGY', { en: 'Approach that suits', hi: 'उपयुक्त उपाय' }, { en: s.name, hi: s.nameHi }, {
    en: `${s.en} A ${day.en} suits the first step.`,
    hi: `${s.hi} पहला कदम ${day.hi} को उठाना उचित है।`,
  }, src('PKV', 289));
}

export const courtInsight = (i: InsightInput): CategoryInsight => ({
  title: 'About the dispute',
  titleHi: 'विवाद के बारे में',
  items: [opponent(i), strategy(i)],
  note: null,
  noteHi: null,
});
