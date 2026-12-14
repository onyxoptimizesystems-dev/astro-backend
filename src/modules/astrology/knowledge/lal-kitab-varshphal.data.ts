/**
 * Lal Kitab varshphal (yearly chart) tables. Source: "Arun Sanhita – Lal Kitab" (AS).
 * Book content paraphrased in our own words; harsh lines softened.
 */
import type { GrahaCode } from '../constants';

/**
 * 120-year varshphal table (AS p71–73). Row = year of life (1–120); value N in column K means
 * a planet in birth house K sits in house N of that year's chart.
 * Row 72: the book prints "… 3 1 11 9"; the 12-year cycle rule needs "… 3 11 1 9"
 * (as printed, two birth houses would visit 1 and 11 twice in years 61–72). Settled 14 Dec 2026.
 */
const TABLE = `
1 9 10 3 5 2 11 7 6 12 4 8
4 1 12 9 3 7 5 6 2 8 10 11
9 4 1 2 8 3 10 5 7 11 12 6
3 8 4 1 10 9 6 11 5 7 2 12
11 3 8 4 1 5 9 2 12 6 7 10
5 12 3 8 4 11 2 9 1 10 6 7
7 6 9 5 12 4 1 10 11 2 8 3
2 7 6 12 9 10 3 1 8 5 11 4
12 2 7 6 11 1 8 4 10 3 5 9
10 11 2 7 6 12 4 8 3 1 9 5
8 5 11 10 7 6 12 3 9 4 1 2
6 10 5 11 2 8 7 12 4 9 3 1
1 5 10 8 11 6 7 2 12 3 9 4
4 1 3 2 5 7 8 11 6 12 10 9
9 4 1 6 8 5 2 7 11 10 12 3
3 9 4 1 12 8 6 5 2 7 11 10
11 3 9 4 1 10 5 6 7 8 2 12
5 11 6 9 4 1 12 8 10 2 3 7
7 10 11 3 9 4 1 12 8 5 6 2
2 7 5 12 3 9 10 1 4 6 8 11
12 2 8 5 10 3 9 4 1 11 7 6
10 12 2 7 6 11 3 9 5 1 4 8
8 6 12 10 7 2 11 3 9 4 1 5
6 8 7 11 2 12 4 10 3 9 5 1
1 6 10 3 2 8 7 4 11 5 12 9
4 1 3 8 6 7 2 11 12 9 5 10
9 4 1 5 10 11 12 7 6 8 2 3
3 9 4 1 11 5 6 8 7 2 10 12
11 3 9 4 1 6 8 2 10 12 7 5
5 11 8 9 4 1 3 12 2 10 6 7
7 5 11 12 9 4 1 10 8 6 3 2
2 7 5 11 3 12 10 6 4 1 9 8
12 2 6 10 8 3 9 1 5 7 4 11
10 12 2 7 5 9 11 3 1 4 8 6
8 10 12 6 7 2 4 5 9 3 11 1
6 8 7 2 12 10 5 9 3 11 1 4
1 3 10 6 9 12 7 5 11 2 4 8
4 1 3 8 6 5 2 7 12 10 11 9
9 4 1 12 8 2 10 11 6 3 5 7
3 9 4 1 11 8 6 12 2 5 7 10
11 7 9 4 1 6 8 2 10 12 3 5
5 11 8 9 12 1 3 4 7 6 10 2
7 5 11 2 3 4 1 10 8 9 12 6
2 10 5 3 4 9 12 8 1 7 6 11
12 2 6 5 10 7 9 1 3 11 8 4
10 12 2 7 5 3 11 6 4 8 9 1
8 6 12 10 7 11 4 9 5 1 2 3
6 8 7 11 2 10 5 3 9 4 1 12
1 7 10 6 12 2 8 4 11 9 3 5
4 1 8 3 6 12 5 11 2 7 10 9
9 4 1 2 8 3 12 6 7 10 5 11
3 9 4 1 11 7 2 12 5 8 6 10
11 10 7 4 1 6 3 9 12 5 8 2
5 11 3 9 4 1 6 2 10 12 7 8
7 5 11 8 3 9 1 10 6 4 2 12
2 3 5 11 9 4 10 1 8 6 12 7
12 2 6 5 10 8 9 7 4 11 1 3
10 12 2 7 5 11 4 8 3 1 9 6
8 6 12 10 7 5 11 3 9 2 4 1
6 8 9 12 2 10 7 5 1 3 11 4
1 11 10 6 12 2 4 7 8 9 5 3
4 1 6 8 3 12 2 10 9 5 7 11
9 4 1 2 8 6 12 11 7 3 10 5
3 9 4 1 6 8 7 12 5 2 11 10
11 2 9 4 1 5 8 3 10 12 6 7
5 10 3 9 2 1 6 8 11 7 12 4
7 5 11 3 10 4 1 9 12 6 8 2
2 3 5 11 9 7 10 1 6 8 4 12
12 8 7 5 11 3 9 4 1 10 2 6
10 12 2 7 5 11 3 6 4 1 9 8
8 6 12 10 7 9 11 5 2 4 3 1
6 7 8 12 4 10 5 2 3 11 1 9
1 4 10 6 12 11 7 8 2 5 9 3
4 2 3 8 6 12 1 11 7 10 5 9
9 10 1 3 8 6 2 7 5 4 12 11
3 9 6 1 2 8 5 12 11 7 10 4
11 3 9 4 1 2 8 10 12 6 7 5
5 11 4 9 7 1 6 2 10 12 3 8
7 5 11 2 9 4 12 6 3 1 8 10
2 8 5 11 4 7 10 3 1 9 6 12
12 1 7 5 11 10 9 4 8 3 2 6
10 12 2 7 5 3 4 9 6 8 11 1
8 6 12 10 3 5 11 1 9 2 4 7
6 7 8 12 10 9 3 5 4 11 1 2
1 3 10 6 12 2 8 11 5 4 9 7
4 1 8 3 6 12 11 2 7 9 10 5
9 4 1 7 3 8 12 5 2 6 11 10
3 9 4 1 8 10 2 7 12 5 6 11
11 10 9 4 1 6 7 12 3 8 5 2
5 11 6 9 4 1 3 8 10 2 7 12
7 5 11 2 10 4 6 9 8 3 12 1
2 7 5 11 9 3 10 4 1 12 8 6
12 8 7 5 2 11 9 1 6 10 3 4
10 12 2 8 11 5 4 6 9 7 1 3
8 6 12 10 5 7 1 3 4 11 2 9
6 2 3 12 7 9 5 10 11 1 4 8
1 9 10 6 12 2 7 5 3 4 8 11
4 1 6 8 10 12 11 2 9 7 3 5
9 4 1 2 6 8 12 11 5 3 10 7
3 10 8 1 5 7 6 12 2 9 11 4
11 3 9 4 1 6 8 10 7 5 12 2
5 11 3 9 4 1 2 6 8 12 7 10
7 5 11 3 9 4 1 8 12 10 2 6
2 7 5 11 3 9 10 1 6 8 4 12
12 2 4 5 11 3 9 7 10 6 1 8
10 12 2 7 8 5 3 9 4 11 6 1
8 6 12 10 7 11 4 3 1 2 5 9
6 8 7 12 2 10 5 4 11 1 9 3
1 9 10 6 12 2 7 11 5 3 4 8
4 1 6 8 10 12 3 5 7 2 11 9
9 4 1 2 5 8 12 10 6 7 3 11
3 10 8 9 11 7 4 1 2 12 6 5
11 3 9 4 1 6 2 7 10 5 8 12
5 11 3 1 4 10 6 8 12 9 7 2
7 5 11 3 9 4 1 12 8 10 2 6
2 7 5 11 3 9 10 6 4 8 12 1
12 2 4 5 6 1 8 9 3 11 10 7
10 12 2 7 8 11 9 3 1 6 5 4
8 6 12 10 7 5 11 2 9 4 1 3
6 8 7 12 2 3 5 4 11 1 9 10
`;

