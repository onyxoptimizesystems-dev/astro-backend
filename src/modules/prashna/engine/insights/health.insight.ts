/**
 * Health panel (PKV): the aroodha check (a malefic in the aroodha sign confirms the illness; with
 * none, illness is not to be predicted — p.170) and the Moon-transit relief marker (the Moon
 * reaching the 4th lord's sign, p.221). Recovery itself is judged by the verdict and the seed
 * rules. No death lines, no medicines.
 */
import { zoneDate } from '../../../astrology/engine/time.utils';
import { NATURAL_MALEFICS } from '../../constants';
import type { CategoryInsight, InsightItem } from '../../interfaces/prashna.interface';
import { moonEntersSign } from '../moon-transit.engine';
import { lordOfHouse } from '../prashna-chart.engine';
import { formatDay, InsightInput, item, signName, src } from './insight.utils';

const HEALTH_PAGES = 'Recovery (pp.220-226)';

/** PKV p.170: a malefic in the aroodha sign confirms the illness; with none, do not predict illness. */
function aroodhaCheck(i: InsightInput): InsightItem {
  const c = i.chart;
  const malefic = NATURAL_MALEFICS.some((x) => c.grahas[x].sign === i.aroodha.sign);
  const label = { en: 'Aroodha check', hi: 'आरूढ़ जाँच' };
  const s = src('PKV', 170, 'Aroodha and illness');
  return malefic
    ? item('HEALTH_AROODHA', label, { en: 'Illness indicated', hi: 'रोग का संकेत' }, {
        en: 'A malefic sits in the aroodha sign, which the book reads as confirming the illness. Keep following your doctor.',
        hi: 'आरूढ़ राशि में पाप ग्रह है, जिसे शास्त्र रोग की पुष्टि मानता है। डॉक्टर की सलाह मानते रहें।',
      }, s)
    : item('HEALTH_AROODHA', label, { en: 'No illness shown', hi: 'रोग का संकेत नहीं' }, {
        en: 'No malefic sits in the aroodha sign, and the book says not to predict illness from the chart then. See your doctor for any symptoms.',
        hi: 'आरूढ़ राशि में कोई पाप ग्रह नहीं है; तब शास्त्र कुंडली से रोग न बताने को कहता है। किसी लक्षण के लिए डॉक्टर से मिलें।',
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
  items: [aroodhaCheck(i), reliefMarker(i)].filter((x): x is InsightItem => !!x),
  note:
    i.aroodha.source === 'chosen'
      ? `The aroodha is the sign you chose (${signName(i.aroodha.sign)}). Always follow your doctor.`
      : `The aroodha is taken as the Moon's sign (${signName(i.aroodha.sign)}) because no sign was chosen. Always follow your doctor.`,
  noteHi:
    i.aroodha.source === 'chosen'
      ? `आरूढ़ आपकी चुनी राशि (${signName(i.aroodha.sign)}) है। सदा डॉक्टर की सलाह मानें।`
      : `कोई राशि नहीं चुनी गई, इसलिए आरूढ़ चंद्र राशि (${signName(i.aroodha.sign)}) मानी गई है। सदा डॉक्टर की सलाह मानें।`,
});
