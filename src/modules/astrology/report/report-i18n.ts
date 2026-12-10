/** Kundali PDF wording in English and Hindi. English strings are the report's original text. */
export const REPORT_LANGS = ['en', 'hi'] as const;
export type ReportLang = (typeof REPORT_LANGS)[number];

type Pair = { en: string; hi: string };

export const REPORT_LABELS = {
  coverTitle: { en: 'JANAM KUNDALI', hi: 'जन्म कुंडली' },
  docSubject: { en: 'Vedic birth chart', hi: 'वैदिक जन्म कुंडली' },
  lagna: { en: 'Lagna', hi: 'लग्न' },
  moonSign: { en: 'Moon sign', hi: 'चन्द्र राशि' },
  nakshatra: { en: 'Nakshatra', hi: 'नक्षत्र' },
  tithi: { en: 'Tithi', hi: 'तिथि' },
  yoga: { en: 'Yoga', hi: 'योग' },
  ayanamsa: { en: 'Ayanamsa (Lahiri)', hi: 'अयनांश (लाहिड़ी)' },
  lagnaChart: { en: 'Lagna chart (D1)', hi: 'लग्न कुंडली (D1)' },
  navamsaChart: { en: 'Navamsa (D9)', hi: 'नवांश (D9)' },
  chartLegend: {
    en: 'La = Lagna. Small numbers are degrees in the sign; corner numbers are signs (1 = Mesha).',
    hi: 'ल = लग्न। छोटे अंक राशि में अंश हैं; कोनों के अंक राशियाँ हैं (1 = मेष)।',
  },
  planetsTitle: { en: 'Planetary positions', hi: 'ग्रह स्थिति' },
  planetsSub: { en: 'Sidereal (Lahiri) longitudes at birth', hi: 'जन्म के समय निरयन (लाहिड़ी) भोगांश' },
  colGraha: { en: 'Graha', hi: 'ग्रह' },
  colSign: { en: 'Sign', hi: 'राशि' },
  colDegree: { en: 'Degree', hi: 'अंश' },
  colHouse: { en: 'House', hi: 'भाव' },
  colPada: { en: 'Pada', hi: 'पद' },
  colDignity: { en: 'Dignity', hi: 'स्थिति' },
  colFlags: { en: 'Flags', hi: 'संकेत' },
  dashaTitle: { en: 'Vimshottari dasha', hi: 'विंशोत्तरी दशा' },
  dashaSub: {
    en: 'Mahadashas from birth; the running period is shaded',
    hi: 'जन्म से महादशाएँ; चल रही दशा छायांकित है',
  },
  colMaha: { en: 'Mahadasha', hi: 'महादशा' },
  colFrom: { en: 'From', hi: 'से' },
  colTo: { en: 'To', hi: 'तक' },
  colRunningAntar: { en: 'Running antardasha', hi: 'चल रही अन्तर्दशा' },
  dateTo: { en: 'to', hi: 'से' },
  runningNow: { en: 'Running now', hi: 'अभी चल रही दशा' },
  vimshottari: { en: 'Vimshottari', hi: 'विंशोत्तरी' },
  yogini: { en: 'Yogini', hi: 'योगिनी' },
  until: { en: 'until', hi: 'तक' },
  yogasTitle: { en: 'Yogas', hi: 'योग' },
  yogasSub: { en: 'Classical combinations found in the D1 chart', hi: 'D1 कुंडली में बने शास्त्रीय योग' },
  noYoga: {
    en: 'No classical yoga from our list formed.',
    hi: 'हमारी सूची का कोई शास्त्रीय योग नहीं बना।',
  },
  weak: { en: ' (weak)', hi: ' (कमज़ोर)' },
  doshasTitle: { en: 'Doshas', hi: 'दोष' },
  shadbalaTitle: { en: 'Shad Bala', hi: 'षड्बल' },
  shadbalaSub: {
    en: 'Six-fold strength in rupas against the classical minimum',
    hi: 'शास्त्रीय न्यूनतम की तुलना में रूपों में छह प्रकार का बल',
  },
  colRupas: { en: 'Rupas', hi: 'रूप' },
  colRequired: { en: 'Required', hi: 'आवश्यक' },
  colRatio: { en: 'Ratio', hi: 'अनुपात' },
  colRank: { en: 'Rank', hi: 'क्रम' },
  colStrength: { en: 'Strength', hi: 'बल' },
  strong: { en: 'Strong', hi: 'बली' },
  weakWord: { en: 'Weak', hi: 'कमज़ोर' },
  areasTitle: { en: 'Life-area readings', hi: 'जीवन-क्षेत्र फल' },
  activeNow: { en: 'Active now', hi: 'अभी सक्रिय' },
  housesTitle: { en: 'House readings (bhava phal)', hi: 'भाव फल' },
  houseWord: { en: 'House', hi: 'भाव' },
  sources: { en: 'Sources', hi: 'स्रोत' },
  remediesTitle: { en: 'Remedies (upaya)', hi: 'उपाय' },
  mantra: { en: 'Mantra', hi: 'मंत्र' },
  daan: { en: 'Daan', hi: 'दान' },
  fast: { en: 'Fast', hi: 'व्रत' },
  practice: { en: 'Practice', hi: 'साधना' },
  gemOptional: { en: 'Gemstone (optional)', hi: 'रत्न (वैकल्पिक)' },
  gem: { en: 'Gemstone', hi: 'रत्न' },
  generated: { en: 'Generated', hi: 'बनाया गया' },
  page: { en: 'Page', hi: 'पृष्ठ' },
  of: { en: 'of', hi: '/' },
} satisfies Record<string, Pair>;

export const TONE_LABELS = {
  favourable: { en: 'Favourable', hi: 'अनुकूल' },
  mixed: { en: 'Mixed', hi: 'मिश्रित' },
  challenging: { en: 'Needs care', hi: 'सावधानी' },
} satisfies Record<string, Pair>;

export const DOSHA_LABELS = {
  present: { en: 'present', hi: 'उपस्थित' },
  mild: { en: 'mild', hi: 'हल्का' },
  reduced: { en: 'reduced', hi: 'कम' },
  absent: { en: 'not present', hi: 'नहीं' },
  dhaiya: { en: 'Dhaiya running', hi: 'ढैया चल रही है' },
} satisfies Record<string, Pair>;

/** Short flag names in the planets table. */
export const FLAG_LABELS: Record<string, Pair> = {
  Retrograde: { en: 'Retro', hi: 'वक्री' },
  Combust: { en: 'Combust', hi: 'अस्त' },
  Vargottama: { en: 'Varg.', hi: 'वर्गोत्तम' },
};

/** Chart-mark legend words (the symbols come from PDF_MARKS). */
export const MARK_LABELS: Record<string, Pair> = {
  Retrograde: { en: 'Retrograde', hi: 'वक्री' },
  Combust: { en: 'Combust', hi: 'अस्त' },
  Exalted: { en: 'Exalted', hi: 'उच्च' },
  Debilitated: { en: 'Debilitated', hi: 'नीच' },
  Vargottama: { en: 'Vargottama', hi: 'वर्गोत्तम' },
};