export const LK_VARSHPHAL_TABLE: number[][] = TABLE.trim()
  .split('\n')
  .map((r) => r.trim().split(/\s+/).map(Number));

/** Rows where the print was corrected by the 12-year rule. */
export const LK_VARSHPHAL_CORRECTED_ROWS = [72];

/** 35-year cycle of planet rulers, repeated (AS p67). Years are positions 1–35 in the cycle. */
export const LK_AGE_RULERS: { planet: GrahaCode; from: number; to: number }[] = [
  { planet: 'Sa', from: 1, to: 6 },
  { planet: 'Ra', from: 7, to: 12 },
  { planet: 'Ke', from: 13, to: 15 },
  { planet: 'Ju', from: 16, to: 21 },
  { planet: 'Su', from: 22, to: 23 },
  { planet: 'Mo', from: 24, to: 24 },
  { planet: 'Ve', from: 25, to: 27 },
  { planet: 'Ma', from: 28, to: 33 },
  { planet: 'Me', from: 34, to: 35 },
];
export const LK_CYCLE_YEARS = 35;

/** Indian month for each house: the year peaks in the month numbered by the Sun's house (AS p68). */
export const LK_HOUSE_MONTH: Record<number, { en: string; hi: string }> = {
  1: { en: 'Vaishakh (Apr–May)', hi: 'वैशाख' },
  2: { en: 'Jyeshtha (May–Jun)', hi: 'ज्येष्ठ' },
  3: { en: 'Ashadh (Jun–Jul)', hi: 'आषाढ़' },
  4: { en: 'Shravan (Jul–Aug)', hi: 'श्रावण' },
  5: { en: 'Bhadrapad (Aug–Sep)', hi: 'भाद्रपद' },
  6: { en: 'Ashwin (Sep–Oct)', hi: 'आश्विन' },
  7: { en: 'Kartik (Oct–Nov)', hi: 'कार्तिक' },
  8: { en: 'Margashirsha (Nov–Dec)', hi: 'मार्गशीर्ष' },
  9: { en: 'Paush (Dec–Jan)', hi: 'पौष' },
  10: { en: 'Magh (Jan–Feb)', hi: 'माघ' },
  11: { en: 'Phalgun (Feb–Mar)', hi: 'फाल्गुन' },
  12: { en: 'Chaitra (Mar–Apr)', hi: 'चैत्र' },
};

