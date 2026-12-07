import { VASTU_BOOK as BOOK } from '../constants';

/**
 * Vastu Muhurat rules, summarised in our own words from Saral Vastu Shastra
 * (pp. 88–96). Behaviour is data: the engine only reads these lists.
 * Numbers follow the panchang engine: weekdays 0 = Sunday, nakshatras 1–27
 * (Ashwini = 1), tithis 1–30 (Shukla Pratipada = 1, Amavasya = 30), signs
 * 0 = Mesha, lunar months 0 = Chaitra.
 */
export const MUHURAT_ACTIVITIES = ['bhoomi_pujan', 'foundation', 'griha_pravesh'] as const;
export type MuhuratActivity = (typeof MUHURAT_ACTIVITIES)[number];

export interface MuhuratActivityRule {
  key: MuhuratActivity;
  title: string;
  titleHi: string;
  summary: string;
  summaryHi: string;
  goodWeekdays: number[];
  avoidWeekdays: number[];
  goodNakshatras: number[];
  avoidTithis: number[];
  /** Sun signs in which this work should not start (empty = no check). */
  avoidSunSigns: number[];
  /** Lunar months: best, average; any other month is avoided. Null = no month check. */
  months: { best: number[]; average: number[] } | null;
  /** Check bhoomi shayan (the earth "sleeping") before digging. */
  bhoomiShayan: boolean;
  avoidAdhikMaas: boolean;
  tips: string[];
  tipsHi: string[];
  source: { book: string; pages: string };
}

/** Rikta tithis (4, 9, 14) in both pakshas, plus Amavasya. */
const RIKTA_AND_AMAVASYA = [4, 9, 14, 19, 24, 29, 30];
const SUNDAY_TUESDAY = [0, 2];
/** Sun in Mithuna, Kanya, Dhanu or Meena: do not start new construction. */
const DUAL_SUN_SIGNS = [2, 5, 8, 11];
/** Pushya, the three Uttaras, Rohini, Shravana — and the other fixed/soft stars usually added to them. */
const CONSTRUCTION_NAKSHATRAS = [8, 12, 21, 26, 4, 22, 5, 13, 14, 15, 17, 23, 24, 27];
/** The ten days counted from the Sun's nakshatra on which the earth "sleeps". */
export const BHOOMI_SHAYAN_COUNTS = [5, 7, 9, 12, 19, 26];

export const MUHURAT_RULES: readonly MuhuratActivityRule[] = [
  {
    key: 'bhoomi_pujan',
    title: 'Bhoomi pujan & digging',
    titleHi: 'भूमि पूजन व खुदाई',
    summary: 'Worship the land and start digging on a day the earth is “awake”.',
    summaryHi: 'भूमि पूजन करें और उस दिन खुदाई शुरू करें जब भूमि “जाग्रत” हो।',
    goodWeekdays: [1, 3, 4, 5],
    avoidWeekdays: SUNDAY_TUESDAY,
    goodNakshatras: CONSTRUCTION_NAKSHATRAS,
    avoidTithis: RIKTA_AND_AMAVASYA,
    avoidSunSigns: DUAL_SUN_SIGNS,
    months: null,
    bhoomiShayan: true,
    avoidAdhikMaas: true,
    tips: [
      'Begin digging in the north-east corner after the puja.',
      'Do the puja in the morning and avoid Rahu Kaal.',
    ],
    tipsHi: ['पूजा के बाद ईशान कोण से खुदाई शुरू करें।', 'पूजा सुबह करें और राहु काल से बचें।'],
    source: { book: BOOK, pages: '88–91' },
  },
  {
    key: 'foundation',
    title: 'Foundation (shilanyas)',
    titleHi: 'नींव (शिलान्यास)',
    summary: 'Lay the foundation stone on Wednesday, Thursday or Friday under a steady nakshatra.',
    summaryHi: 'बुध, गुरु या शुक्रवार को स्थिर नक्षत्र में नींव का पत्थर रखें।',
    goodWeekdays: [3, 4, 5],
    avoidWeekdays: SUNDAY_TUESDAY,
    goodNakshatras: CONSTRUCTION_NAKSHATRAS,
    avoidTithis: RIKTA_AND_AMAVASYA,
    avoidSunSigns: DUAL_SUN_SIGNS,
    months: null,
    bhoomiShayan: true,
    avoidAdhikMaas: true,
    tips: [
      'A fixed or dual ascendant with Jupiter, Venus, Sun and Moon strong is ideal — ask a priest to fix the exact lagna.',
      'Lay the first stone in the north-east (or south-west, as your tradition prefers).',
    ],
    tipsHi: [
      'स्थिर या द्विस्वभाव लग्न व बलवान गुरु, शुक्र, सूर्य व चंद्र उत्तम हैं — सटीक लग्न किसी पंडित से निकलवाएं।',
      'पहला पत्थर ईशान (या परंपरा अनुसार नैऋत्य) में रखें।',
    ],
    source: { book: BOOK, pages: '91–93' },
  },
  {
    key: 'griha_pravesh',
    title: 'Griha pravesh',
    titleHi: 'गृह प्रवेश',
    summary: 'Move into the new home in a favourable month and nakshatra.',
    summaryHi: 'शुभ मास व नक्षत्र में नए घर में प्रवेश करें।',
    goodWeekdays: [1, 3, 4, 5],
    avoidWeekdays: SUNDAY_TUESDAY,
    goodNakshatras: [12, 21, 26, 17, 4, 5, 14, 27, 23, 24, 8, 1, 13],
    avoidTithis: RIKTA_AND_AMAVASYA,
    avoidSunSigns: [],
    months: { best: [10, 11, 1, 2], average: [7, 8] },
    bhoomiShayan: false,
    avoidAdhikMaas: true,
    tips: [
      'Enter with a full water kalash, flowers, a lamp and durva grass.',
      'Vedic chanting and the sound of the conch at the door are auspicious.',
      'Do a Vastu shanti puja before living in the house.',
    ],
    tipsHi: [
      'जल पूर्ण कलश, पुष्प, दीप व दूर्वा लेकर प्रवेश करें।',
      'द्वार पर वेद पाठ व शंख ध्वनि शुभ है।',
      'रहने से पहले वास्तु शांति पूजा करें।',
    ],
    source: { book: BOOK, pages: '94–96' },
  },
];
