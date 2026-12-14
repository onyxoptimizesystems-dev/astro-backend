/**
 * Hindi names for the kundali, keyed by the English names the engine returns (NAKSHATRAS,
 * TITHIS, YOGAS in the jyotish / panchang constants, and the avakhada, varga and karaka tables).
 * The PDF report reads them here; the app gets them as JSON (`npm run export:astrology-app`).
 */
import type { Dignity } from '../interfaces/kundali.interface';
import { GRAHA_NAMES_HI, GRAHA_ORDER, GRAHAS, SIGNS, SIGNS_HI } from './jyotish.constant';

export const NAKSHATRAS_HI: Record<string, string> = {
  Ashwini: 'अश्विनी',
  Bharani: 'भरणी',
  Krittika: 'कृत्तिका',
  Rohini: 'रोहिणी',
  Mrigashira: 'मृगशिरा',
  Ardra: 'आर्द्रा',
  Punarvasu: 'पुनर्वसु',
  Pushya: 'पुष्य',
  Ashlesha: 'आश्लेषा',
  Magha: 'मघा',
  'Purva Phalguni': 'पूर्व फाल्गुनी',
  'Uttara Phalguni': 'उत्तर फाल्गुनी',
  Hasta: 'हस्त',
  Chitra: 'चित्रा',
  Swati: 'स्वाति',
  Vishakha: 'विशाखा',
  Anuradha: 'अनुराधा',
  Jyeshtha: 'ज्येष्ठा',
  Mula: 'मूल',
  'Purva Ashadha': 'पूर्वाषाढ़ा',
  'Uttara Ashadha': 'उत्तराषाढ़ा',
  Shravana: 'श्रवण',
  Dhanishta: 'धनिष्ठा',
  Shatabhisha: 'शतभिषा',
  'Purva Bhadrapada': 'पूर्व भाद्रपद',
  'Uttara Bhadrapada': 'उत्तर भाद्रपद',
  Revati: 'रेवती',
};

export const TITHIS_HI: Record<string, string> = {
  Pratipada: 'प्रतिपदा',
  Dwitiya: 'द्वितीया',
  Tritiya: 'तृतीया',
  Chaturthi: 'चतुर्थी',
  Panchami: 'पंचमी',
  Shashthi: 'षष्ठी',
  Saptami: 'सप्तमी',
  Ashtami: 'अष्टमी',
  Navami: 'नवमी',
  Dashami: 'दशमी',
  Ekadashi: 'एकादशी',
  Dwadashi: 'द्वादशी',
  Trayodashi: 'त्रयोदशी',
  Chaturdashi: 'चतुर्दशी',
  Purnima: 'पूर्णिमा',
  Amavasya: 'अमावस्या',
  Shukla: 'शुक्ल',
  Krishna: 'कृष्ण',
};

export const PANCHANG_YOGAS_HI: Record<string, string> = {
  Vishkumbha: 'विष्कुम्भ',
  Priti: 'प्रीति',
  Ayushman: 'आयुष्मान',
  Saubhagya: 'सौभाग्य',
  Shobhana: 'शोभन',
  Atiganda: 'अतिगण्ड',
  Sukarma: 'सुकर्मा',
  Dhriti: 'धृति',
  Shula: 'शूल',
  Ganda: 'गण्ड',
  Vriddhi: 'वृद्धि',
  Dhruva: 'ध्रुव',
  Vyaghata: 'व्याघात',
  Harshana: 'हर्षण',
  Vajra: 'वज्र',
  Siddhi: 'सिद्धि',
  Vyatipata: 'व्यतीपात',
  Variyan: 'वरीयान',
  Parigha: 'परिघ',
  Shiva: 'शिव',
  Siddha: 'सिद्ध',
  Sadhya: 'साध्य',
  Shubha: 'शुभ',
  Shukla: 'शुक्ल',
  Brahma: 'ब्रह्म',
  Indra: 'इन्द्र',
  Vaidhriti: 'वैधृति',
};

export const DIGNITY_HI: Record<Dignity, string> = {
  exalted: 'उच्च',
  own: 'स्वराशि',
  friendly: 'मित्र राशि',
  neutral: 'सम',
  enemy: 'शत्रु राशि',
  debilitated: 'नीच',
};

/** Chart labels: one or two letters per graha, as Hindi kundalis print them. */
export const GRAHA_ABBR_HI: Record<string, string> = {
  As: 'ल',
  Su: 'सू',
  Mo: 'चं',
  Ma: 'मं',
  Me: 'बु',
  Ju: 'गु',
  Ve: 'शु',
  Sa: 'श',
  Ra: 'रा',
  Ke: 'के',
};