/** Lal Kitab mahadasha lengths in years (AS p38), total 120. */
export const LK_MAHADASHA_YEARS: Record<GrahaCode, number> = {
  Ju: 16,
  Su: 6,
  Mo: 10,
  Ve: 20,
  Ma: 7,
  Me: 17,
  Sa: 19,
  Ra: 18,
  Ke: 7,
};

/**
 * When a planet's mahadasha can run (AS p40–41): it sits debilitated in `house` and a planet equal
 * to it is debilitated too. It starts in the year the planet reaches house 1 of the year chart;
 * `weak` counts years from that start. The printed ages (column D) follow from this and were used to
 * correct column E, whose Rahu 12, Ketu 3 and Ketu 6 rows are printed one line too low.
 */
export const LK_MAHADASHA_RULES: {
  planet: GrahaCode;
  house: number;
  equals: Partial<Record<GrahaCode, number[]>>;
  weak: number[];
}[] = [
  { planet: 'Ju', house: 10, equals: { Ra: [9, 12], Sa: [1], Ke: [3, 6] }, weak: [11, 12, 13] },
  { planet: 'Su', house: 7, equals: { Me: [12] }, weak: [6] },
  { planet: 'Mo', house: 8, equals: { Ve: [6], Sa: [1], Ma: [4], Ju: [10] }, weak: [10] },
  {
    planet: 'Ve',
    house: 6,
    equals: { Ma: [4], Ju: [10] },
    weak: [1, 3, 4, 5, 9, 10, 12, 17, 19],
  },
  { planet: 'Ma', house: 4, equals: { Ve: [6], Sa: [1], Ra: [9, 12] }, weak: [1, 2, 3, 6] },
  {
    planet: 'Me',
    house: 12,
    equals: { Sa: [1], Ke: [3, 6], Ma: [4], Ju: [10] },
    weak: [1, 3, 4, 6, 11, 13, 17],
  },
  { planet: 'Sa', house: 1, equals: { Ke: [3, 6], Ju: [10] }, weak: [1, 2, 11, 13] },
  {
    planet: 'Ra',
    house: 9,
    equals: { Ju: [10], Mo: [8] },
    weak: [1, 3, 4, 5, 9, 10, 11, 12, 13, 15, 17],
  },
  {
    planet: 'Ra',
    house: 12,
    equals: { Ju: [10], Mo: [8] },
    weak: [1, 3, 5, 6, 9, 11, 12, 13, 15, 17, 18],
  },
  { planet: 'Ke', house: 3, equals: { Ju: [10], Sa: [1], Me: [12], Su: [7] }, weak: [1, 2, 4] },
  { planet: 'Ke', house: 6, equals: { Ju: [10], Sa: [1], Me: [12], Su: [7] }, weak: [1, 4, 5] },
];

/**
 * Deceit order (AS p42): from the Sun's column the planets follow in this order. `h8`, `h9`, `h12`
 * stand for the planets of birth houses 8, 9 and 12 (when empty: Mars+Saturn, Jupiter, Jupiter).
 */
export const LK_DECEIT_ORDER: (GrahaCode | 'h8' | 'h9' | 'h12')[] = [
  'Su',
  'Mo',
  'Ke',
  'Ma',
  'Me',
  'Ve',
  'Ra',
  'h8',
  'h9',
  'Ju',
  'Sa',
  'h12',
];
export const LK_DECEIT_EMPTY: Record<'h8' | 'h9' | 'h12', GrahaCode[]> = {
  h8: ['Ma', 'Sa'],
  h9: ['Ju'],
  h12: ['Ju'],
};

