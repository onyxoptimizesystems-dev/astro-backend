/**
 * Texts for the dasha readings (K2). Behaviour is data: a dasha lord's reading is assembled from
 * the themes of the houses it rules and occupies, its dignity and its placement; a sub-period is
 * read by the house its lord occupies counted from the parent period's lord.
 *
 * Principle (BPHS, effects of dashas and antardashas, paraphrased): a period lord gives the
 * results of the houses it owns and occupies, better when dignified and in a kendra or trikona;
 * an antardasha lord in a kendra or trikona from the mahadasha lord helps, in the 6th, 8th or
 * 12th from it brings obstacles. Softened wording; nothing about death or longevity.
 */
import { BPHS_BOOK } from '../constants';
import type { Dignity } from '../interfaces/kundali.interface';
import type { DashaRelation } from '../interfaces/dasha.interface';
import type { KundaliSource } from '../interfaces/yoga.interface';

export const DASHA_MEANING_SOURCE: KundaliSource = {
  book: BPHS_BOOK,
  chapter: 'Effects of the dashas and antardashas (chapter numbers to confirm)',
  note: 'Provisional: chapter, verse and page to confirm in expert review',
  noteHi: 'अस्थायी: अध्याय, श्लोक और पृष्ठ की पुष्टि विशेषज्ञ समीक्षा में शेष',
};

/** What each house (from the lagna) stands for, short. */
export const HOUSE_THEMES: Record<number, { en: string; hi: string }> = {
  1: { en: 'self and health', hi: 'स्वयं और स्वास्थ्य' },
  2: { en: 'family, speech and savings', hi: 'परिवार, वाणी और संचित धन' },
  3: { en: 'courage, siblings and effort', hi: 'पराक्रम, भाई-बहन और प्रयास' },
  4: { en: 'home, mother and comforts', hi: 'घर, माता और सुख' },
  5: { en: 'learning, children and creativity', hi: 'विद्या, संतान और रचनात्मकता' },
  6: { en: 'work, rivals and health routines', hi: 'सेवा, प्रतिस्पर्धा और दिनचर्या' },
  7: { en: 'partnership and marriage', hi: 'साझेदारी और विवाह' },
  8: { en: 'change, research and hidden matters', hi: 'परिवर्तन, शोध और रहस्य' },
  9: { en: 'fortune, teachers and dharma', hi: 'भाग्य, गुरु और धर्म' },
  10: { en: 'career and status', hi: 'कर्म और प्रतिष्ठा' },
  11: { en: 'gains and friends', hi: 'लाभ और मित्र' },
  12: { en: 'expenses, travel abroad and rest', hi: 'व्यय, विदेश यात्रा और विश्राम' },
};

/** One sentence per dignity of the dasha lord. */
export const DIGNITY_PHRASES: Record<Dignity, { en: string; hi: string }> = {
  exalted: {
    en: 'Exalted, it is well able to give good results.',
    hi: 'उच्च का होने से यह शुभ फल देने में सक्षम है।',
  },
  own: {
    en: 'In its own sign, it acts with confidence.',
    hi: 'स्वराशि में होने से यह आत्मविश्वास से फल देता है।',
  },
  friendly: {
    en: "In a friend's sign, it finds support.",
    hi: 'मित्र राशि में होने से इसे सहयोग मिलता है।',
  },
  neutral: {
    en: 'In a neutral sign, results follow effort.',
    hi: 'सम राशि में होने से फल प्रयास के अनुसार मिलते हैं।',
  },
  enemy: {
    en: "In an enemy's sign, results may need more effort.",
    hi: 'शत्रु राशि में होने से फल के लिए अधिक प्रयास लग सकता है।',
  },
  debilitated: {
    en: 'Debilitated, it gives its best after patience and steady work.',
    hi: 'नीच का होने से यह धैर्य और निरंतर परिश्रम के बाद अच्छा फल देता है।',
  },
};

