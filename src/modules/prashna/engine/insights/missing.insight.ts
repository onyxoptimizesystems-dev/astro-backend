/**
 * Missing person / traveller panel (PKV p.415; PT Ch. III, return of an absent person):
 * pace of return, likely way of travel, and whether news may come first.
 * Whether they return at all is judged by the verdict and the seed rules; life-or-death
 * questions are excluded (DEATH).
 */
import { elementOf, GRAHA_PACE } from '../../constants';
import type { CategoryInsight, InsightItem } from '../../interfaces/prashna.interface';
import { isWeak } from '../house-strength.engine';
import { drekkanaSign, InsightInput, item, src } from './insight.utils';

const PACE = {
  quick: { en: 'Quick', hi: 'शीघ्र' },
  steady: { en: 'Steady', hi: 'सामान्य' },
  slow: { en: 'Slow', hi: 'धीमी' },
} as const;

function pace(i: InsightInput): InsightItem {
  const g = i.chart.grahas[i.lagnaLord];
  const p = PACE[GRAHA_PACE[i.lagnaLord]];
  const retro = g.retrograde
    ? { en: ' It is retrograde, which the book also reads as turning back towards home.', hi: ' वह वक्री है, जिसे शास्त्र घर की ओर लौटने का संकेत भी मानते हैं।' }
    : { en: '', hi: '' };
  return item('MISSING_PACE', { en: 'Pace of return', hi: 'लौटने की गति' }, p, {
    en: `The pace follows the lagna lord, a ${p.en.toLowerCase()}-moving planet.${retro.en}`,
    hi: `गति लग्नेश के अनुसार है, जो ${p.hi} चलने वाला ग्रह है।${retro.hi}`,
  }, src('PKV', 415));
}

const MODE = {
  water: { en: 'By water', hi: 'जल मार्ग से', text: 'a watery sign', textHi: 'जलीय राशि' },
  air: { en: 'By air', hi: 'वायु मार्ग से', text: 'an airy sign', textHi: 'वायु राशि' },
  land: { en: 'By road or rail', hi: 'सड़क या रेल से', text: 'an earthy or fiery sign', textHi: 'पृथ्वी या अग्नि राशि' },
} as const;

function mode(i: InsightInput): InsightItem {
  const g = i.chart.grahas[i.lagnaLord];
  const element = elementOf(drekkanaSign(g.sign, g.degree));
  const m = MODE[element === 'water' ? 'water' : element === 'air' ? 'air' : 'land'];
  return item('MISSING_MODE', { en: 'Likely way of travel', hi: 'यात्रा का संभावित साधन' }, { en: m.en, hi: m.hi }, {
    en: `The lagna lord's drekkana falls in ${m.text}. This is a traditional hint only.`,
    hi: `लग्नेश का द्रेष्काण ${m.textHi} में है। यह केवल पारंपरिक संकेत है।`,
  }, src('PKV', 415));
}

function news(i: InsightInput): InsightItem | null {
  if (!isWeak(i.chart, i.lagnaLord)) return null;
  return item('MISSING_NEWS', { en: 'News first', hi: 'पहले समाचार' }, { en: 'News may come first', hi: 'पहले समाचार आ सकता है' }, {
    en: 'The lagna lord is weak, which the book reads as news arriving before the person does.',
    hi: 'लग्नेश निर्बल है — शास्त्र के अनुसार व्यक्ति से पहले उसका समाचार आ सकता है।',
  }, src('PKV', 415));
}

export const missingInsight = (i: InsightInput): CategoryInsight => ({
  title: 'About the return',
  titleHi: 'लौटने के बारे में',
  items: [pace(i), mode(i), news(i)].filter((x): x is InsightItem => !!x),
  note: 'If someone is missing, contact the police and keep searching with family and friends. This reading is only a traditional view.',
  noteHi: 'यदि कोई लापता है तो तुरंत पुलिस को सूचित करें और परिवार-मित्रों के साथ खोज जारी रखें। यह उत्तर केवल पारंपरिक दृष्टि है।',
});
