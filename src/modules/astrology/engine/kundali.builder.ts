/**
 * Builds the full Kundali (D1, Chandra, D9, dasha, doshas, panchang, avakhada, ghatak,
 * friendship, chalit, shodashvarga, karakamsha, ashtakavarga, Lal Kitab chart, Shad Bala) for
 * one birth moment and place.
 * Pure — no Nest, DB or HTTP — so scripts and tests can call it directly.
 */
import {
  GRAHA_ORDER,
  GrahaCode,
  LAL_KITAB_FIRST_SIGN,
  MANGLIK_HOUSES,
  NAKSHATRA_SPAN,
  NAKSHATRAS,
  PREDICTION_NOTES,
  SHADBALA_GRAHAS,
  ShadbalaGraha,
  SIGNS,
} from '../constants';
import { Dosha, Kundali, PlanetPosition } from '../interfaces/kundali.interface';
import { avakhada, ghatak } from './avakhada.engine';
import { chart, houseFrom, navamsaOf, position, signOf, withCombustion } from './chart.utils';
import { vimshottari } from './dasha.engine';
import { GrahaState, grahaState, lahiriAyanamsa, norm360 } from './ephemeris.engine';
import { friendship } from './friendship.engine';
import { divisionalSections } from './divisional.builder';
import { siderealAscendant, siderealMidheaven } from './lagna.engine';
import { panchangAt } from './panchang.engine';
import { predictions } from './prediction.engine';
import { shadbala } from './shadbala.engine';

export interface BirthInput {
  profileId: string;
  name: string;
  /** Birth instant, UTC ms. */
  utcMs: number;
  latitude: number;
  longitude: number;
  timeZone: string;
}

function doshas(byCode: Map<GrahaCode, GrahaState>, ascSign: number, nowMs: number): Dosha[] {
  const sign = (c: GrahaCode) => signOf(byCode.get(c)!.longitude);
  const moonSign = sign('Mo');

  const marsFromLagna = houseFrom(ascSign, sign('Ma'));
  const marsFromMoon = houseFrom(moonSign, sign('Ma'));
  const manglik = MANGLIK_HOUSES.includes(marsFromLagna);
  const manglikNote =
    `Mars in house ${marsFromLagna} from the lagna and ${marsFromMoon} from the Moon` +
    (manglik
      ? ' — Manglik.'
      : MANGLIK_HOUSES.includes(marsFromMoon)
        ? ' — mild (from the Moon only).'
        : ' — not Manglik.');

  const rahu = byCode.get('Ra')!.longitude;
  const sides = (['Su', 'Mo', 'Ma', 'Me', 'Ju', 'Ve', 'Sa'] as GrahaCode[]).map(
    (c) => norm360(byCode.get(c)!.longitude - rahu) < 180,
  );
  const kaalSarp = sides.every(Boolean) || sides.every((s) => !s);

  const saturnNow = signOf(grahaState('Sa', nowMs).longitude);
  const fromMoon = houseFrom(moonSign, saturnNow);
  const phase = {
    12: 'rising (first) phase',
    1: 'peak (second) phase',
    2: 'setting (third) phase',
  }[fromMoon];

  return [
    { name: 'Manglik', present: manglik, note: manglikNote },
    {
      name: 'Kaal Sarp',
      present: kaalSarp,
      note: kaalSarp
        ? 'All seven grahas sit on one side of the Rahu–Ketu axis.'
        : 'Grahas fall on both sides of the Rahu–Ketu axis.',
    },
    {
      name: 'Sade Sati',
      present: !!phase,
      note: phase
        ? `Saturn now transits ${SIGNS[saturnNow - 1]}, house ${fromMoon} from the Moon — ${phase}.`
        : `Saturn now transits ${SIGNS[saturnNow - 1]}, house ${fromMoon} from the Moon — not in Sade Sati.`,
    },
  ];
}

export function buildKundali(input: BirthInput, nowMs = Date.now()): Kundali {
  const { utcMs } = input;
  const states = GRAHA_ORDER.map((c) => grahaState(c, utcMs));
  const byCode = new Map(states.map((s) => [s.code, s]));
  const ascLon = siderealAscendant(utcMs, input.latitude, input.longitude);
  const ascSign = signOf(ascLon);
  const moon = byCode.get('Mo')!;

  const planets: PlanetPosition[] = withCombustion([
    position('As', ascLon, ascSign, false),
    ...states.map((s) => position(s.code, s.longitude, ascSign, s.speed < 0)),
  ]);
  const grahas = planets.filter((p) => p.code !== 'As');
  const d1 = grahas.map((p) => ({ code: p.code, sign: p.signNumber, retrograde: p.retrograde }));
  const d9 = grahas.map((p) => ({ code: p.code, sign: p.navamsaSign, retrograde: p.retrograde }));
  const moonSign = signOf(moon.longitude);
  const panchang = panchangAt(input);
  const signs = Object.fromEntries(states.map((st) => [st.code, signOf(st.longitude)])) as Record<
    GrahaCode,
    number
  >;
  const grahaFriendship = friendship(signs);
  const midheaven = siderealMidheaven(utcMs, input.longitude);
  const divisional = divisionalSections({
    ascendant: ascLon,
    midheaven,
    grahas: states.map((st) => ({
      code: st.code,
      longitude: st.longitude,
      retrograde: st.speed < 0,
    })),
  });

  const strength = shadbala({
    ...input,
    ascendant: ascLon,
    midheaven,
    grahas: states.filter((st): st is GrahaState & { code: ShadbalaGraha } =>
      SHADBALA_GRAHAS.includes(st.code as ShadbalaGraha),
    ),
    bhavas: divisional.bhavas,
    friendship: grahaFriendship,
  });
  const dashas = vimshottari(moon.longitude, utcMs, nowMs, input.timeZone);

  return {
    profileId: input.profileId,
    name: input.name,
    lagnaSign: SIGNS[ascSign - 1],
    moonSign: SIGNS[moonSign - 1],
    nakshatra: NAKSHATRAS[Math.floor(moon.longitude / NAKSHATRA_SPAN)],
    ayanamsa: Math.round(lahiriAyanamsa(utcMs) * 1e6) / 1e6,
    planets,
    charts: {
      lagna: chart(ascSign, d1),
      moon: chart(moonSign, d1),
      navamsa: chart(navamsaOf(ascLon), d9),
      lalKitab: chart(LAL_KITAB_FIRST_SIGN, d1),
    },
    panchang,
    avakhada: avakhada({ moonLongitude: moon.longitude, ascSign }, panchang),
    ghatak: ghatak(moon.longitude),
    friendship: grahaFriendship,
    ...divisional,
    shadbala: strength,
    dashas,
    doshas: doshas(byCode, ascSign, nowMs),
    predictions: predictions({
      ascSign,
      planets,
      shadbala: strength.rows,
      sarva: divisional.ashtakavarga.sarva,
      dashas,
    }),
    predictionNotes: PREDICTION_NOTES,
  };
}
