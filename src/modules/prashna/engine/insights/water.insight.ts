/**
 * Water under the plot (Jal prashna, PKV p.403-409), a Vastu add-on: how many veins, what the
 * planet in the lagna says about the water, and where not to dig. Whether there is water at all
 * comes from the verdict and the WAT seed rules. Traditional only — a groundwater survey decides.
 */
import { GRAHAS } from '../../../astrology/constants';
import { WATER_QUALITY, WATER_VEINS } from '../../constants';
import type { CategoryInsight, InsightItem } from '../../interfaces/prashna.interface';
import { signType } from '../prashna-chart.engine';
import { InsightInput, item, src } from './insight.utils';

function quality(i: InsightInput): InsightItem | null {
  const hit = WATER_QUALITY.find(([x]) => i.chart.grahas[x].house === 1);
  if (!hit) return null;
  const [planet, value] = hit;
  const name = GRAHAS[planet].name;
  return item('WATER_QUALITY', { en: 'The water', hi: 'जल की स्थिति' }, value, {
    en: `${name} in the lagna describes the water: ${value.en.toLowerCase()}.`,
    hi: `लग्न में ${name} जल का स्वरूप बताता है: ${value.hi}।`,
  }, src('PKV', 408));
}

export function waterInsight(i: InsightInput): CategoryInsight {
  const type = signType(i.chart.ascSign);
  const veins = item('WATER_VEINS', { en: 'Water veins', hi: 'जल धाराएँ' }, WATER_VEINS[type], {
    en: `The lagna is a ${type} sign, which the book links to ${WATER_VEINS[type].en.toLowerCase()}.`,
    hi: `लग्न ${type === 'movable' ? 'चर' : type === 'fixed' ? 'स्थिर' : 'द्विस्वभाव'} राशि है, जिसे शास्त्र ${WATER_VEINS[type].hi} से जोड़ता है।`,
  }, src('PKV', 407));
  const dig = item('WATER_DIG', { en: 'Where not to dig', hi: 'कहाँ न खोदें' }, { en: 'Avoid the south-east', hi: 'आग्नेय कोण से बचें' }, {
    en: 'The book advises against digging a well in the south-east; Vastu prefers the north-east or north for water.',
    hi: 'शास्त्र आग्नेय कोण में कुआँ खोदने से मना करता है; वास्तु जल के लिए ईशान या उत्तर दिशा को श्रेष्ठ मानता है।',
  }, src('PKV', 408));
  const q = quality(i);
  return {
    title: 'About the water',
    titleHi: 'जल के बारे में',
    items: [veins, ...(q ? [q] : []), dig],
    note: 'Traditional reading only. A hydrogeological survey decides where and how deep to drill.',
    noteHi: 'यह केवल पारंपरिक विचार है। कहाँ और कितना गहरा खोदना है, यह भूजल सर्वेक्षण से तय करें।',
  };
}
