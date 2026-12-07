/**
 * Gochar: graha positions at a moment, read against a birth chart's lagna and Moon. Pure.
 */
import { GRAHA_ORDER, GRAHAS, NAKSHATRAS, SIGNS } from '../constants';
import { Transit } from '../interfaces/birth-details.interface';
import { chart, formatDms, houseFrom, nakshatraIndex, signOf } from './chart.utils';
import { grahaState, siderealLongitude } from './ephemeris.engine';
import { siderealAscendant } from './lagna.engine';
import { zoneDate } from './time.utils';

export interface TransitInput {
  profileId: string;
  birthUtcMs: number;
  latitude: number;
  longitude: number;
  timeZone: string;
  /** Moment of the transit, UTC ms. */
  atMs: number;
}

export function transitAt(input: TransitInput): Transit {
  const ascSign = signOf(siderealAscendant(input.birthUtcMs, input.latitude, input.longitude));
  const moonSign = signOf(siderealLongitude('Mo', input.birthUtcMs));

  const planets = GRAHA_ORDER.map((code) => {
    const s = grahaState(code, input.atMs);
    const sign = signOf(s.longitude);
    return {
      code,
      name: GRAHAS[code].name,
      signNumber: sign,
      sign: SIGNS[sign - 1],
      degree: formatDms(s.longitude % 30),
      nakshatra: NAKSHATRAS[nakshatraIndex(s.longitude)],
      retrograde: s.speed < 0,
      houseFromLagna: houseFrom(ascSign, sign),
      houseFromMoon: houseFrom(moonSign, sign),
    };
  });

  return {
    profileId: input.profileId,
    at: new Date(input.atMs).toISOString(),
    date: zoneDate(input.atMs, input.timeZone),
    natalLagnaSign: SIGNS[ascSign - 1],
    natalMoonSign: SIGNS[moonSign - 1],
    chart: chart(
      ascSign,
      planets.map((p) => ({ code: p.code, sign: p.signNumber, retrograde: p.retrograde })),
    ),
    planets,
  };
}
