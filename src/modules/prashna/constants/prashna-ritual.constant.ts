import type { GrahaCode } from '../../astrology/constants';
import type { Bilingual } from './prashna-insight.constant';

/**
 * P5 tables: the visitor-by-hour line (PKV p.175), ritual mode — ashtamangala (PKV p.163-167) —
 * and water under the plot (PKV p.403-409). Book wording is paraphrased and softened.
 */

/** Who may come by soon, by the lord of the hour you asked in (PKV p.175; caste wording dropped). */
export const HORA_VISITOR: Record<GrahaCode, Bilingual> = {
  Su: { en: 'an official or someone senior', hi: 'कोई अधिकारी या वरिष्ठ व्यक्ति' },
  Mo: { en: 'a woman you know', hi: 'कोई परिचित महिला' },
  Ma: { en: 'someone in uniform', hi: 'कोई वर्दीधारी व्यक्ति' },
  Me: { en: 'a learned or well-read person', hi: 'कोई विद्वान या पढ़ा-लिखा व्यक्ति' },
  Ju: { en: 'a teacher or a priest', hi: 'कोई शिक्षक या पुरोहित' },
  Ve: { en: 'an artist or a well-dressed woman', hi: 'कोई कलाकार या सजी-धजी महिला' },
  Sa: { en: 'a trader, a worker or a monk', hi: 'कोई व्यापारी, कामगार या साधु' },
  Ra: { en: 'a stranger', hi: 'कोई अनजान व्यक्ति' },
  Ke: { en: 'a stranger', hi: 'कोई अनजान व्यक्ति' },
};

// ── Ashtamangala (ritual mode) ───────────────────────────────

/** Each heap is reduced by 8; the remainder (1–8, 8 for none left) is the number read. */
export const ASHTAMANGALA_MAX = 8;

export interface AshtamangalaNumber {
  planet: GrahaCode;
  aaya: Bilingual;
  element: 'earth' | 'water' | 'fire' | 'air' | 'ether';
  planetMeaning: Bilingual;
  aayaMeaning: Bilingual;
}

/** Remainder 1..8 → planet, aaya and element (PKV p.163-164). Index 0 = remainder 1. */
export const ASHTAMANGALA_NUMBERS: AshtamangalaNumber[] = [
  {
    planet: 'Su', element: 'earth',
    aaya: { en: 'Dhwaja (flag)', hi: 'ध्वज' },
    planetMeaning: { en: 'recognition and respect', hi: 'मान और प्रतिष्ठा' },
    aayaMeaning: { en: 'health and growth', hi: 'स्वास्थ्य और उन्नति' },
  },
  {
    planet: 'Ma', element: 'fire',
    aaya: { en: 'Dhooma (smoke)', hi: 'धूम' },
    planetMeaning: { en: 'friction and haste', hi: 'टकराव और जल्दबाज़ी' },
    aayaMeaning: { en: 'worry and some loss', hi: 'चिंता और कुछ हानि' },
  },
  {
    planet: 'Ju', element: 'earth',
    aaya: { en: 'Simha (lion)', hi: 'सिंह' },
    planetMeaning: { en: 'blessings and gain', hi: 'आशीर्वाद और लाभ' },
    aayaMeaning: { en: 'health, wealth and honour', hi: 'स्वास्थ्य, धन और सम्मान' },
  },
  {
    planet: 'Me', element: 'ether',
    aaya: { en: 'Shwana (dog)', hi: 'श्वान' },
    planetMeaning: { en: 'restless thoughts', hi: 'बेचैन विचार' },
    aayaMeaning: { en: 'travel and unease', hi: 'यात्रा और बेचैनी' },
  },
  {
    planet: 'Ve', element: 'water',
    aaya: { en: 'Vrisha (bull)', hi: 'वृष' },
    planetMeaning: { en: 'comfort and gain', hi: 'सुख और लाभ' },
    aayaMeaning: { en: 'family and wealth', hi: 'परिवार और धन' },
  },
  {
    planet: 'Sa', element: 'air',
    aaya: { en: 'Khara (donkey)', hi: 'खर' },
    planetMeaning: { en: 'slowness and fatigue', hi: 'धीमापन और थकान' },
    aayaMeaning: { en: 'opposition', hi: 'विरोध' },
  },
  {
    planet: 'Mo', element: 'water',
    aaya: { en: 'Gaja (elephant)', hi: 'गज' },
    planetMeaning: { en: 'happiness and good company', hi: 'प्रसन्नता और अच्छी संगत' },
    aayaMeaning: { en: 'comfort and wealth', hi: 'सुख और धन' },
  },
  {
    planet: 'Ra', element: 'ether',
    aaya: { en: 'Kaka (crow)', hi: 'काक' },
    planetMeaning: { en: 'confusion and people who mislead', hi: 'भ्रम और भटकाने वाले लोग' },
    aayaMeaning: { en: 'setbacks', hi: 'रुकावटें' },
  },
];

/** Earth and water favour the matter; fire, air and ether do not (PKV p.165). */
export const GOOD_ELEMENTS: AshtamangalaNumber['element'][] = ['earth', 'water'];

export const ELEMENT_NAMES: Record<AshtamangalaNumber['element'], Bilingual> = {
  earth: { en: 'Earth', hi: 'पृथ्वी' },
  water: { en: 'Water', hi: 'जल' },
  fire: { en: 'Fire', hi: 'अग्नि' },
  air: { en: 'Air', hi: 'वायु' },
  ether: { en: 'Ether', hi: 'आकाश' },
};

/** The three heaps: left = past, middle = present, right = future (PKV p.163). */
export const ASHTAMANGALA_HEAPS: Bilingual[] = [
  { en: 'Past (left heap)', hi: 'भूत (बायाँ ढेर)' },
  { en: 'Present (middle heap)', hi: 'वर्तमान (मध्य ढेर)' },
  { en: 'Future (right heap)', hi: 'भविष्य (दायाँ ढेर)' },
];

// ── Water under the plot (Jal prashna) ───────────────────────

/** Signs PKV counts as watery for water questions (p.402); Capricorn (2nd half only) is left out. */
export const WATER_SIGNS = [2, 4, 6, 7, 8, 11, 12];

/** Number of water veins by the lagna's sign type (PKV p.407). */
export const WATER_VEINS: Record<'movable' | 'fixed' | 'dual', Bilingual> = {
  movable: { en: 'One vein', hi: 'एक धारा' },
  fixed: { en: 'Several veins', hi: 'कई धाराएँ' },
  dual: { en: 'Two veins', hi: 'दो धाराएँ' },
};

/** What a planet in the lagna says about the water (PKV p.408), first match in this order. */
export const WATER_QUALITY: [GrahaCode, Bilingual][] = [
  ['Mo', { en: 'Plentiful water', hi: 'भरपूर जल' }],
  ['Ve', { en: 'Plentiful water', hi: 'भरपूर जल' }],
  ['Su', { en: 'Water lies deep', hi: 'जल गहराई में' }],
  ['Ma', { en: 'Water among rock', hi: 'चट्टानों के बीच जल' }],
  ['Ju', { en: 'Little water', hi: 'कम जल' }],
  ['Me', { en: 'Little water', hi: 'कम जल' }],
  ['Sa', { en: 'Little water', hi: 'कम जल' }],
  ['Ra', { en: 'Dry ground', hi: 'सूखी भूमि' }],
];
