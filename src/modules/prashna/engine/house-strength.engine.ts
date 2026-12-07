/**
 * House growth and loss (PKV p.231-236): a 0..100 score for the house asked about, built from
 * Parashari placements and aspects. It sets how strongly the answer holds, never whether.
 * Pure — no Nest, DB or HTTP.
 */
import { GRAHA_ORDER, GRAHAS, GrahaCode } from '../../astrology/constants';
import { houseFrom } from '../../astrology/engine/chart.utils';
import { DUSTHANAS, HOUSE_KARAKAS, HOUSE_STRENGTH as H, PARASHARI_SPECIAL_ASPECTS, PKV_BOOK } from '../constants';
import { HouseFactor, HouseScore, PrashnaChart } from '../interfaces/prashna.interface';
import { isBenefic, lordOfHouse } from './prashna-chart.engine';

const name = (c: GrahaCode) => GRAHAS[c].name;
const ordinal = (n: number) => `${n}${n === 1 ? 'st' : n === 2 ? 'nd' : n === 3 ? 'rd' : 'th'}`;
/** House counted on from another house, 1..12. */
const from = (house: number, offset: number) => ((house - 1 + offset - 1) % 12) + 1;

/** Parashari aspect: every graha aspects the 7th from itself; Ma, Ju and Sa have extra ones. */
export function aspectsHouse(c: PrashnaChart, code: GrahaCode, house: number): boolean {
  if (code === 'Ra' || code === 'Ke') return false;
  const count = houseFrom(c.grahas[code].house, house);
  return count === 7 || (PARASHARI_SPECIAL_ASPECTS[code] ?? []).includes(count);
}

const joinsOrAspects = (c: PrashnaChart, code: GrahaCode, house: number) =>
  c.grahas[code].house === house || aspectsHouse(c, code, house);

/** A graha is weak when debilitated, in an enemy's sign or combust. */
export const isWeak = (c: PrashnaChart, code: GrahaCode) => {
  const g = c.grahas[code];
  return g.dignity === 'debilitated' || g.dignity === 'enemy' || g.combust;
};
export const isStrong = (c: PrashnaChart, code: GrahaCode) => {
  const g = c.grahas[code];
  return (g.dignity === 'exalted' || g.dignity === 'own') && !g.combust;
};

export function houseStrength(c: PrashnaChart, house: number): HouseScore {
  const factors: HouseFactor[] = [];
  const add = (points: number, text: string, textHi: string) => factors.push({ text, textHi, points });
  const lord = lordOfHouse(c, house);
  const h = ordinal(house);

  if (joinsOrAspects(c, lord, house)) {
    add(H.lordJoinsOrAspects, `${name(lord)}, lord of the ${h} house, joins or aspects it.`, `भावेश ${name(lord)} भाव में है या उसे देखता है।`);
  }

  for (const code of GRAHA_ORDER) {
    if (code === lord) continue;
    const g = c.grahas[code];
    const offset = houseFrom(house, g.house);
    if (isBenefic(c, code)) {
      if (offset === 1) {
        add(H.beneficInHouse, `Benefic ${name(code)} sits in the ${h} house.`, `शुभ ग्रह ${name(code)} भाव में स्थित है।`);
      } else if (aspectsHouse(c, code, house)) {
        add(H.beneficJoinsOrAspects, `Benefic ${name(code)} aspects the ${h} house.`, `शुभ ग्रह ${name(code)} की भाव पर दृष्टि है।`);
      } else if ((H.beneficAroundHouses as readonly number[]).includes(offset)) {
        add(H.beneficAround, `Benefic ${name(code)} is ${ordinal(offset)} from the ${h} house.`, `शुभ ग्रह ${name(code)} भाव से ${offset}वें स्थान में है।`);
      }
    } else if (offset === 1) {
      add(H.maleficInHouse, `Malefic ${name(code)} sits in the ${h} house.`, `पाप ग्रह ${name(code)} भाव में स्थित है।`);
    } else if ((H.maleficAroundHouses as readonly number[]).includes(offset)) {
      add(H.maleficAround, `Malefic ${name(code)} is ${ordinal(offset)} from the ${h} house.`, `पाप ग्रह ${name(code)} भाव से ${offset}वें स्थान में है।`);
    }
  }

  const dusthanaLords = new Set(DUSTHANAS.map((d) => lordOfHouse(c, d)));
  for (const code of dusthanaLords) {
    if (code === lord) continue;
    if (joinsOrAspects(c, code, house)) {
      add(H.dusthanaLordInvolved, `${name(code)}, a lord of the 6th, 8th or 12th, touches the ${h} house.`, `६, ८ या १२ का स्वामी ${name(code)} भाव को प्रभावित करता है।`);
    }
  }

  const sides = [from(house, 2), from(house, 12)].map((s) =>
    GRAHA_ORDER.filter((g) => c.grahas[g].house === s),
  );
  if (sides.every((s) => s.length && s.every((g) => !isBenefic(c, g)))) {
    add(H.hemmedByMalefics, `The ${h} house is hemmed in by malefics on both sides.`, 'भाव दोनों ओर से पाप ग्रहों से घिरा है (पापकर्तरी)।');
  }

  if (isStrong(c, lord)) {
    add(H.lordStrong, `Its lord ${name(lord)} is strong (${c.grahas[lord].dignity}).`, `भावेश ${name(lord)} बलवान है।`);
  } else if (isWeak(c, lord)) {
    add(H.lordWeak, `Its lord ${name(lord)} is weak (${c.grahas[lord].combust ? 'combust' : c.grahas[lord].dignity}).`, `भावेश ${name(lord)} निर्बल है।`);
  }
  if (DUSTHANAS.includes(c.grahas[lord].house) && !DUSTHANAS.includes(house)) {
    add(H.lordInDusthana, `Its lord ${name(lord)} sits in the ${ordinal(c.grahas[lord].house)} house, a house of loss.`, `भावेश ${name(lord)} दुःस्थान (${c.grahas[lord].house}) में है।`);
  }
  const weakKaraka = HOUSE_KARAKAS[house].find((k) => k !== lord && isWeak(c, k));
  if (weakKaraka) {
    add(H.karakaWeak, `The house's karaka ${name(weakKaraka)} is weak.`, `भाव का कारक ${name(weakKaraka)} निर्बल है।`);
  }

  const score = Math.max(0, Math.min(100, H.base + factors.reduce((s, f) => s + f.points, 0)));
  return {
    house,
    score,
    label: score >= 65 ? 'strong' : score < 40 ? 'weak' : 'moderate',
    factors,
    source: { book: PKV_BOOK, page: 231, note: 'House growth and loss, pp. 231-236' },
  };
}
