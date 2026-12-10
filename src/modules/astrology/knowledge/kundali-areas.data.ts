/**
 * The five life-area readings (career, marriage, health, finance, education). Behaviour is data:
 * each area names the houses it reads, its karaka and the sentence for each tone; the factor
 * sentences are templates filled by engine/prediction.engine.ts. English is unchanged from the
 * earlier code text; Hindi added in K3. Softened: health stays general, never a diagnosis.
 */
import { BPHS_BOOK } from '../constants';
import type { BiText, PredictionAreaRule } from '../constants';
import type { KundaliSource } from '../interfaces/yoga.interface';

export const AREA_SOURCE: KundaliSource = {
  book: BPHS_BOOK,
  chapter: 'Bhava principles: house lord, karaka, occupants and dasha (chapter numbers to confirm)',
  note: 'Provisional: our own rules in Parashari terms; chapter, verse and page to confirm in expert review',
  noteHi:
    'अस्थायी: पराशरी सिद्धांतों पर आधारित हमारे अपने नियम; अध्याय, श्लोक और पृष्ठ की पुष्टि विशेषज्ञ समीक्षा में शेष',
};

export const PREDICTION_AREAS: PredictionAreaRule[] = [
  {
    area: 'career',
    title: 'Career & status',
    titleHi: 'करियर और प्रतिष्ठा',
    houses: [10],
    karaka: 'Sa',
    theme: { en: 'work and standing', hi: 'कार्य और प्रतिष्ठा' },
    tone: {
      favourable: {
        en: 'Work is a strong area of the chart. Steady effort tends to be noticed, and positions of responsibility come naturally.',
        hi: 'कार्य कुंडली का बलवान क्षेत्र है। निरंतर प्रयास पर ध्यान जाता है, और ज़िम्मेदारी के पद स्वाभाविक रूप से मिलते हैं।',
      },
      mixed: {
        en: 'Career shows both support and friction. Progress comes, but usually through persistence rather than quick breaks.',
        hi: 'करियर में सहयोग और रुकावट दोनों दिखते हैं। उन्नति होती है, पर प्रायः जल्दी अवसर से नहीं, लगन से।',
      },
      challenging: {
        en: 'Career needs patience. Changes of direction or delays are likely before things settle; discipline and skill-building pay off over time.',
        hi: 'करियर में धैर्य चाहिए। स्थिरता से पहले दिशा-परिवर्तन या देरी संभव है; अनुशासन और कौशल-विकास समय के साथ फल देते हैं।',
      },
    },
    active: {
      en: 'The running dasha touches this area, so career matters are likely to be in focus in the current period.',
      hi: 'चल रही दशा इस क्षेत्र को छूती है, इसलिए इस समय करियर के विषय प्रमुख रहने की संभावना है।',
    },
  },
  {
    area: 'marriage',
    title: 'Marriage & partnership',
    titleHi: 'विवाह और साझेदारी',
    houses: [7],
    karaka: 'Ve',
    theme: { en: 'partnership', hi: 'साझेदारी' },
    tone: {
      favourable: {
        en: 'Partnerships are well supported. Relationships tend to bring help and harmony, and the spouse is likely to be a source of strength.',
        hi: 'साझेदारी को अच्छा सहयोग है। संबंध सहायता और सामंजस्य लाते हैं, और जीवनसाथी शक्ति का स्रोत होने की संभावना है।',
      },
      mixed: {
        en: 'Partnership is a learning area: there is real support, along with differences that need patience and open talk.',
        hi: 'साझेदारी सीखने का क्षेत्र है: सच्चा सहयोग है, साथ में कुछ मतभेद भी, जिनके लिए धैर्य और खुली बातचीत चाहिए।',
      },
      challenging: {
        en: 'Relationships need care. Delays or differences of view are indicated; mutual respect and clear communication matter more than usual.',
        hi: 'संबंधों में सावधानी चाहिए। देरी या विचारों में अंतर संभव है; आपसी सम्मान और स्पष्ट बातचीत सामान्य से अधिक महत्वपूर्ण हैं।',
      },
    },
    active: {
      en: 'The running dasha touches this area, so relationship and partnership questions are likely to come up now.',
      hi: 'चल रही दशा इस क्षेत्र को छूती है, इसलिए अभी संबंध और साझेदारी के प्रश्न सामने आ सकते हैं।',
    },
  },
  {
    area: 'health',
    title: 'Health & vitality',
    titleHi: 'स्वास्थ्य और ऊर्जा',
    // The lagna only: a weak 6th lord classically reduces illness, so it is not scored.
    houses: [1],
    karaka: 'Su',
    theme: { en: 'body and vitality', hi: 'शरीर और ऊर्जा' },
    tone: {
      favourable: {
        en: 'Constitution looks sound, with good recovery. Keeping a regular routine helps preserve this strength.',
        hi: 'शारीरिक बल अच्छा दिखता है और स्वस्थ होने की क्षमता भी। नियमित दिनचर्या इस बल को बनाए रखती है।',
      },
      mixed: {
        en: 'Health is generally fine but uneven. Rest, diet and routine make a visible difference.',
        hi: 'स्वास्थ्य सामान्यतः ठीक है पर एक-सा नहीं। विश्राम, आहार और दिनचर्या से स्पष्ट अंतर आता है।',
      },
      challenging: {
        en: 'Vitality needs looking after. Regular check-ups and steady habits are advised; this is a general tendency, not a diagnosis.',
        hi: 'ऊर्जा का ध्यान रखना चाहिए। नियमित जाँच और स्थिर आदतें उचित हैं; यह सामान्य प्रवृत्ति है, कोई निदान नहीं।',
      },
    },
    active: {
      en: 'The running dasha touches this area, so give health and daily routine extra attention in this period.',
      hi: 'चल रही दशा इस क्षेत्र को छूती है, इसलिए इस समय स्वास्थ्य और दिनचर्या पर अधिक ध्यान दें।',
    },
  },
  {
    area: 'finance',
    title: 'Wealth & gains',
    titleHi: 'धन और लाभ',
    houses: [2, 11],
    karaka: 'Ju',
    theme: { en: 'savings and gains', hi: 'बचत और लाभ' },
    tone: {
      favourable: {
        en: 'Money matters are well placed. Savings tend to grow and gains come through own effort and good contacts.',
        hi: 'धन के विषय अच्छे हैं। बचत बढ़ती है और अपने प्रयास व अच्छे संपर्कों से लाभ मिलता है।',
      },
      mixed: {
        en: 'Finances rise and dip. Gains come, but planned saving matters more than windfalls.',
        hi: 'धन में उतार-चढ़ाव रहता है। लाभ मिलता है, पर अचानक लाभ से अधिक योजनाबद्ध बचत महत्वपूर्ण है।',
      },
      challenging: {
        en: 'Finances need caution. Avoid risky ventures and lending; slow, steady saving works best.',
        hi: 'धन में सावधानी चाहिए। जोखिम भरे काम और उधार देने से बचें; धीमी, स्थिर बचत सबसे अच्छी है।',
      },
    },
    active: {
      en: 'The running dasha touches this area, so income, savings and gains are likely to be in focus now.',
      hi: 'चल रही दशा इस क्षेत्र को छूती है, इसलिए अभी आय, बचत और लाभ प्रमुख रहने की संभावना है।',
    },
  },
  {
    area: 'education',
    title: 'Education & learning',
    titleHi: 'शिक्षा और ज्ञान',
    houses: [5, 4],
    karaka: 'Me',
    theme: { en: 'learning and intellect', hi: 'विद्या और बुद्धि' },
    tone: {
      favourable: {
        en: 'Learning comes easily. Studies, research and skill-building are well supported.',
        hi: 'सीखना सहज है। पढ़ाई, शोध और कौशल-विकास को अच्छा सहयोग है।',
      },
      mixed: {
        en: 'Studies show good ability with some interruptions; focus and a fixed routine help.',
        hi: 'पढ़ाई में अच्छी क्षमता है, कुछ रुकावटों के साथ; एकाग्रता और नियत दिनचर्या सहायक हैं।',
      },
      challenging: {
        en: 'Learning needs extra effort. Breaks or changes in studies are possible; practical, hands-on learning may suit better.',
        hi: 'सीखने में अतिरिक्त प्रयास चाहिए। पढ़ाई में विराम या बदलाव संभव है; व्यावहारिक तरीके से सीखना अधिक उपयुक्त हो सकता है।',
      },
    },
    active: {
      en: 'The running dasha touches this area, so study, exams or new skills are likely to be in focus now.',
      hi: 'चल रही दशा इस क्षेत्र को छूती है, इसलिए अभी पढ़ाई, परीक्षा या नए कौशल प्रमुख रहने की संभावना है।',
    },
  },
];

