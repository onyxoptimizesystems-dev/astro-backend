/**
 * Panchadha maitri (five-fold friendship) of the seven grahas: natural friendship from the
 * classical table, temporary friendship from this chart, and the two combined. Pure.
 */
import { GRAHAS, GrahaCode, TEMPORARY_FRIEND_HOUSES } from '../constants';
import { Friendship, Relation } from '../interfaces/birth-details.interface';
import { houseFrom } from './chart.utils';

/** Rahu and Ketu have no friendship table in Parashari astrology. */
export const FRIENDSHIP_GRAHAS: GrahaCode[] = ['Su', 'Mo', 'Ma', 'Me', 'Ju', 'Ve', 'Sa'];

/** Natural (+1 / 0 / −1) plus temporary (+1 / −1) → one of five grades. */
const COMPOUND: Record<number, Relation> = {
  2: 'great-friend',
  1: 'friend',
  0: 'neutral',
  [-1]: 'enemy',
  [-2]: 'great-enemy',
};

const naturalScore = (a: GrahaCode, b: GrahaCode) =>
  GRAHAS[a].friends.includes(b) ? 1 : GRAHAS[a].enemies.includes(b) ? -1 : 0;

const temporaryScore = (signA: number, signB: number) =>
  TEMPORARY_FRIEND_HOUSES.includes(houseFrom(signA, signB)) ? 1 : -1;

const NATURAL: Record<number, Relation> = { 1: 'friend', 0: 'neutral', [-1]: 'enemy' };

/** `signs` gives each graha's sign (1..12) in the birth chart. */
export function friendship(signs: Record<GrahaCode, number>): Friendship {
  const grid = (cell: (a: GrahaCode, b: GrahaCode) => Relation) =>
    FRIENDSHIP_GRAHAS.map((a) => FRIENDSHIP_GRAHAS.map((b) => (a === b ? null : cell(a, b))));

  return {
    grahas: FRIENDSHIP_GRAHAS,
    natural: grid((a, b) => NATURAL[naturalScore(a, b)]),
    temporary: grid((a, b) => NATURAL[temporaryScore(signs[a], signs[b])]),
    compound: grid((a, b) => COMPOUND[naturalScore(a, b) + temporaryScore(signs[a], signs[b])]),
  };
}
