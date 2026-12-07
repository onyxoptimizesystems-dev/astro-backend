/**
 * Phase 3 sections of the Kundali: Bhava Chalit, Shodashvarga, Jaimini karakas with
 * Karakamsha / Swamsa, and Ashtakavarga. Pure.
 */
import { AshtakavargaContributor, GrahaCode, VARGAS } from '../constants';
import { Kundali } from '../interfaces/kundali.interface';
import { ashtakavarga } from './ashtakavarga.engine';
import { bhavas, chalitChart } from './bhava.engine';
import { chart, signOf } from './chart.utils';
import { jaimini } from './jaimini.engine';
import { vargaSign } from './varga.engine';

export interface DivisionalInput {
  /** Sidereal lagna and MC, degrees. */
  ascendant: number;
  midheaven: number;
  grahas: { code: GrahaCode; longitude: number; retrograde: boolean }[];
}

export type DivisionalSections = Pick<
  Kundali,
  'bhavas' | 'chalit' | 'vargas' | 'jaimini' | 'ashtakavarga'
>;

export function divisionalSections({
  ascendant,
  midheaven,
  grahas,
}: DivisionalInput): DivisionalSections {
  const houses = bhavas(ascendant, midheaven);

  const vargas = VARGAS.map((v) => ({
    code: v.code,
    name: v.name,
    signifies: v.signifies,
    chart: chart(
      vargaSign(v, ascendant),
      grahas.map((g) => ({
        code: g.code,
        sign: vargaSign(v, g.longitude),
        retrograde: g.retrograde,
      })),
    ),
  }));

  const signs = Object.fromEntries([
    ['As', signOf(ascendant)],
    ...grahas.map((g) => [g.code, signOf(g.longitude)]),
  ]) as Record<AshtakavargaContributor, number>;

  return {
    bhavas: houses,
    chalit: chalitChart(houses, grahas),
    vargas,
    jaimini: jaimini(grahas),
    ashtakavarga: ashtakavarga(signs),
  };
}