/**
 * Factor sentences. Placeholders: {role}/{roleHi} (e.g. "10th-house lord"), {graha}/{grahaHi},
 * {dignity}/{dignityHi}, {sign}/{signHi}, {houseOrd} (e.g. "10th"), {house}, {theme}/{themeHi},
 * {ratio}, {bindus}.
 */
export const AREA_FACTORS: Record<
  | 'dignity'
  | 'strongHouse'
  | 'hardHouse'
  | 'combust'
  | 'karaka'
  | 'shadbalaStrong'
  | 'shadbalaWeak'
  | 'savStrong'
  | 'savWeak'
  | 'benefic'
  | 'malefic',
  BiText
> = {
  dignity: {
    en: '{role} {graha} is {dignity} in {sign}.',
    hi: '{roleHi} {grahaHi} {signHi} में {dignityHi} हैं।',
  },
  strongHouse: {
    en: '{role} {graha} sits in the {houseOrd} house, a strong house.',
    hi: '{roleHi} {grahaHi} भाव {house} में हैं, जो बलवान भाव है।',
  },
  hardHouse: {
    en: '{role} {graha} sits in the {houseOrd} house, a difficult house.',
    hi: '{roleHi} {grahaHi} भाव {house} में हैं, जो कठिन भाव है।',
  },
  combust: {
    en: '{role} {graha} is combust (too close to the Sun).',
    hi: '{roleHi} {grahaHi} अस्त हैं (सूर्य के बहुत निकट)।',
  },
  karaka: {
    en: 'Karaka {graha} (significator of {theme}) is {dignity}.',
    hi: 'कारक {grahaHi} ({themeHi} के कारक) {dignityHi} हैं।',
  },
  shadbalaStrong: {
    en: '{graha} has enough Shad Bala ({ratio}× required).',
    hi: '{grahaHi} का षड्बल पर्याप्त है (आवश्यक का {ratio} गुना)।',
  },
  shadbalaWeak: {
    en: '{graha} has low Shad Bala ({ratio}× required).',
    hi: '{grahaHi} का षड्बल कम है (आवश्यक का {ratio} गुना)।',
  },
  savStrong: {
    en: 'The {houseOrd} house ({sign}) has {bindus} Ashtakavarga bindus — well supported.',
    hi: 'भाव {house} ({signHi}) में {bindus} अष्टकवर्ग बिंदु हैं — अच्छा सहयोग।',
  },
  savWeak: {
    en: 'The {houseOrd} house ({sign}) has only {bindus} Ashtakavarga bindus.',
    hi: 'भाव {house} ({signHi}) में केवल {bindus} अष्टकवर्ग बिंदु हैं।',
  },
  benefic: {
    en: 'Benefic {graha} occupies the {houseOrd} house.',
    hi: 'शुभ ग्रह {grahaHi} भाव {house} में हैं।',
  },
  malefic: {
    en: '{graha} occupies the {houseOrd} house and tests it.',
    hi: '{grahaHi} भाव {house} में हैं और उसकी परीक्षा लेते हैं।',
  },
};