export const PLACEMENT_PHRASES = {
  good: {
    en: 'From a kendra or trikona, its period tends to bring these matters forward.',
    hi: 'केन्द्र या त्रिकोण में होने से इसकी दशा में ये विषय आगे बढ़ते हैं।',
  },
  hard: {
    en: 'From the 6th, 8th or 12th house, its period asks for patience and care in these matters.',
    hi: 'षष्ठ, अष्टम या द्वादश भाव में होने से इसकी दशा में इन विषयों में धैर्य और सावधानी चाहिए।',
  },
  neutral: { en: '', hi: '' },
  combust: {
    en: 'Being close to the Sun (combust), its results may come more quietly.',
    hi: 'सूर्य के निकट (अस्त) होने से इसके फल धीरे-धीरे मिल सकते हैं।',
  },
};

/** Sentences joined with {owned} / {house} / {theme} / {dispositor} placeholders. */
export const LORD_TEMPLATES = {
  rules: {
    en: '{graha} rules {owned} and sits in house {house} ({theme}).',
    hi: '{grahaHi} {ownedHi} के स्वामी हैं और भाव {house} ({themeHi}) में स्थित हैं।',
  },
  node: {
    en: '{graha} sits in house {house} ({theme}) and acts for its sign lord, {dispositor}.',
    hi: '{grahaHi} भाव {house} ({themeHi}) में हैं और अपने राशि-स्वामी {dispositorHi} के अनुसार फल देते हैं।',
  },
  owned: { en: 'house {h} ({theme})', hi: 'भाव {h} ({themeHi})' },
};

/** Sub-period lord counted from the parent lord's sign. */
export const DASHA_RELATIONS: DashaRelation[] = [
  {
    code: 'together',
    houses: [1],
    tone: 'mixed',
    text: 'The sub-period lord sits with the main period lord, so the two blend their results.',
    textHi: 'उप-दशा स्वामी मुख्य दशा स्वामी के साथ है, इसलिए दोनों के फल मिलकर आते हैं।',
  },
  {
    code: 'kendra-trikona',
    houses: [4, 5, 7, 9, 10],
    tone: 'supportive',
    text: 'The sub-period lord is in a kendra or trikona from the main period lord, so this time tends to support the main period.',
    textHi:
      'उप-दशा स्वामी मुख्य दशा स्वामी से केन्द्र या त्रिकोण में है, इसलिए यह समय मुख्य दशा का सहयोग करता है।',
  },
  {
    code: 'effort-gain',
    houses: [2, 3, 11],
    tone: 'mixed',
    text: 'The sub-period lord is in the 2nd, 3rd or 11th from the main period lord: effort brings gains, with some ups and downs.',
    textHi:
      'उप-दशा स्वामी मुख्य दशा स्वामी से द्वितीय, तृतीय या एकादश में है: प्रयास से लाभ, कुछ उतार-चढ़ाव के साथ।',
  },
  {
    code: 'dusthana',
    houses: [6, 8, 12],
    tone: 'testing',
    text: 'The sub-period lord is in the 6th, 8th or 12th from the main period lord, so this time may bring friction or delays; keep plans flexible.',
    textHi:
      'उप-दशा स्वामी मुख्य दशा स्वामी से षष्ठ, अष्टम या द्वादश में है, इसलिए इस समय कुछ रुकावट या देरी हो सकती है; योजनाओं में लचीलापन रखें।',
  },
];

export const DASHA_NOTES: { text: string; textHi: string }[] = [
  {
    text: 'Each period is read from its lord: the houses it rules and occupies, its dignity, and for a sub-period its position from the main period lord. These are tendencies, not fixed events.',
    textHi:
      'हर दशा उसके स्वामी से पढ़ी गई है: वह किन भावों का स्वामी है और कहाँ बैठा है, उसकी गरिमा, और उप-दशा में मुख्य दशा स्वामी से उसकी स्थिति। ये प्रवृत्तियाँ हैं, निश्चित घटनाएँ नहीं।',
  },
  {
    text: 'Yogini dasha is a shorter 36-year cycle that many astrologers use alongside Vimshottari to confirm timing.',
    textHi:
      'योगिनी दशा 36 वर्ष का छोटा चक्र है, जिसे कई ज्योतिषी समय की पुष्टि के लिए विंशोत्तरी के साथ देखते हैं।',
  },
];
