/**
 * Raj yoga charts (P5b). Source: "Arun Sanhita – Lal Kitab", AS p351: a table of planets by house.
 * 25 of the book's 26 rows are used. Owner's decisions, 12 Dec 2026:
 * - Row 1: the misprinted planet in house 10 is the Moon, as in the same pair in rows 2 and 3.
 * - Row 24: prints Saturn in houses 1 and 5 and no Venus; house 5 is read as Venus (श → शु).
 * - Row 18: left out. It prints the Sun in houses 8 and 12 and no Jupiter; which is wrong is a guess.
 */
import type { GrahaCode } from '../constants';

export interface LkRajYogaRow {
  /** Row number in the book's table. */
  no: number;
  place: Partial<Record<GrahaCode, number>>;
  /** Houses that must hold every other planet (the rows marked "अ"). */
  rest?: number[];
}

export const LK_RAJ_YOGA_SOURCE = 'AS p351';

export const LK_RAJ_YOGAS: LkRajYogaRow[] = [
  { no: 1, place: { Me: 1, Ve: 1, Su: 2, Mo: 10, Ju: 10, Ma: 11 } },
  { no: 2, place: { Me: 1, Ve: 1, Mo: 4, Ju: 4, Ma: 5, Su: 12 } },
  { no: 3, place: { Me: 1, Mo: 4, Ju: 4, Ma: 5, Sa: 5 } },
  { no: 4, place: { Su: 1, Ju: 4, Sa: 7, Ma: 10 } },
  { no: 5, place: { Ju: 1, Sa: 4, Ma: 7, Su: 10 } },
  { no: 6, place: { Sa: 1, Ma: 4, Su: 7, Ju: 10 } },
  { no: 7, place: { Ma: 1, Su: 4, Ju: 7, Sa: 10 } },
  { no: 8, place: { Su: 1, Mo: 2, Me: 3, Ju: 5, Ve: 7, Ma: 8, Sa: 11 } },
  { no: 9, place: { Mo: 1, Ju: 2, Me: 11, Sa: 11, Su: 11, Ma: 11 } },
  { no: 10, place: { Ma: 1, Sa: 1, Su: 12, Mo: 12 } },
  { no: 11, place: { Mo: 1, Ma: 1, Sa: 1, Su: 12 } },
  { no: 12, place: { Su: 1, Mo: 7, Sa: 7, Ju: 9 } },
  { no: 13, place: { Mo: 1, Su: 4, Ju: 7, Sa: 10 } },
  { no: 14, place: { Sa: 1, Mo: 3, Ma: 6, Me: 9, Ju: 12 } },
  { no: 15, place: { Mo: 1, Su: 6, Ma: 11, Sa: 12 } },
  { no: 16, place: { Ma: 1, Ju: 4, Su: 5, Me: 6, Sa: 11, Mo: 12 } },
  { no: 17, place: { Ju: 1, Su: 10, Mo: 11, Me: 11, Sa: 11 } },
  { no: 19, place: { Me: 1, Ma: 5, Sa: 5, Mo: 7, Ju: 7, Ve: 10 } },
  { no: 20, place: { Mo: 1, Su: 1, Ju: 9, Ma: 10, Sa: 11 } },
  { no: 21, place: { Sa: 1, Su: 3, Ve: 4, Mo: 9, Ju: 11 } },
  { no: 22, place: { Me: 1, Sa: 9, Ju: 9 }, rest: [2, 3, 6, 10, 11] },
  { no: 23, place: { Sa: 1, Ju: 4, Mo: 10, Su: 10, Ma: 11, Me: 11, Ve: 11 } },
  { no: 24, place: { Sa: 1, Ma: 1, Mo: 3, Ju: 4, Ve: 5, Su: 6, Me: 7 } },
  { no: 25, place: { Ju: 1, Ma: 2, Me: 2, Su: 3, Ve: 3, Mo: 6, Sa: 7 } },
  { no: 26, place: { Ju: 1, Me: 1, Ve: 1, Sa: 4, Su: 6 } },
];
