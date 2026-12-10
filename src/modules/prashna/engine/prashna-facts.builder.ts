/**
 * Flat facts the json-logic Prashna rules read (seeds/prashna-rules.seed.ts). Add a fact here
 * only when no existing fact can express a rule. Pure — no Nest, DB or HTTP.
 */
import { GRAHA_ORDER, GrahaCode, SIGN_LORDS } from '../../astrology/constants';
import { navamsaOf } from '../../astrology/engine/chart.utils';
import { DUSTHANAS, KENDRAS, SIRSHODAYA_SIGNS, WATER_SIGNS } from '../constants';
import {
  Aroodha,
  HouseScore,
  NatalContext,
  PrashnaChart,
  SuccessScale,
  TajakaYoga,
} from '../interfaces/prashna.interface';
import { houseFromAroodha } from './aroodha.engine';
import { aspectsHouse, isStrong, isWeak } from './house-strength.engine';
import { isBenefic, lagnaPace, lordOfHouse, signFacing, signType } from './prashna-chart.engine';
import { moonUnafflicted } from './prashna-judgement.engine';
import { badhakaOf, lordsSutra, nakshatraSutra } from './prashna-overlay.engine';

const HOUSES = Array.from({ length: 12 }, (_, i) => i + 1);
const byHouse = <T>(fn: (house: number) => T) => Object.fromEntries(HOUSES.map((h) => [String(h), fn(h)]));
const byGraha = <T>(fn: (code: GrahaCode) => T) =>
  Object.fromEntries(GRAHA_ORDER.map((x) => [x, fn(x)])) as Record<GrahaCode, T>;

/** Two grahas are linked when they exchange signs, share a sign or one aspects the other (PKV p.315). */
function linked(c: PrashnaChart, a: GrahaCode, b: GrahaCode): boolean {
  const A = c.grahas[a];
  const B = c.grahas[b];
  const exchange = SIGN_LORDS[A.sign - 1] === b && SIGN_LORDS[B.sign - 1] === a;
  return exchange || A.sign === B.sign || aspectsHouse(c, a, B.house) || aspectsHouse(c, b, A.house);
}

/** PKV p.392: the querent's birth sign holding Saturn, Rahu, Ketu or Gulika, or its lord in the 7th. */
function natalFacts(c: PrashnaChart, natal: NatalContext) {
  const sign = natal.moonSign;
  if (sign === null) return { natalSign: null, natalSignAfflicted: null, natalLordIn7: null };
  const afflicted =
    (['Sa', 'Ra', 'Ke'] as GrahaCode[]).some((x) => c.grahas[x].sign === sign) || c.gulika?.sign === sign;
  return {
    natalSign: sign,
    natalSignAfflicted: afflicted,
    natalLordIn7: c.grahas[SIGN_LORDS[sign - 1]].house === 7,
  };
}

export interface FactsInput {
  chart: PrashnaChart;
  categoryId: string;
  house: number;
  lagnaLord: GrahaCode;
  karyesha: GrahaCode;
  yogas: TajakaYoga[];
  houseScore: HouseScore;
  success: SuccessScale;
  aroodha: Aroodha;
  natal: NatalContext;
}

