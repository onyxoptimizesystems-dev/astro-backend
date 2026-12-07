/** Shared pieces for the category panels. Pure — no Nest, DB or HTTP. */
import { GrahaCode, SIGNS } from '../../../astrology/constants';
import type { RuleSource } from '../../../../shared/rule-engine/rule-engine.types';
import { Bilingual, PKV_BOOK, PT_BOOK } from '../../constants';
import type { Aroodha, InsightItem, NatalContext, PrashnaChart } from '../../interfaces/prashna.interface';

/** What every panel builder may read. */
export interface InsightInput {
  chart: PrashnaChart;
  aroodha: Aroodha;
  lagnaLord: GrahaCode;
  karyesha: GrahaCode;
  house: number;
  natal: NatalContext;
}

/** A source; rows without a confirmed page are flagged for expert review, like the seed rules. */
export const src = (book: 'PT' | 'PKV', page: number | undefined, chapter?: string): RuleSource => ({
  book: book === 'PT' ? PT_BOOK : PKV_BOOK,
  page,
  chapter,
  note: page ? undefined : 'Page to confirm in expert review',
});

export const item = (
  code: string,
  label: Bilingual,
  value: Bilingual,
  text: Bilingual,
  source: RuleSource,
): InsightItem => ({
  code,
  label: label.en,
  labelHi: label.hi,
  value: value.en,
  valueHi: value.hi,
  text: text.en,
  textHi: text.hi,
  source,
});

export const signName = (sign: number) => SIGNS[sign - 1];

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
/** "2026-12-09" → "9 Dec 2026". */
export function formatDay(isoDate: string): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  return `${d} ${MONTHS[m - 1]} ${y}`;
}

/** Drekkana (third of a sign) sign: 0–10° own sign, 10–20° the 5th, 20–30° the 9th. */
export const drekkanaSign = (sign: number, degree: number) => ((sign - 1 + Math.floor(degree / 10) * 4) % 12) + 1;

/** 1 → "1st", 2 → "2nd", 11 → "11th". */
export const ordinal = (n: number) =>
  `${n}${n % 100 >= 11 && n % 100 <= 13 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] ?? 'th'}`;
