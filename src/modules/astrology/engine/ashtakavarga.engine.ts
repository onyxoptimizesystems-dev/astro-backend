/** Bhinna and Sarva Ashtakavarga from the bindu tables. Pure. */
import {
  ASHTAKAVARGA_CONTRIBUTORS,
  ASHTAKAVARGA_GRAHAS,
  AshtakavargaContributor,
  BINDU_HOUSES,
} from '../constants';
import { Ashtakavarga } from '../interfaces/divisional.interface';

/** `signs` gives the sign (1..12) of each contributor: the seven grahas and the lagna. */
export function ashtakavarga(signs: Record<AshtakavargaContributor, number>): Ashtakavarga {
  const bhinna = ASHTAKAVARGA_GRAHAS.map((graha) => {
    const prastara = ASHTAKAVARGA_CONTRIBUTORS.map((contributor) => {
      const bindus = Array<number>(12).fill(0);
      for (const house of BINDU_HOUSES[graha][contributor]) {
        bindus[(signs[contributor] - 1 + house - 1) % 12] = 1;
      }
      return { contributor, bindus };
    });
    const bindus = Array.from({ length: 12 }, (_, s) =>
      prastara.reduce((sum, row) => sum + row.bindus[s], 0),
    );
    return { graha, bindus, total: bindus.reduce((a, b) => a + b, 0), prastara };
  });
  const sarva = Array.from({ length: 12 }, (_, s) =>
    bhinna.reduce((sum, b) => sum + b.bindus[s], 0),
  );
  return { bhinna, sarva };
}