export function prashnaFacts(i: FactsInput): Record<string, unknown> {
  const c = i.chart;
  const g = c.grahas;
  const inHouse = (house: number, benefic: boolean) =>
    GRAHA_ORDER.filter((x) => g[x].house === house && isBenefic(c, x) === benefic).length;
  const inKendras = (benefic: boolean) =>
    GRAHA_ORDER.filter((x) => KENDRAS.includes(g[x].house) && isBenefic(c, x) === benefic).length;
  const L = g[i.lagnaLord];
  const K = g[i.karyesha];
  const link = i.yogas.find((y) => ['ITHASALA', 'POORNA_ITHASALA', 'EASARAPHA'].includes(y.code));
  /** A benefic (or malefic) joins or aspects the house. */
  const touchedBy = (house: number, benefic: boolean) =>
    GRAHA_ORDER.some((y) => isBenefic(c, y) === benefic && (g[y].house === house || aspectsHouse(c, y, house)));
  const badhaka = badhakaOf(c);
  const chosen = i.aroodha.source === 'chosen';
  const grahaTouchedBy = (x: GrahaCode, benefic: boolean) =>
    GRAHA_ORDER.some(
      (y) => y !== x && isBenefic(c, y) === benefic && (g[y].house === g[x].house || aspectsHouse(c, y, g[x].house)),
    );

  return {
    category: i.categoryId,
    house: i.house,
    lagnaSign: c.ascSign,
    lagnaSignType: signType(c.ascSign),
    /** PT Ch. III st.17-18: movable or fixed, a dual lagna split at 15° (missing-person rules only). */
    lagnaPace: lagnaPace(c),
    lagnaSirshodaya: SIRSHODAYA_SIGNS.includes(c.ascSign),
    lagnaFacing: signFacing(g.Su.sign, c.ascSign),
    lagnaLord: i.lagnaLord,
    lagnaLordHouse: L.house,
    lagnaLordDignity: L.dignity,
    lagnaLordCombust: L.combust,
    lagnaLordRetro: L.retrograde,
    lagnaLordInDusthana: DUSTHANAS.includes(L.house),
    lagnaLordDispositorHouse: g[SIGN_LORDS[L.sign - 1]].house,
    karyesha: i.karyesha,
    karyeshaHouse: K.house,
    karyeshaDignity: K.dignity,
    karyeshaCombust: K.combust,
    karyeshaRetro: K.retrograde,
    karyeshaInDusthana: DUSTHANAS.includes(K.house),
    sameLord: i.lagnaLord === i.karyesha,
    moonHouse: g.Mo.house,
    moonWaxing: c.moonWaxing,
    moonUnafflicted: moonUnafflicted(c),
    moonDignity: g.Mo.dignity,
    beneficsInLagna: inHouse(1, true),
    maleficsInLagna: inHouse(1, false),
    beneficsInHouse: inHouse(i.house, true),
    maleficsInHouse: inHouse(i.house, false),
    beneficsInKendras: inKendras(true),
    maleficsInKendras: inKendras(false),
    yogas: i.yogas.map((y) => y.code),
    linkAspect: link?.aspect ?? null,
    houseScore: i.houseScore.score,
    successPercent: i.success.percent,
    hora: c.hora,
    /** House of each graha, e.g. h.Sa. */
    h: byGraha((x) => g[x].house),
    /** Sign of each graha, e.g. s.Ve. */
    s: byGraha((x) => g[x].sign),
    moonSignType: signType(g.Mo.sign),
    lagnaNavamsaSignType: signType(navamsaOf(c.ascendant)),
    /** House of the lord of each house, e.g. lordHouse.10. */
    lordHouse: byHouse((house) => g[lordOfHouse(c, house)].house),
    /** Benefic and malefic counts in each house, e.g. bh.7, mh.4. */
    bh: byHouse((house) => inHouse(house, true)),
    mh: byHouse((house) => inHouse(house, false)),
    /** Grahas aspecting each graha (Parashari), e.g. aspectedBy.Me. */
    aspectedBy: byGraha((x) => GRAHA_ORDER.filter((y) => y !== x && aspectsHouse(c, y, g[x].house))),
    lordsLinked: i.lagnaLord !== i.karyesha && linked(c, i.lagnaLord, i.karyesha),
    lagnaLordVenusLinked: i.lagnaLord !== 'Ve' && linked(c, i.lagnaLord, 'Ve'),
    /** Aroodha (the Moon's sign until the user can choose one). */
    aroodhaSign: i.aroodha.sign,
    aroodhaSignType: signType(i.aroodha.sign),
    aroodhaFacing: signFacing(g.Su.sign, i.aroodha.sign),
    /** House of each graha counted from the aroodha, e.g. hA.Ve. */
    hA: byGraha((x) => houseFromAroodha(i.aroodha, g[x].sign)),
    /** House from the aroodha of the lord of each house, e.g. lordHA.10. */
    lordHA: byHouse((house) => houseFromAroodha(i.aroodha, g[lordOfHouse(c, house)].sign)),
    /** P3. Strength of each graha (PKV: exalted/own and not combust = strong). */
    strong: byGraha((x) => isStrong(c, x)),
    weak: byGraha((x) => isWeak(c, x)),
    /** Houses each graha aspects (Parashari), e.g. aspH.Ju includes 5. */
    aspH: byGraha((x) => HOUSES.filter((h) => aspectsHouse(c, x, h))),
    /** A benefic / malefic joins or aspects each house, e.g. beneficOn.1. */
    beneficOn: byHouse((house) => touchedBy(house, true)),
    maleficOn: byHouse((house) => touchedBy(house, false)),
    /** A benefic / malefic joins or aspects each graha, e.g. withBenefic.Mo. */
    withBenefic: byGraha((x) => grahaTouchedBy(x, true)),
    withMalefic: byGraha((x) => grahaTouchedBy(x, false)),
    lagnaLordStrong: isStrong(c, i.lagnaLord),
    lagnaLordWeak: isWeak(c, i.lagnaLord),
    lagnaLordSignType: signType(L.sign),
    lagnaLordWithBenefic: grahaTouchedBy(i.lagnaLord, true),
    lagnaLordWithMalefic: grahaTouchedBy(i.lagnaLord, false),
    /** Strength of the lord of each house, e.g. lordStrong.5, lordWeak.5. */
    lordStrong: byHouse((house) => isStrong(c, lordOfHouse(c, house))),
    lordWeak: byHouse((house) => isWeak(c, lordOfHouse(c, house))),
    /** Sign in each house, e.g. houseSign.11. */
    houseSign: byHouse((house) => ((c.ascSign - 1 + house - 1) % 12) + 1),
    /** Count from the lagna lord to the lord of each house (1..12): 3/11 = sextile, 5/9 = trine. */
    lordFromLagnaLord: byHouse((house) => ((g[lordOfHouse(c, house)].house - L.house + 12) % 12) + 1),
    /** A strong graha occupies each house, e.g. strongIn.11. */
    strongIn: byHouse((house) => GRAHA_ORDER.some((x) => g[x].house === house && isStrong(c, x))),
    /** P4. The user chose the aroodha (otherwise it is the Moon's sign). */
    aroodhaChosen: chosen,
    /** Adhipa sutra (lagna lord vs aroodha lord) — only for a chosen aroodha. */
    sutraLords: chosen ? lordsSutra(i.lagnaLord, SIGN_LORDS[i.aroodha.sign - 1]) : null,
    /** Nakshatra sutra (lagna nakshatra to the birth nakshatra) — only with a birth profile. */
    sutraNakshatra: i.natal.moonNakshatra === null ? null : nakshatraSutra(c.ascendant, i.natal.moonNakshatra),
    badhakaHouse: badhaka.house,
    badhakaLord: badhaka.lord,
    badhakaOnLagna: badhaka.onLagna,
    /** P5 (water under the plot): watery signs as PKV p.402 counts them. */
    lagnaWatery: WATER_SIGNS.includes(c.ascSign),
    lagnaLordWatery: WATER_SIGNS.includes(L.sign),
    ...natalFacts(c, i.natal),
  };
}