export const KARANAS_HI: Record<string, string> = {
  Bava: 'बव',
  Balava: 'बालव',
  Kaulava: 'कौलव',
  Taitila: 'तैतिल',
  Gara: 'गर',
  Vanija: 'वणिज',
  'Vishti (Bhadra)': 'विष्टि (भद्रा)',
  Kimstughna: 'किंस्तुघ्न',
  Shakuni: 'शकुनि',
  Chatushpada: 'चतुष्पाद',
  Naga: 'नाग',
};

/** Weekdays and their Sanskrit vara names. */
export const WEEKDAYS_HI: Record<string, string> = {
  Sunday: 'रविवार',
  Monday: 'सोमवार',
  Tuesday: 'मंगलवार',
  Wednesday: 'बुधवार',
  Thursday: 'गुरुवार',
  Friday: 'शुक्रवार',
  Saturday: 'शनिवार',
};

export const LUNAR_MONTHS_HI: Record<string, string> = {
  Chaitra: 'चैत्र',
  Vaishakha: 'वैशाख',
  Jyeshtha: 'ज्येष्ठ',
  Ashadha: 'आषाढ़',
  Shravana: 'श्रावण',
  Bhadrapada: 'भाद्रपद',
  Ashwin: 'आश्विन',
  Kartik: 'कार्तिक',
  Margashirsha: 'मार्गशीर्ष',
  Pausha: 'पौष',
  Magha: 'माघ',
  Phalguna: 'फाल्गुन',
};

export const VARNA_HI: Record<string, string> = {
  Brahmin: 'ब्राह्मण',
  Kshatriya: 'क्षत्रिय',
  Vaishya: 'वैश्य',
  Shudra: 'शूद्र',
};

export const VASHYA_HI: Record<string, string> = {
  Chatushpada: 'चतुष्पद',
  Manava: 'मानव',
  Jalachara: 'जलचर',
  Vanachara: 'वनचर',
  Keeta: 'कीट',
};

export const YONI_HI: Record<string, string> = {
  'Ashwa (horse)': 'अश्व (घोड़ा)',
  'Gaja (elephant)': 'गज (हाथी)',
  'Mesha (goat)': 'मेष (बकरा)',
  'Sarpa (serpent)': 'सर्प (साँप)',
  'Shwan (dog)': 'श्वान (कुत्ता)',
  'Marjar (cat)': 'मार्जार (बिल्ली)',
  'Mushak (rat)': 'मूषक (चूहा)',
  'Gau (cow)': 'गौ (गाय)',
  'Mahisha (buffalo)': 'महिष (भैंस)',
  'Vyaghra (tiger)': 'व्याघ्र (बाघ)',
  'Mriga (deer)': 'मृग (हिरण)',
  'Vanar (monkey)': 'वानर (बंदर)',
  'Nakul (mongoose)': 'नकुल (नेवला)',
  'Simha (lion)': 'सिंह (शेर)',
};

export const GANA_HI: Record<string, string> = {
  Deva: 'देव',
  Manushya: 'मनुष्य',
  Rakshasa: 'राक्षस',
};

export const NADI_HI: Record<string, string> = {
  Adi: 'आदि',
  Madhya: 'मध्य',
  Antya: 'अन्त्य',
};

export const YUNJA_HI: Record<string, string> = {
  Purva: 'पूर्व',
  Madhya: 'मध्य',
  Antya: 'अन्त्य',
};

export const TATVA_HI: Record<string, string> = {
  'Agni (fire)': 'अग्नि',
  'Prithvi (earth)': 'पृथ्वी',
  'Vayu (air)': 'वायु',
  'Jala (water)': 'जल',
};

export const PAYA_HI: Record<string, string> = {
  'Swarna (gold)': 'स्वर्ण (सोना)',
  'Rajat (silver)': 'रजत (चाँदी)',
  'Tamra (copper)': 'ताम्र (ताँबा)',
  'Loha (iron)': 'लोहा',
};

/** Tithi groups of the Ghatak chakra; the numbers stay as they are. */
export const TITHI_GROUPS_HI: Record<string, string> = {
  'Nanda (1, 6, 11)': 'नन्दा (1, 6, 11)',
  'Bhadra (2, 7, 12)': 'भद्रा (2, 7, 12)',
  'Jaya (3, 8, 13)': 'जया (3, 8, 13)',
  'Rikta (4, 9, 14)': 'रिक्ता (4, 9, 14)',
  'Purna (5, 10, 15)': 'पूर्णा (5, 10, 15)',
};