/** Role of a house lord in a factor sentence. */
export const AREA_LORD_ROLE: BiText = { en: '{houseOrd}-house lord', hi: 'भाव {house} के स्वामी' };

/** Dignity words in factor sentences (English as the code wrote them). */
export const AREA_DIGNITY_WORDS: Record<string, BiText> = {
  exalted: { en: 'exalted', hi: 'उच्च' },
  own: { en: 'own', hi: 'स्वराशि' },
  friendly: { en: 'friendly', hi: 'मित्र-राशिस्थ' },
  neutral: { en: 'neutral', hi: 'सम-राशिस्थ' },
  enemy: { en: 'enemy', hi: 'शत्रु-राशिस्थ' },
  debilitated: { en: 'debilitated', hi: 'नीच' },
};

export const PREDICTION_NOTES: BiText[] = [
  {
    en: 'Readings come from our own rules: each area is scored from its house lord, its natural significator (karaka), Shad Bala, Sarvashtakavarga bindus, the grahas in the house, and the running Vimshottari dasha.',
    hi: 'ये फल हमारे अपने नियमों से हैं: हर क्षेत्र को उसके भाव-स्वामी, नैसर्गिक कारक, षड्बल, सर्वाष्टकवर्ग बिंदु, भाव में स्थित ग्रहों और चल रही विंशोत्तरी दशा से आँका गया है।',
  },
  {
    en: 'They show tendencies, not certainties. For important decisions, consult a qualified astrologer.',
    hi: 'ये प्रवृत्तियाँ हैं, निश्चितताएँ नहीं। महत्वपूर्ण निर्णयों के लिए योग्य ज्योतिषी से परामर्श करें।',
  },
];
