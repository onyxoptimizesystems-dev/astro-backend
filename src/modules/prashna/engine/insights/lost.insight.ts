/**
 * Lost item panel — both books merged (docs/prashna-two-books-analysis.md §4.5):
 * misplaced or taken, near or far, which direction, what kind of place.
 * Who took it is never read (excluded topic THIEF_IDENTITY).
 */
import { GRAHA_ORDER, GrahaCode, SIGN_LORDS } from '../../../astrology/constants';
import { DIRECTIONS, ELEMENT_PLACE, elementOf, GRAHA_PLACE, MOON_HOUSE_DIRECTION } from '../../constants';
import type { CategoryInsight, InsightItem } from '../../interfaces/prashna.interface';
import { aspectsHouse } from '../house-strength.engine';
import { signOfHouse, signType } from '../prashna-chart.engine';
import { InsightInput, item, ordinal, src } from './insight.utils';

const LOST_PAGES = 'Lost and stolen articles (pp.420-427)';

function state(i: InsightInput): InsightItem {
  const c = i.chart;
  const label = { en: 'Misplaced or taken', hi: 'खोई या ले जाई गई' };
  if ([7, 8, 12].includes(c.grahas.Sa.house)) {
    return item('LOST_STATE', label, { en: 'May have been taken', hi: 'ले जाई गई हो सकती है' }, {
      en: 'Saturn in the 7th, 8th or 12th suggests the item may have been moved by someone. Please do not suspect anyone on this basis.',
      hi: 'शनि ७, ८ या १२ में है — वस्तु किसी ने हटाई हो सकती है। इस आधार पर किसी पर संदेह न करें।',
    }, src('PKV', undefined, LOST_PAGES));
  }
  const keeper = GRAHA_ORDER.find((code) => {
    const p = c.positions.find((x) => x.code === code);
    return p && SIGN_LORDS[p.navamsaSign - 1] === code && aspectsHouse(c, code, 1);
  });
  if (keeper) {
    return item('LOST_STATE', label, { en: 'Still where it was kept', hi: 'जहाँ रखी थी वहीं है' }, {
      en: 'A planet in its own navamsa aspects the lagna, which suggests the item has not been taken and is still where it was put.',
      hi: 'स्वनवांश का ग्रह लग्न को देखता है — वस्तु ले जाई नहीं गई, जहाँ रखी थी वहीं है।',
    }, src('PKV', undefined, LOST_PAGES));
  }
  return item('LOST_STATE', label, { en: 'Probably misplaced', hi: 'संभवतः कहीं रख कर भूल गए' }, {
    en: 'Nothing in the chart points to theft; the item is more likely misplaced.',
    hi: 'कुंडली में चोरी का संकेत नहीं है; वस्तु के कहीं रख कर भूलने की संभावना अधिक है।',
  }, src('PKV', undefined, LOST_PAGES));
}

const DISTANCE = {
  movable: { en: 'Far, or being moved', hi: 'दूर, या जगह बदल रही है', text: 'A movable lagna suggests the item is some distance away or is being carried about.', textHi: 'चर लग्न बताता है कि वस्तु दूर है या इधर-उधर ले जाई जा रही है।' },
  fixed: { en: 'Inside your own home', hi: 'अपने ही घर में', text: 'A fixed lagna suggests the item is inside your own home or premises.', textHi: 'स्थिर लग्न बताता है कि वस्तु आपके घर या परिसर के भीतर ही है।' },
  dual: { en: 'Close by, just outside', hi: 'पास ही, घर के बाहर', text: 'A dual lagna suggests it is near but outside — the compound, the street or a neighbour’s place.', textHi: 'द्विस्वभाव लग्न बताता है कि वस्तु पास ही है पर घर के बाहर — आँगन, गली या पड़ोस में।' },
} as const;

function distance(i: InsightInput): InsightItem {
  const d = DISTANCE[signType(i.chart.ascSign)];
  return item('LOST_DISTANCE', { en: 'Near or far', hi: 'पास या दूर' }, { en: d.en, hi: d.hi }, { en: d.text, hi: d.textHi },
    src('PKV', undefined, LOST_PAGES));
}

function direction(i: InsightInput): InsightItem {
  const house = i.chart.grahas.Mo.house;
  const dir = DIRECTIONS[MOON_HOUSE_DIRECTION[house]];
  return item('LOST_DIRECTION', { en: 'Direction to search', hi: 'खोजने की दिशा' }, dir, {
    en: `The Moon is in the ${ordinal(house)} house, which points to the ${dir.en.toLowerCase()} of where you are.`,
    hi: `चंद्रमा ${house}वें भाव में है, जो आपके स्थान से ${dir.hi} दिशा की ओर संकेत करता है।`,
  }, src('PT', undefined, 'Ch. III st.88-89'));
}

function place(i: InsightInput): InsightItem {
  const c = i.chart;
  const label = { en: 'Kind of place', hi: 'किस तरह की जगह' };
  const inFourth = GRAHA_ORDER.find((code: GrahaCode) => c.grahas[code].house === 4 && GRAHA_PLACE[code]);
  if (inFourth) {
    const p = GRAHA_PLACE[inFourth]!;
    return item('LOST_PLACE', label, p, {
      en: `A planet in the 4th (the house of lost things) suggests looking in ${p.en}.`,
      hi: `चतुर्थ (खोई वस्तु के भाव) में ग्रह है — ${p.hi} में देखें।`,
    }, src('PT', undefined, 'Ch. III st.109-110'));
  }
  const p = ELEMENT_PLACE[elementOf(signOfHouse(c, 4))];
  return item('LOST_PLACE', label, p, {
    en: `The sign of the 4th house suggests looking ${p.en}.`,
    hi: `चतुर्थ भाव की राशि के अनुसार ${p.hi} देखें।`,
  }, src('PT', undefined, 'Ch. III st.108'));
}

export const lostInsight = (i: InsightInput): CategoryInsight => ({
  title: 'Where to look',
  titleHi: 'कहाँ खोजें',
  items: [state(i), distance(i), direction(i), place(i)],
  note: 'The books also try to describe whoever took an item. We never do that — please do not accuse anyone because of this reading.',
  noteHi: 'शास्त्र वस्तु ले जाने वाले का वर्णन भी करते हैं। हम ऐसा नहीं करते — इस उत्तर के कारण किसी पर आरोप न लगाएँ।',
});