export const TARA_HI: Record<string, string> = {
  Janma: 'जन्म',
  Sampat: 'सम्पत्',
  Vipat: 'विपत्',
  Kshema: 'क्षेम',
  Pratyari: 'प्रत्यरि',
  Sadhaka: 'साधक',
  Vadha: 'वध',
  Mitra: 'मित्र',
  'Ati-mitra': 'अति मित्र',
};

/**
 * Namakshar in Devanagari, pada 1..4 of each nakshatra. Kept per nakshatra because one Roman
 * spelling can stand for two sounds ("Ta" is टा in Purva Phalguni and ता in Swati).
 */
export const SYLLABLES_HI: Record<string, [string, string, string, string]> = {
  Ashwini: ['चू', 'चे', 'चो', 'ला'],
  Bharani: ['ली', 'लू', 'ले', 'लो'],
  Krittika: ['अ', 'ई', 'उ', 'ए'],
  Rohini: ['ओ', 'वा', 'वी', 'वू'],
  Mrigashira: ['वे', 'वो', 'का', 'की'],
  Ardra: ['कू', 'घ', 'ङ', 'छ'],
  Punarvasu: ['के', 'को', 'हा', 'ही'],
  Pushya: ['हू', 'हे', 'हो', 'डा'],
  Ashlesha: ['डी', 'डू', 'डे', 'डो'],
  Magha: ['मा', 'मी', 'मू', 'मे'],
  'Purva Phalguni': ['मो', 'टा', 'टी', 'टू'],
  'Uttara Phalguni': ['टे', 'टो', 'पा', 'पी'],
  Hasta: ['पू', 'ष', 'ण', 'ठ'],
  Chitra: ['पे', 'पो', 'रा', 'री'],
  Swati: ['रू', 'रे', 'रो', 'ता'],
  Vishakha: ['ती', 'तू', 'ते', 'तो'],
  Anuradha: ['ना', 'नी', 'नू', 'ने'],
  Jyeshtha: ['नो', 'या', 'यी', 'यू'],
  Mula: ['ये', 'यो', 'भा', 'भी'],
  'Purva Ashadha': ['भू', 'धा', 'फा', 'ढा'],
  'Uttara Ashadha': ['भे', 'भो', 'जा', 'जी'],
  Shravana: ['खी', 'खू', 'खे', 'खो'],
  Dhanishta: ['गा', 'गी', 'गू', 'गे'],
  Shatabhisha: ['गो', 'सा', 'सी', 'सू'],
  'Purva Bhadrapada': ['से', 'सो', 'दा', 'दी'],
  'Uttara Bhadrapada': ['दू', 'थ', 'झ', 'ञ'],
  Revati: ['दे', 'दो', 'चा', 'ची'],
};

/** Jaimini chara karakas by code. */
export const CHARA_KARAKAS_HI: Record<string, string> = {
  AK: 'आत्मकारक',
  AmK: 'अमात्यकारक',
  BK: 'भ्रातृकारक',
  MK: 'मातृकारक',
  PK: 'पुत्रकारक',
  GK: 'ज्ञातिकारक',
  DK: 'दाराकारक',
};

/** Divisional charts by code: name, and what each is read for. */
export const VARGAS_HI: Record<string, { name: string; signifies: string }> = {
  D1: { name: 'राशि', signifies: 'शरीर और पूरा जीवन' },
  D2: { name: 'होरा', signifies: 'धन' },
  D3: { name: 'द्रेष्काण', signifies: 'भाई-बहन और साहस' },
  D4: { name: 'चतुर्थांश', signifies: 'घर, सम्पत्ति और भाग्य' },
  D7: { name: 'सप्तमांश', signifies: 'संतान' },
  D9: { name: 'नवांश', signifies: 'जीवनसाथी, धर्म और आन्तरिक बल' },
  D10: { name: 'दशमांश', signifies: 'करियर और प्रतिष्ठा' },
  D12: { name: 'द्वादशांश', signifies: 'माता-पिता' },
  D16: { name: 'षोडशांश', signifies: 'वाहन और सुख-सुविधा' },
  D20: { name: 'विंशांश', signifies: 'आध्यात्मिक साधना' },
  D24: { name: 'चतुर्विंशांश', signifies: 'विद्या और शिक्षा' },
  D27: { name: 'भांश', signifies: 'बल और दुर्बलता' },
  D30: { name: 'त्रिंशांश', signifies: 'कठिनाइयाँ और स्वास्थ्य' },
  D40: { name: 'खवेदांश', signifies: 'मातृ पक्ष और शुभ फल' },
  D45: { name: 'अक्षवेदांश', signifies: 'पितृ पक्ष और स्वभाव' },
  D60: { name: 'षष्ट्यंश', signifies: 'पूर्व कर्म; हर कुंडली के साथ देखें' },
};

