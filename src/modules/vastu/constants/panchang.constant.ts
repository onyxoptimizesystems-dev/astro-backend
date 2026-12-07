/** Bilingual names used by the panchang and Muhurat engine. Indexes are 0-based. */

export interface NamePair {
  en: string;
  hi: string;
}

/** 27 nakshatras, Ashwini (1) … Revati (27). Index 0 = Ashwini. */
export const NAKSHATRAS: readonly NamePair[] = [
  { en: 'Ashwini', hi: 'अश्विनी' },
  { en: 'Bharani', hi: 'भरणी' },
  { en: 'Krittika', hi: 'कृत्तिका' },
  { en: 'Rohini', hi: 'रोहिणी' },
  { en: 'Mrigashira', hi: 'मृगशिरा' },
  { en: 'Ardra', hi: 'आर्द्रा' },
  { en: 'Punarvasu', hi: 'पुनर्वसु' },
  { en: 'Pushya', hi: 'पुष्य' },
  { en: 'Ashlesha', hi: 'आश्लेषा' },
  { en: 'Magha', hi: 'मघा' },
  { en: 'Purva Phalguni', hi: 'पूर्वा फाल्गुनी' },
  { en: 'Uttara Phalguni', hi: 'उत्तरा फाल्गुनी' },
  { en: 'Hasta', hi: 'हस्त' },
  { en: 'Chitra', hi: 'चित्रा' },
  { en: 'Swati', hi: 'स्वाती' },
  { en: 'Vishakha', hi: 'विशाखा' },
  { en: 'Anuradha', hi: 'अनुराधा' },
  { en: 'Jyeshtha', hi: 'ज्येष्ठा' },
  { en: 'Mula', hi: 'मूल' },
  { en: 'Purva Ashadha', hi: 'पूर्वाषाढ़ा' },
  { en: 'Uttara Ashadha', hi: 'उत्तराषाढ़ा' },
  { en: 'Shravana', hi: 'श्रवण' },
  { en: 'Dhanishtha', hi: 'धनिष्ठा' },
  { en: 'Shatabhisha', hi: 'शतभिषा' },
  { en: 'Purva Bhadrapada', hi: 'पूर्वा भाद्रपद' },
  { en: 'Uttara Bhadrapada', hi: 'उत्तरा भाद्रपद' },
  { en: 'Revati', hi: 'रेवती' },
];

/** 15 tithi names per paksha. Index 14 is Purnima (Shukla) or Amavasya (Krishna). */
export const TITHIS: readonly NamePair[] = [
  { en: 'Pratipada', hi: 'प्रतिपदा' },
  { en: 'Dwitiya', hi: 'द्वितीया' },
  { en: 'Tritiya', hi: 'तृतीया' },
  { en: 'Chaturthi', hi: 'चतुर्थी' },
  { en: 'Panchami', hi: 'पंचमी' },
  { en: 'Shashthi', hi: 'षष्ठी' },
  { en: 'Saptami', hi: 'सप्तमी' },
  { en: 'Ashtami', hi: 'अष्टमी' },
  { en: 'Navami', hi: 'नवमी' },
  { en: 'Dashami', hi: 'दशमी' },
  { en: 'Ekadashi', hi: 'एकादशी' },
  { en: 'Dwadashi', hi: 'द्वादशी' },
  { en: 'Trayodashi', hi: 'त्रयोदशी' },
  { en: 'Chaturdashi', hi: 'चतुर्दशी' },
  { en: 'Purnima', hi: 'पूर्णिमा' },
];
export const AMAVASYA: NamePair = { en: 'Amavasya', hi: 'अमावस्या' };

export const PAKSHAS: readonly NamePair[] = [
  { en: 'Shukla', hi: 'शुक्ल' },
  { en: 'Krishna', hi: 'कृष्ण' },
];

