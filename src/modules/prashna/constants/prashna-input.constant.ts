import type { GrahaCode } from '../../astrology/constants';
import type { Bilingual } from './prashna-insight.constant';

/**
 * P4 tables: the optional inputs (a chosen sign, a number, a first letter) and the overlays that
 * read them (sutra, badhaka, the week check). Book wording is paraphrased.
 */

/** Highest number the querent may pick (Uttara Kalamrita, PKV p.107): 12 signs × 9 navamsas. */
export const NUMBER_LAGNA_MAX = 108;

/**
 * First-letter lagna (PT Ch. IV st.21-24; PKV p.107, 123-124). Each Devanagari group belongs to a
 * planet; the 1st/3rd/5th letter of a group gives that planet's odd sign, the 2nd/4th its even
 * sign. Vowels go to the Sun (Leo), the ya-group to the Moon (Cancer).
 */
export interface LetterLagnaGroup {
  planet: GrahaCode;
  /** Shown above the letters in the app. */
  label: string;
  letters: string[];
  oddSign: number;
  evenSign: number;
}

export const LETTER_LAGNA_GROUPS: LetterLagnaGroup[] = [
  { planet: 'Su', label: 'Vowels (a, i, u, e, o)', letters: ['अ', 'आ', 'इ', 'ई', 'उ', 'ऊ', 'ऋ', 'ए', 'ऐ', 'ओ', 'औ'], oddSign: 5, evenSign: 5 },
  { planet: 'Ma', label: 'k, kh, g, gh', letters: ['क', 'ख', 'ग', 'घ', 'ङ'], oddSign: 1, evenSign: 8 },
  { planet: 'Ve', label: 'ch, chh, j, jh', letters: ['च', 'छ', 'ज', 'झ', 'ञ'], oddSign: 7, evenSign: 2 },
  { planet: 'Me', label: 'Hard t, th, d, dh, n', letters: ['ट', 'ठ', 'ड', 'ढ', 'ण'], oddSign: 3, evenSign: 6 },
  { planet: 'Ju', label: 'Soft t, th, d, dh, n', letters: ['त', 'थ', 'द', 'ध', 'न'], oddSign: 9, evenSign: 12 },
  { planet: 'Sa', label: 'p, ph/f, b, bh, m', letters: ['प', 'फ', 'ब', 'भ', 'म'], oddSign: 11, evenSign: 10 },
  { planet: 'Mo', label: 'y, r, l, v, sh, s, h', letters: ['य', 'र', 'ल', 'व', 'श', 'ष', 'स', 'ह'], oddSign: 4, evenSign: 4 },
];

export const LAGNA_LETTERS = LETTER_LAGNA_GROUPS.flatMap((g) => g.letters);

/** Badhaka (obstruction) house by the lagna's sign type (PKV p.270-271). */
export const BADHAKA_HOUSE: Record<'movable' | 'fixed' | 'dual', number> = { movable: 11, fixed: 9, dual: 7 };

export type SutraResult = 'clear' | 'obstacles' | 'serious';

/**
 * Houses from the aroodha (past week) or the lagna (coming week) that the week check reads, in
 * the order kept when there are too many (PKV p.118-120: the 8th first).
 */
export const WEEK_CHECK_HOUSES = [8, 6, 12, 3];
/** Rows per half (last week, coming week). */
export const WEEK_CHECK_MAX_ROWS = 3;

/** 0 = Sunday: the weekday each graha rules (Rahu Saturday, Ketu Tuesday — PKV p.119). Names: GRAHA_WEEKDAY. */
export const GRAHA_WEEKDAY_INDEX: Record<GrahaCode, number> = { Su: 0, Mo: 1, Ma: 2, Me: 3, Ju: 4, Ve: 5, Sa: 6, Ra: 6, Ke: 2 };

/** What a malefic in a week-check house may have meant on its day — mild on purpose. */
export const WEEK_TROUBLE: Partial<Record<GrahaCode, Bilingual>> = {
  Su: { en: 'friction with someone in authority', hi: 'किसी अधिकारी या बड़े से खटपट' },
  Mo: { en: 'an unsettled day, meals or plans out of order', hi: 'मन की अस्थिरता, भोजन या योजना में गड़बड़' },
  Ma: { en: 'a rushed day, a small knock or a move', hi: 'भागदौड़, छोटी चोट या स्थान बदलना' },
  Me: { en: 'a hitch in work or paperwork', hi: 'काम या काग़ज़ी कार्य में अड़चन' },
  Sa: { en: 'a tiring day with delays', hi: 'थकान और देरी' },
  Ra: { en: 'a slip, a sore foot or a muddle', hi: 'फिसलन, पैर में तकलीफ़ या उलझन' },
  Ke: { en: 'a rushed day, a small knock or a move', hi: 'भागदौड़, छोटी चोट या स्थान बदलना' },
};

/** What a benefic in a week-check house may have brought on its day. */
export const WEEK_GAIN: Partial<Record<GrahaCode, Bilingual>> = {
  Mo: { en: 'good company or good news', hi: 'अच्छी संगत या अच्छी ख़बर' },
  Me: { en: 'a useful message or deal', hi: 'काम का संदेश या सौदा' },
  Ju: { en: 'help from an elder, or money coming in', hi: 'किसी बड़े की मदद या धन आगमन' },
  Ve: { en: 'a pleasant meeting or purchase', hi: 'सुखद मुलाक़ात या ख़रीदारी' },
};