/** Ketu's house in the year chart → travel for the year (AS p418–419), paraphrased and softened. */
export const LK_TRAVEL: Record<number, { en: string; hi: string }> = {
  1: {
    en: 'Plans to travel may come up but may not happen; any stay away is likely short (under 100 days), more so if house 7 is empty.',
    hi: 'यात्रा की तैयारी हो सकती है पर शायद न हो; बाहर रहना छोटा (100 दिन से कम) रहेगा, खासकर अगर खाना 7 खाली हो।',
  },
  2: {
    en: 'Good travel that brings progress, unless house 8 is troubled.',
    hi: 'तरक्की देने वाली अच्छी यात्रा, अगर खाना 8 मंदा न हो।',
  },
  3: {
    en: 'You may live away from brothers for a while, mainly when house 3 is asleep.',
    hi: 'कुछ समय भाइयों से दूर रहना हो सकता है, खासकर जब खाना 3 सोया हो।',
  },
  4: {
    en: 'Little travel — at most to your mother’s side of the family. No harm unless house 1 is troubled.',
    hi: 'कम यात्रा — ज़्यादा से ज़्यादा ननिहाल तक। खाना 1 मंदा न हो तो कोई नुकसान नहीं।',
  },
  5: {
    en: 'No change of town; changes within your department or home are fine while Jupiter is well placed.',
    hi: 'शहर नहीं बदलेगा; बृहस्पति अच्छा हो तो विभाग या घर के अंदर बदलाव ठीक रहेंगे।',
  },
  6: {
    en: 'A transfer order may come and be cancelled once, while Ketu is awake.',
    hi: 'केतु जागता हो तो तबादले का आदेश आकर एक बार रद्द हो सकता है।',
  },
  7: {
    en: 'A move away from the family home is possible; it goes well while house 1 is fine.',
    hi: 'पुश्तैनी घर से दूर जाना हो सकता है; खाना 1 ठीक हो तो अच्छा रहेगा।',
  },
  8: {
    en: 'Travel you did not ask for. Take care of joints and ears. Moon remedy: feed milk to dogs for 15 days, or set house 2 right.',
    hi: 'बिना चाहे यात्रा। जोड़ों और कानों का ध्यान रखें। चंद्र उपाय: 15 दिन कुत्तों को दूध, या खाना 2 ठीक करें।',
  },
  9: {
    en: 'Happy travel towards home and family, good unless house 3 is troubled.',
    hi: 'घर-परिवार की ओर सुखद यात्रा, अगर खाना 3 मंदा न हो।',
  },
  10: {
    en: 'Travel is doubly good if Saturn is well placed, otherwise it needs care; house 2 helps. Moon remedy: offer water to the Sun.',
    hi: 'शनि अच्छा हो तो यात्रा दोगुनी शुभ, वरना सावधानी रखें; खाना 2 मदद करता है। चंद्र उपाय: सूर्य को जल दें।',
  },
  11: {
    en: 'A travel order may be sent but not reach you; if you do travel, it turns out very well unless house 3 is troubled.',
    hi: 'यात्रा का आदेश चलकर भी शायद न पहुँचे; अगर यात्रा हो तो बहुत शुभ, अगर खाना 3 मंदा न हो।',
  },
  12: {
    en: 'Time with family; progress without a transfer. Good while houses 6 and 2 are well.',
    hi: 'परिवार के साथ समय; बिना तबादले तरक्की। खाना 6 और 2 ठीक हों तो अच्छा।',
  },
};

/** Days and direction to avoid starting a journey, by Ketu's year-chart house (AS p418). 0 = Sunday. */
export const LK_TRAVEL_BAD: {
  houses: number[];
  weekdays: number[];
  direction: { en: string; hi: string };
}[] = [
  { houses: [6], weekdays: [1, 3], direction: { en: 'north', hi: 'उत्तर' } },
  { houses: [10, 11], weekdays: [5, 0], direction: { en: 'west', hi: 'पश्चिम' } },
  { houses: [1, 5], weekdays: [1, 6], direction: { en: 'east', hi: 'पूर्व' } },
  { houses: [3], weekdays: [4], direction: { en: 'south', hi: 'दक्षिण' } },
];

export const LK_WEEKDAY_NAMES: { en: string; hi: string }[] = [
  { en: 'Sunday', hi: 'रविवार' },
  { en: 'Monday', hi: 'सोमवार' },
  { en: 'Tuesday', hi: 'मंगलवार' },
  { en: 'Wednesday', hi: 'बुधवार' },
  { en: 'Thursday', hi: 'गुरुवार' },
  { en: 'Friday', hi: 'शुक्रवार' },
  { en: 'Saturday', hi: 'शनिवार' },
];

/** Lunar tithis on which new work is not begun (AS p387, farman 17). */
export const LK_AVOID_TITHIS = [4, 9, 14];