/** Book and chapter names in the "Source" lines, as stored in the knowledge files. */
export const SOURCE_BOOKS_HI: Record<string, string> = {
  'Brihat Parashara Hora Shastra (tr. R. Santhanam)': 'बृहत् पाराशर होरा शास्त्र (अनु. आर. संथानम)',
  'Phaladeepika (Mantreswara)': 'फलदीपिका (मंत्रेश्वर)',
  'Popular almanac tradition': 'प्रचलित पंचांग परंपरा',
};

export const SOURCE_CHAPTERS_HI: Record<string, string> = {
  'Ch. 36, Various Yogas': 'अध्याय 36, विविध योग',
  'Ch. 37, Lunar Yogas': 'अध्याय 37, चन्द्र योग',
  'Ch. 37, Lunar Yogas (with its cancellation by kendra grahas)':
    'अध्याय 37, चन्द्र योग (केंद्र के ग्रहों से भंग सहित)',
  'Ch. 38, Solar Yogas': 'अध्याय 38, सूर्य योग',
  'Ch. 39, Raja Yogas': 'अध्याय 39, राज योग',
  'Ch. 41, Combinations for Wealth': 'अध्याय 41, धन योग',
  'Ch. 75, Pancha Mahapurusha Yogas': 'अध्याय 75, पंच महापुरुष योग',
  'Ch. 6, Yogas': 'अध्याय 6, योग',
  'Ch. 6, Yogas (Viparita Raja)': 'अध्याय 6, योग (विपरीत राज)',
  'Ch. 6, Yogas (Parivartana)': 'अध्याय 6, योग (परिवर्तन)',
  'Ch. 7, Raja Yogas (Neecha Bhanga)': 'अध्याय 7, राज योग (नीच भंग)',
  'Ch. 26, Gochara (transits)': 'अध्याय 26, गोचर',
  'Bhava principles: house lord, karaka, occupants and dasha (chapter numbers to confirm)':
    'भाव के सिद्धांत: भावेश, कारक, स्थित ग्रह और दशा (अध्याय संख्या की पुष्टि शेष)',
  'Effects of the dashas and antardashas (chapter numbers to confirm)':
    'दशा और अंतर्दशा के फल (अध्याय संख्या की पुष्टि शेष)',
  'Effects of the lords of the houses (chapter number to confirm)':
    'भावेशों के फल (अध्याय संख्या की पुष्टि शेष)',
  'Effects of the grahas in the twelve houses (chapter number to confirm)':
    'बारह भावों में ग्रहों के फल (अध्याय संख्या की पुष्टि शेष)',
  'Graha shanti — remedial measures for the grahas (chapter numbers to confirm)':
    'ग्रह शांति के उपाय (अध्याय संख्या की पुष्टि शेष)',
  'Graha shanti practice: beej mantras and japa counts': 'ग्रह शांति: बीज मंत्र और जप संख्या',
  'Devotional and service practices for the grahas': 'ग्रहों के लिए भक्ति और सेवा के उपाय',
  'Ratna (gemstone) practice': 'रत्न धारण परंपरा',
};

/** Everything above in one object, for the app's bundled `names-hi.json`. */
export const JYOTISH_NAMES_HI = {
  sign: Object.fromEntries(SIGNS.map((s, i) => [s, SIGNS_HI[i]])),
  graha: {
    Ascendant: 'लग्न',
    ...Object.fromEntries(GRAHA_ORDER.map((c) => [GRAHAS[c].name, GRAHA_NAMES_HI[c]])),
  },
  grahaAbbr: GRAHA_ABBR_HI,
  dignity: DIGNITY_HI,
  nakshatra: NAKSHATRAS_HI,
  tithi: TITHIS_HI,
  yoga: PANCHANG_YOGAS_HI,
  karana: KARANAS_HI,
  weekday: WEEKDAYS_HI,
  month: LUNAR_MONTHS_HI,
  varna: VARNA_HI,
  vashya: VASHYA_HI,
  yoni: YONI_HI,
  gana: GANA_HI,
  nadi: NADI_HI,
  yunja: YUNJA_HI,
  tatva: TATVA_HI,
  paya: PAYA_HI,
  tithiGroup: TITHI_GROUPS_HI,
  charaKaraka: CHARA_KARAKAS_HI,
  syllables: SYLLABLES_HI,
  varga: VARGAS_HI,
  book: SOURCE_BOOKS_HI,
  chapter: SOURCE_CHAPTERS_HI,
};
