/**
 * Avakhada and Ghatak chakras from the Moon's sign and nakshatra. Pure table lookups — the
 * tables live in constants/avakhada.constant.ts.
 */
import {
  DASHA_ORDER,
  GHATAK,
  GRAHAS,
  NAKSHATRA_SPAN,
  NAKSHATRA_TRAITS,
  NAKSHATRAS,
  PADA_SPAN,
  PAYA_BY_MOON_HOUSE,
  SIGN_LORDS,
  SIGN_TRAITS,
  SIGNS,
  YUNJA,
} from '../constants';
import { Avakhada, Ghatak, Panchang } from '../interfaces/birth-details.interface';
import { houseFrom, nakshatraIndex, signOf } from './chart.utils';

export interface MoonInput {
  /** Sidereal longitude of the Moon. */
  moonLongitude: number;
  /** Sign in the first house, 1..12. */
  ascSign: number;
}

export function avakhada(
  { moonLongitude, ascSign }: MoonInput,
  panchang: Pick<Panchang, 'tithi' | 'yoga' | 'karana'>,
): Avakhada {
  const sign = signOf(moonLongitude);
  const signTraits = SIGN_TRAITS[sign - 1];
  const nak = nakshatraIndex(moonLongitude);
  const traits = NAKSHATRA_TRAITS[nak];
  const pada = Math.floor((moonLongitude % NAKSHATRA_SPAN) / PADA_SPAN) + 1;
  const secondHalf = moonLongitude % 30 >= 15 ? 1 : 0;

  return {
    varna: signTraits.varna,
    vashya: signTraits.vashya[secondHalf],
    yoni: traits.yoni,
    gana: traits.gana,
    nadi: traits.nadi,
    sign: SIGNS[sign - 1],
    signLord: GRAHAS[SIGN_LORDS[sign - 1]].name,
    nakshatra: NAKSHATRAS[nak],
    nakshatraLord: GRAHAS[DASHA_ORDER[nak % 9]].name,
    charan: pada,
    tithi: panchang.tithi,
    yoga: panchang.yoga,
    karana: panchang.karana,
    yunja: YUNJA.find((y) => y.nakshatras.includes(nak))!.name,
    tatva: signTraits.tatva,
    nameAlphabet: traits.syllables[pada - 1],
    paya: PAYA_BY_MOON_HOUSE[houseFrom(ascSign, sign)],
  };
}

export function ghatak(moonLongitude: number): Ghatak {
  const entry = GHATAK[signOf(moonLongitude) - 1];
  return { ...entry, moonSign: SIGNS[entry.moonSign - 1] };
}