/** 27 yogas (Sun + Moon). */
export const YOGAS: readonly NamePair[] = [
  { en: 'Vishkambha', hi: 'विष्कम्भ' },
  { en: 'Priti', hi: 'प्रीति' },
  { en: 'Ayushman', hi: 'आयुष्मान' },
  { en: 'Saubhagya', hi: 'सौभाग्य' },
  { en: 'Shobhana', hi: 'शोभन' },
  { en: 'Atiganda', hi: 'अतिगण्ड' },
  { en: 'Sukarma', hi: 'सुकर्मा' },
  { en: 'Dhriti', hi: 'धृति' },
  { en: 'Shula', hi: 'शूल' },
  { en: 'Ganda', hi: 'गण्ड' },
  { en: 'Vriddhi', hi: 'वृद्धि' },
  { en: 'Dhruva', hi: 'ध्रुव' },
  { en: 'Vyaghata', hi: 'व्याघात' },
  { en: 'Harshana', hi: 'हर्षण' },
  { en: 'Vajra', hi: 'वज्र' },
  { en: 'Siddhi', hi: 'सिद्धि' },
  { en: 'Vyatipata', hi: 'व्यतीपात' },
  { en: 'Variyana', hi: 'वरीयान' },
  { en: 'Parigha', hi: 'परिघ' },
  { en: 'Shiva', hi: 'शिव' },
  { en: 'Siddha', hi: 'सिद्ध' },
  { en: 'Sadhya', hi: 'साध्य' },
  { en: 'Shubha', hi: 'शुभ' },
  { en: 'Shukla', hi: 'शुक्ल' },
  { en: 'Brahma', hi: 'ब्रह्म' },
  { en: 'Indra', hi: 'इन्द्र' },
  { en: 'Vaidhriti', hi: 'वैधृति' },
];

/** Weekdays, Sunday = 0 (same as JS getUTCDay). */
export const VARAS: readonly NamePair[] = [
  { en: 'Sunday', hi: 'रविवार' },
  { en: 'Monday', hi: 'सोमवार' },
  { en: 'Tuesday', hi: 'मंगलवार' },
  { en: 'Wednesday', hi: 'बुधवार' },
  { en: 'Thursday', hi: 'गुरुवार' },
  { en: 'Friday', hi: 'शुक्रवार' },
  { en: 'Saturday', hi: 'शनिवार' },
];

/** Sidereal signs, Mesha (Aries) = 0. */
export const RASHIS: readonly NamePair[] = [
  { en: 'Mesha (Aries)', hi: 'मेष' },
  { en: 'Vrishabha (Taurus)', hi: 'वृषभ' },
  { en: 'Mithuna (Gemini)', hi: 'मिथुन' },
  { en: 'Karka (Cancer)', hi: 'कर्क' },
  { en: 'Simha (Leo)', hi: 'सिंह' },
  { en: 'Kanya (Virgo)', hi: 'कन्या' },
  { en: 'Tula (Libra)', hi: 'तुला' },
  { en: 'Vrishchika (Scorpio)', hi: 'वृश्चिक' },
  { en: 'Dhanu (Sagittarius)', hi: 'धनु' },
  { en: 'Makara (Capricorn)', hi: 'मकर' },
  { en: 'Kumbha (Aquarius)', hi: 'कुंभ' },
  { en: 'Meena (Pisces)', hi: 'मीन' },
];

/** Amanta lunar months, Chaitra = 0. */
export const LUNAR_MONTHS: readonly NamePair[] = [
  { en: 'Chaitra', hi: 'चैत्र' },
  { en: 'Vaishakha', hi: 'वैशाख' },
  { en: 'Jyeshtha', hi: 'ज्येष्ठ' },
  { en: 'Ashadha', hi: 'आषाढ़' },
  { en: 'Shravana', hi: 'श्रावण' },
  { en: 'Bhadrapada', hi: 'भाद्रपद' },
  { en: 'Ashwin', hi: 'आश्विन' },
  { en: 'Kartika', hi: 'कार्तिक' },
  { en: 'Margashirsha', hi: 'मार्गशीर्ष' },
  { en: 'Pausha', hi: 'पौष' },
  { en: 'Magha', hi: 'माघ' },
  { en: 'Phalguna', hi: 'फाल्गुन' },
];

/** Rahu Kaal: which eighth of the daytime (1-based) it falls in, by weekday (Sunday first). */
export const RAHU_KAAL_PART = [8, 2, 7, 5, 6, 4, 3] as const;

/** Default place for Muhurat when the app sends none (matches the app's sample panchang). */
export const DEFAULT_MUHURAT_PLACE = {
  name: 'Jaipur, Rajasthan',
  lat: 26.9124,
  lon: 75.7873,
  tzOffsetMinutes: 330,
} as const;
