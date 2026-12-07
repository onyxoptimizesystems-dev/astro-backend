import type { GrahaCode } from '../../astrology/constants';

/**
 * Tables for the P2 category panels (lost item, missing person, marriage, dispute).
 * Book wording is paraphrased; see the insight engines for the sources.
 */

export interface Bilingual {
  en: string;
  hi: string;
}

/** Eight directions, used by the lost-item, marriage and dispute panels. */
export const DIRECTIONS: Record<string, Bilingual> = {
  E: { en: 'East', hi: 'पूर्व' },
  SE: { en: 'South-east', hi: 'आग्नेय (दक्षिण-पूर्व)' },
  S: { en: 'South', hi: 'दक्षिण' },
  SW: { en: 'South-west', hi: 'नैऋत्य (दक्षिण-पश्चिम)' },
  W: { en: 'West', hi: 'पश्चिम' },
  NW: { en: 'North-west', hi: 'वायव्य (उत्तर-पश्चिम)' },
  N: { en: 'North', hi: 'उत्तर' },
  NE: { en: 'North-east', hi: 'ईशान (उत्तर-पूर्व)' },
};

/** Direction of each sign, 1 = Mesha … 12 = Meena (PKV, aroodha directions). */
export const SIGN_DIRECTION = ['E', 'E', 'SE', 'S', 'S', 'SW', 'W', 'W', 'NW', 'N', 'N', 'NE'];

/**
 * Lost item, PT Ch. III st.88-89: the Moon in the 1st, 10th, 7th or 4th points E, S, W or N;
 * between two angles it points to the corner between them.
 */
export const MOON_HOUSE_DIRECTION: Record<number, string> = {
  1: 'E', 12: 'SE', 11: 'SE', 10: 'S', 9: 'SW', 8: 'SW', 7: 'W', 6: 'NW', 5: 'NW', 4: 'N', 3: 'NE', 2: 'NE',
};

/** Element of each sign: fiery, earthy, airy, watery in turn from Mesha. */
export type SignElement = 'fire' | 'earth' | 'air' | 'water';
export const SIGN_ELEMENT: SignElement[] = ['fire', 'earth', 'air', 'water'];
export const elementOf = (sign: number): SignElement => SIGN_ELEMENT[(sign - 1) % 4];

/** Lost item, PT Ch. III st.108: where the item lies, from the element of the 4th sign. */
export const ELEMENT_PLACE: Record<SignElement, Bilingual> = {
  fire: { en: 'near a stove, heater or other source of heat', hi: 'चूल्हे, हीटर या किसी गर्म जगह के पास' },
  earth: { en: 'low down — on or near the floor', hi: 'नीचे — ज़मीन या फ़र्श के पास' },
  air: { en: 'high up — on a shelf or in a cupboard', hi: 'ऊँचाई पर — शेल्फ़ या अलमारी में' },
  water: { en: 'near water — bathroom, kitchen sink or tank', hi: 'पानी के पास — स्नानघर, सिंक या टंकी' },
};

/** Lost item, PT Ch. III st.109-110: a graha in the 4th names the kind of place. */
export const GRAHA_PLACE: Partial<Record<GrahaCode, Bilingual>> = {
  Su: { en: "the main room, where the head of the house sits", hi: 'मुख्य कमरा, जहाँ घर के मुखिया बैठते हैं' },
  Mo: { en: 'a bathroom or somewhere near water', hi: 'स्नानघर या पानी के पास' },
  Ma: { en: 'the kitchen or a workshop', hi: 'रसोई या कार्यशाला' },
  Me: { en: 'a study, desk, safe or dining area', hi: 'पढ़ाई की जगह, मेज़, तिजोरी या भोजन कक्ष' },
  Ju: { en: 'the prayer room or an elder’s room', hi: 'पूजा घर या किसी बड़े का कमरा' },
  Ve: { en: 'the bedroom, the bed or a dressing area', hi: 'शयनकक्ष, बिस्तर या सजने की जगह' },
  Sa: { en: 'a store room or an untidy, rarely used corner', hi: 'भंडार कक्ष या कम उपयोग वाला अव्यवस्थित कोना' },
};

/** Missing person: how fast the lagna lord moves (PKV p.415 — speed follows it). */
export const GRAHA_PACE: Record<GrahaCode, 'quick' | 'steady' | 'slow'> = {
  Mo: 'quick', Me: 'quick', Ve: 'quick', Su: 'steady', Ma: 'steady', Ju: 'slow', Sa: 'slow', Ra: 'slow', Ke: 'slow',
};

/**
 * Dispute strategy (PKV p.289, the four upayas). Bheda ("divide") is worded as clever
 * negotiation; no advice here is about harming anyone.
 */
export const STRATEGY: Record<'sama' | 'dana' | 'danda' | 'bheda', Bilingual & { name: string; nameHi: string }> = {
  sama: {
    name: 'Persuade (sama)',
    nameHi: 'समझाना (साम)',
    en: 'Talk it through calmly and appeal to goodwill.',
    hi: 'शांति से बात करें और सद्भाव की अपील करें।',
  },
  dana: {
    name: 'Offer a settlement (dana)',
    nameHi: 'समझौता प्रस्ताव (दान)',
    en: 'A fair offer or compromise is more likely to work than a fight.',
    hi: 'लड़ाई के बजाय उचित प्रस्ताव या समझौता अधिक कारगर होगा।',
  },
  danda: {
    name: 'Firm, formal action (danda)',
    nameHi: 'दृढ़ औपचारिक कदम (दंड)',
    en: 'Stand firm and use the proper formal or legal route.',
    hi: 'दृढ़ रहें और उचित औपचारिक या कानूनी रास्ता अपनाएँ।',
  },
  bheda: {
    name: 'Negotiate cleverly (bheda)',
    nameHi: 'चतुराई से बातचीत (भेद)',
    en: "Understand the other side's interests and negotiate around them.",
    hi: 'दूसरे पक्ष के हितों को समझें और उन्हीं के आधार पर बातचीत करें।',
  },
};

export const GRAHA_STRATEGY: Record<GrahaCode, keyof typeof STRATEGY> = {
  Ju: 'sama', Ve: 'sama', Mo: 'dana', Su: 'danda', Ma: 'danda', Sa: 'bheda', Me: 'bheda', Ra: 'bheda', Ke: 'bheda',
};

/** Weekday of each graha's day (Rahu and Ketu borrow Saturn's and Mars's). */
export const GRAHA_WEEKDAY: Record<GrahaCode, Bilingual> = {
  Su: { en: 'Sunday', hi: 'रविवार' },
  Mo: { en: 'Monday', hi: 'सोमवार' },
  Ma: { en: 'Tuesday', hi: 'मंगलवार' },
  Me: { en: 'Wednesday', hi: 'बुधवार' },
  Ju: { en: 'Thursday', hi: 'गुरुवार' },
  Ve: { en: 'Friday', hi: 'शुक्रवार' },
  Sa: { en: 'Saturday', hi: 'शनिवार' },
  Ra: { en: 'Saturday', hi: 'शनिवार' },
  Ke: { en: 'Tuesday', hi: 'मंगलवार' },
};

/** Ranks dignity for "the strongest planet" (A15). */
export const DIGNITY_RANK = { exalted: 5, own: 4, friendly: 3, neutral: 2, enemy: 1, debilitated: 0 } as const;

/** Moon transit timing (PKV p.221, 245, 320-321): search this many days ahead at most. */
export const MOON_TRANSIT_MAX_DAYS = 30;
