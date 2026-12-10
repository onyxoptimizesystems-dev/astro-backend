/**
 * Builds the full Kundali (D1, Chandra, D9, dasha, yogas, doshas, panchang, avakhada, ghatak,
 * friendship, chalit, shodashvarga, karakamsha, ashtakavarga, Lal Kitab chart, Shad Bala) for
 * one birth moment and place.
 * Pure — no Nest, DB or HTTP — so scripts and tests can call it directly.
 */
import {
  GRAHA_ORDER,
  GrahaCode,
  LAL_KITAB_FIRST_SIGN,
  NAKSHATRA_SPAN,
  NAKSHATRAS,
  SHADBALA_GRAHAS,
  ShadbalaGraha,
  SIGNS,
} from '../constants';
import { Kundali, PlanetPosition } from '../interfaces/kundali.interface';
import { DOSHA_ADVICE } from '../knowledge/kundali-doshas.data';
import { KUNDALI_YOGAS, YOGA_NOTES } from '../knowledge/kundali-yogas.data';
import { avakhada, ghatak } from './avakhada.engine';
import { chart, houseFrom, navamsaOf, position, signOf, withCombustion } from './chart.utils';
import { vimshottari } from './dasha.engine';
import { dashaMeanings } from './dasha-meaning.engine';
import { findDoshas } from './dosha.engine';
import { GrahaState, grahaState, lahiriAyanamsa } from './ephemeris.engine';
import { kundaliFacts } from './kundali-facts.builder';
import { findYogas } from './yoga.engine';
import { yoginiDasha } from './yogini.engine';
import { friendship } from './friendship.engine';
import { divisionalSections } from './divisional.builder';
import { siderealAscendant, siderealMidheaven } from './lagna.engine';
import { panchangAt } from './panchang.engine';
import { PREDICTION_NOTES } from '../knowledge/kundali-areas.data';
import { houseReadings } from './house-reading.engine';
import { predictions } from './prediction.engine';
import { remedies } from './remedy.engine';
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
  const facts = kundaliFacts(planets, ascSign);
  const doshas = findDoshas(facts, input, nowMs);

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
    yogini: yoginiDasha(moon.longitude, utcMs, nowMs, input.timeZone),
    dashaMeanings: dashaMeanings(facts),
    doshas,
    yogas: findYogas(KUNDALI_YOGAS, facts),
    yogaNotes: [...YOGA_NOTES, DOSHA_ADVICE],
    predictions: predictions({
      ascSign,
      planets,
      shadbala: strength.rows,
      sarva: divisional.ashtakavarga.sarva,
      dashas,
    }),
    predictionNotes: PREDICTION_NOTES.map((n) => n.en),
    predictionNotesHi: PREDICTION_NOTES.map((n) => n.hi),
    houseReadings: houseReadings(facts),
    remedies: remedies({ facts, doshas, shadbala: strength.rows, dashas }),
  };
}
