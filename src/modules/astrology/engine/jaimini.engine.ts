/** Jaimini chara karakas and the Karakamsha / Swamsa charts. Pure. */
import { CHARA_KARAKAS, GRAHAS, GrahaCode, SIGNS } from '../constants';
import { Jaimini } from '../interfaces/divisional.interface';
import { ChartPlacement } from '../interfaces/kundali.interface';
import { chart, formatDms, navamsaOf, signOf } from './chart.utils';

/** The seven grahas that can be chara karakas (Rahu and Ketu are left out in this scheme). */
const KARAKA_GRAHAS: GrahaCode[] = ['Su', 'Mo', 'Ma', 'Me', 'Ju', 'Ve', 'Sa'];

export function jaimini(
  grahas: { code: GrahaCode; longitude: number; retrograde: boolean }[],
): Jaimini {
  const ranked = grahas
    .filter((g) => KARAKA_GRAHAS.includes(g.code))
    .sort((a, b) => (b.longitude % 30) - (a.longitude % 30));
  const charaKarakas = ranked.map((g, i) => ({
    role: CHARA_KARAKAS[i].code,
    roleName: CHARA_KARAKAS[i].name,
    signifies: CHARA_KARAKAS[i].signifies,
    graha: g.code,
    grahaName: GRAHAS[g.code].name,
    degree: formatDms(g.longitude % 30),
  }));

  const karakamsha = navamsaOf(ranked[0].longitude);
  const d1: Omit<ChartPlacement, 'house'>[] = grahas.map((g) => ({
    code: g.code,
    sign: signOf(g.longitude),
    retrograde: g.retrograde,
  }));
  const d9 = grahas.map((g) => ({
    code: g.code,
    sign: navamsaOf(g.longitude),
    retrograde: g.retrograde,
  }));

  return {
    charaKarakas,
    karakamshaSign: SIGNS[karakamsha - 1],
    karakamsha: chart(karakamsha, d1),
    swamsa: chart(karakamsha, d9),
  };
}
