/**
 * Health panel (PKV pp.220-226, Q3): has the worst passed (malefics on the aroodha vs the lagna),
 * and the Moon-transit relief marker (the Moon reaching the 4th lord's sign, p.221).
 * Recovery itself is judged by the verdict and the seed rules. No death lines, no medicines.
 */
import { zoneDate } from '../../../astrology/engine/time.utils';
import { NATURAL_MALEFICS } from '../../constants';
import type { CategoryInsight, InsightItem } from '../../interfaces/prashna.interface';
import { moonEntersSign } from '../moon-transit.engine';
import { lordOfHouse } from '../prashna-chart.engine';
import { formatDay, InsightInput, item, signName, src } from './insight.utils';

const HEALTH_PAGES = 'Recovery (pp.220-226)';

function phase(i: InsightInput): InsightItem | null {
  const c = i.chart;
  const on = (sign: number) => NATURAL_MALEFICS.some((x) => c.grahas[x].sign === sign);
  const onAroodha = on(i.aroodha.sign);
  const onLagna = on(c.ascSign);
  if (onAroodha === onLagna) return null;
  const label = { en: 'Worst over?', hi: 'कठिन समय बीता?' };
  const s = src('PKV', undefined, HEALTH_PAGES);
  return onAroodha
    ? item('HEALTH_PHASE', label, { en: 'Likely past', hi: 'संभवतः बीत चुका' }, {
        en: 'Malefics sit on the aroodha rather than the lagna, which the book reads as the hardest part being behind.',
        hi: 'पाप ग्रह लग्न के बजाय आरूढ़ पर हैं — शास्त्र इसे कठिन समय के बीत जाने का संकेत मानता है।',
      }, s)
    : item('HEALTH_PHASE', label, { en: 'Still to ease', hi: 'अभी राहत बाकी' }, {
        en: 'Malefics sit on the lagna rather than the aroodha, which the book reads as the difficulty not yet easing. Keep following your doctor.',
        hi: 'पाप ग्रह आरूढ़ के बजाय लग्न पर हैं — शास्त्र इसे कष्ट अभी कम न होने का संकेत मानता है। डॉक्टर की सलाह मानते रहें।',
      }, s);
}

function reliefMarker(i: InsightInput): InsightItem | null {
  const c = i.chart;
  const sign = c.grahas[lordOfHouse(c, 4)].sign;
  const t = moonEntersSign(c.utcMs, sign);
  if (t === null) return null;
  const day = formatDay(zoneDate(t, c.timeZone));
  const now = t === c.utcMs;
  return item('HEALTH_RELIEF', { en: 'Relief marker', hi: 'राहत संकेत' },
    { en: now ? 'Now' : `From ${day}`, hi: now ? 'अभी' : `${day} से` }, {
      en: `The book takes the Moon's passage through ${signName(sign)} (the sign holding the 4th lord) as a time when relief tends to come.`,
      hi: `शास्त्र चंद्रमा के ${signName(sign)} राशि (चतुर्थेश की राशि) में आने को राहत मिलने का समय मानता है।`,
    }, src('PKV', 221, HEALTH_PAGES));
}

export const healthInsight = (i: InsightInput): CategoryInsight => ({
  title: 'About recovery',
  titleHi: 'स्वास्थ्य लाभ के बारे में',
  items: [phase(i), reliefMarker(i)].filter((x): x is InsightItem => !!x),
  note: `The aroodha is taken as the Moon's sign (${signName(i.aroodha.sign)}) because no sign was chosen. Always follow your doctor.`,
  noteHi: `कोई राशि नहीं चुनी गई, इसलिए आरूढ़ चंद्र राशि (${signName(i.aroodha.sign)}) मानी गई है। सदा डॉक्टर की सलाह मानें।`,
});
