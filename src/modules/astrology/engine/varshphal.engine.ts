/**
 * Tajika Varshphal: the sidereal solar return for a year, its chart at the birthplace, the
 * Muntha and the five office-bearers. Pure — no Nest, DB or HTTP.
 */
import {
  GRAHA_ORDER,
  GRAHAS,
  GrahaCode,
  SIGN_LORDS,
  SIGNS,
  TRI_RASHI_LORDS,
  VARSHPHAL,
  VARSHPHAL_NOTES,
} from '../constants';
import { Varshphal, VarshphalOfficer } from '../interfaces/varshphal.interface';
import { chart, houseFrom, position, signOf, withCombustion } from './chart.utils';
import { grahaState, norm180, norm360, siderealLongitude } from './ephemeris.engine';
import { siderealAscendant } from './lagna.engine';
import { DAY_MS, zoneDate, zoneTime } from './time.utils';

export interface VarshphalInput {
  profileId: string;
  name: string;
  birthUtcMs: number;
  latitude: number;
  longitude: number;
  timeZone: string;
}

const birthYear = (ms: number) => new Date(ms).getUTCFullYear();

/** Instant in `year` when the sidereal Sun returns to its birth longitude. */
export function solarReturn(birthUtcMs: number, year: number): number {
  const target = siderealLongitude('Su', birthUtcMs);
  const birth = new Date(birthUtcMs);
  birth.setUTCFullYear(year);
  let t = birth.getTime();
  for (let i = 0; i < VARSHPHAL.iterations; i++) {
    t += (norm180(target - siderealLongitude('Su', t)) / VARSHPHAL.sunDailyMotion) * DAY_MS;
  }
  return t;
}

/** The varsha running at `atMs`: the year of the last solar return at or before it. */
export function currentVarshaYear(birthUtcMs: number, atMs: number): number {
  const y = new Date(atMs).getUTCFullYear();
  return solarReturn(birthUtcMs, y) <= atMs ? y : y - 1;
}

const lordOf = (sign: number) => SIGN_LORDS[sign - 1];

export function varshphal(input: VarshphalInput, year: number): Varshphal {
  const at = solarReturn(input.birthUtcMs, year);
  const age = year - birthYear(input.birthUtcMs);
  const natalLagna = signOf(siderealAscendant(input.birthUtcMs, input.latitude, input.longitude));
  const ascLon = siderealAscendant(at, input.latitude, input.longitude);
  const ascSign = signOf(ascLon);
  const states = GRAHA_ORDER.map((c) => grahaState(c, at));
  const sign = (c: GrahaCode) => signOf(states.find((s) => s.code === c)!.longitude);
  const sunLon = states.find((s) => s.code === 'Su')!.longitude;
  // The Sun is on the ecliptic, so it is up when it lies between the descendant and the
  // ascendant going through the MC (houses 7..12).
  const dayReturn = norm360(sunLon - ascLon) > 180;

  const munthaSign = ((natalLagna - 1 + age) % 12) + 1;
  const office = (role: string, graha: GrahaCode, basis: string): VarshphalOfficer => ({
    role,
    graha,
    grahaName: GRAHAS[graha].name,
    basis,
  });
  const dinRatriSign = dayReturn ? sign('Su') : sign('Mo');

  const planets = withCombustion([
    position('As', ascLon, ascSign, false),
    ...states.map((s) => position(s.code, s.longitude, ascSign, s.speed < 0)),
  ]);

  return {
    profileId: input.profileId,
    name: input.name,
    year,
    age,
    pravesh: new Date(at).toISOString(),
    praveshLocal: `${zoneDate(at, input.timeZone)} ${zoneTime(at, input.timeZone)}`,
    dayReturn,
    lagnaSign: SIGNS[ascSign - 1],
    muntha: {
      signNumber: munthaSign,
      sign: SIGNS[munthaSign - 1],
      house: houseFrom(ascSign, munthaSign),
      lord: lordOf(munthaSign),
      lordName: GRAHAS[lordOf(munthaSign)].name,
    },
    planets,
    chart: chart(
      ascSign,
      planets
        .filter((p) => p.code !== 'As')
        .map((p) => ({ code: p.code, sign: p.signNumber, retrograde: p.retrograde })),
    ),
    officers: [
      office('Muntha lord', lordOf(munthaSign), `Lord of ${SIGNS[munthaSign - 1]}`),
      office('Birth lagna lord', lordOf(natalLagna), `Lord of ${SIGNS[natalLagna - 1]}`),
      office('Year lagna lord', lordOf(ascSign), `Lord of ${SIGNS[ascSign - 1]}`),
      office(
        'Tri-rashi lord',
        TRI_RASHI_LORDS[dayReturn ? 'day' : 'night'][ascSign - 1],
        `${SIGNS[ascSign - 1]} lagna, ${dayReturn ? 'day' : 'night'} return`,
      ),
      office(
        dayReturn ? 'Din lord' : 'Ratri lord',
        lordOf(dinRatriSign),
        `Lord of the ${dayReturn ? 'Sun' : 'Moon'}'s sign, ${SIGNS[dinRatriSign - 1]}`,
      ),
    ],
    notes: VARSHPHAL_NOTES,
  };
}
