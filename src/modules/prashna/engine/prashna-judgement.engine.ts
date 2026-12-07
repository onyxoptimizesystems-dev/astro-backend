/**
 * General judgements that need no category: the PT success scale and the querent's present
 * state. Pure — no Nest, DB or HTTP.
 */
import { GrahaCode } from '../../astrology/constants';
import { PKV_BOOK, PT_BOOK, TAJAKA_GRAHAS } from '../constants';
import { PrashnaChart, QuerentState, SuccessScale } from '../interfaces/prashna.interface';
import { QUERENT_STATE_TEXTS, SUCCESS_SCALE_TEXTS } from '../knowledge/prashna-texts.data';
import { aspectsHouse } from './house-strength.engine';
import { isBenefic } from './prashna-chart.engine';

/**
 * Occupies or aspects a house (Parashari full aspects). The success scale uses these rather than
 * the Tajaka sign aspects, which reach eight of the twelve signs and would make 100% the norm.
 */
const touches = (c: PrashnaChart, code: GrahaCode, house: number) =>
  c.grahas[code].house === house || aspectsHouse(c, code, house);

/** Moon free of affliction: not combust, not debilitated, no malefic in its sign. */
export function moonUnafflicted(c: PrashnaChart): boolean {
  const moon = c.grahas.Mo;
  const withMalefic = (['Su', 'Ma', 'Sa', 'Ra', 'Ke'] as GrahaCode[]).some(
    (g) => c.grahas[g].sign === moon.sign,
  );
  return !moon.combust && moon.dignity !== 'debilitated' && !withMalefic;
}

/** PT p.18-19 st.5-8: 25 / 50 / 75 / 100 per cent. */
export function successScale(c: PrashnaChart, lagnaLord: GrahaCode): SuccessScale {
  const lord = c.grahas[lagnaLord];
  const benefics = TAJAKA_GRAHAS.filter((g) => g !== lagnaLord && isBenefic(c, g));
  const beneficOnLagna = benefics.some((g) => touches(c, g, 1));
  const beneficOnLord = benefics.some((g) => touches(c, g, lord.house));
  const beneficsIn10 = benefics.filter((g) => c.grahas[g].house === 10).length;

  let percent = 25;
  if (touches(c, lagnaLord, 1) || (moonUnafflicted(c) && beneficOnLagna && isBenefic(c, 'Mo'))) {
    percent = 100;
  } else if (beneficOnLagna || lord.house === 10 || beneficsIn10 >= 2) {
    percent = 75;
  } else if (beneficOnLord) {
    percent = 50;
  }
  return { percent, ...SUCCESS_SCALE_TEXTS[percent], source: { book: PT_BOOK, page: 18, chapter: 'Ch. I st.5-8' } };
}

/** PKV p.177-178: how the querent stands now, from the lagna lord's dignity. */
export function querentState(c: PrashnaChart, lagnaLord: GrahaCode): QuerentState {
  const lord = c.grahas[lagnaLord];
  const key = lord.combust ? 'combust' : lord.dignity;
  return {
    planet: lagnaLord,
    dignity: lord.dignity,
    combust: lord.combust,
    ...QUERENT_STATE_TEXTS[key],
    source: { book: PKV_BOOK, page: 177 },
  };
}
