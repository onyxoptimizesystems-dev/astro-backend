/**
 * Classical yogas checked in every Janam Kundali (K1). Behaviour is data: each yoga is a
 * json-logic condition over engine/kundali-facts.builder.ts, checked on the whole chart or once
 * per item of `grahas`, `links` (two linked house lords) or `lords` (where each house lord sits).
 *
 * Wording is our own paraphrase of the books, softened ("tends to", "supports"), never "will".
 * Chapters follow R. Santhanam's BPHS translation and Mantreswara's Phaladeepika; verse and page
 * numbers are still to be confirmed against the books (`note`).
 */
import type { RulesLogic } from 'json-logic-js';
import {
  BPHS_BOOK,
  GrahaCode,
  KENDRAS,
  PHALADEEPIKA_BOOK,
  SOURCE_TO_CONFIRM,
  SOURCE_TO_CONFIRM_HI,
  TRADITION_SOURCE,
  TRIKONAS,
} from '../constants';
import type { KundaliSource, YogaDefinition } from '../interfaces/yoga.interface';

const v = (name: string) => ({ var: name });
const eq = (name: string, value: unknown) => ({ '==': [v(name), value] }) as RulesLogic;
const gte = (name: string, value: number) => ({ '>=': [v(name), value] }) as RulesLogic;
const oneOf = (name: string, values: unknown[]) => ({ in: [v(name), values] }) as RulesLogic;
const all = (...xs: RulesLogic[]) => ({ and: xs }) as RulesLogic;
const any = (...xs: RulesLogic[]) => ({ or: xs }) as RulesLogic;
const not = (x: RulesLogic) => ({ '!': [x] }) as RulesLogic;

const bphs = (chapter: string): KundaliSource => ({
  book: BPHS_BOOK,
  chapter,
  note: SOURCE_TO_CONFIRM,
  noteHi: SOURCE_TO_CONFIRM_HI,
});
const pd = (chapter: string): KundaliSource => ({
  book: PHALADEEPIKA_BOOK,
  chapter,
  note: SOURCE_TO_CONFIRM,
  noteHi: SOURCE_TO_CONFIRM_HI,
});

/** Pancha Mahapurusha: the graha in a kendra from the lagna, in its own or exaltation sign. */
function mahapurusha(
  code: string,
  graha: GrahaCode,
  name: string,
  nameHi: string,
  result: string,
  resultHi: string,
): YogaDefinition {
  return {
    code,
    category: 'mahapurusha',
    effect: 'shubh',
    name,
    nameHi,
    result,
    resultHi,
    over: 'grahas',
    condition: all(
      eq('code', graha),
      oneOf('house', KENDRAS),
      oneOf('dignity', ['own', 'exalted']),
    ),
    why: '{graha} in house {house} (a kendra), in its {dignityText} sign {signName}.',
    whyHi: '{grahaHi} भाव {house} (केन्द्र) में, {signNameHi} राशि में ({dignityTextHi})।',
    source: bphs('Ch. 75, Pancha Mahapurusha Yogas'),
  };
}

const kendraTrikona = any(
  all(oneOf('a', KENDRAS), oneOf('b', TRIKONAS)),
  all(oneOf('a', TRIKONAS), oneOf('b', KENDRAS)),
);
const WEALTH_HOUSES = [1, 2, 5, 9, 11];
const LINK_WHY = 'Lord of house {a} ({lordAName}) and lord of house {b} ({lordBName}) {kind}.';
const LINK_WHY_HI = 'भाव {a} के स्वामी ({lordANameHi}) और भाव {b} के स्वामी ({lordBNameHi}) {kindHi}।';
const LORD_WHY = 'Lord of house {house} ({lordName}) sits in house {inHouse}.';
const LORD_WHY_HI = 'भाव {house} के स्वामी ({lordNameHi}) भाव {inHouse} में स्थित हैं।';

export const KUNDALI_YOGAS: YogaDefinition[] = [
  // ── Pancha Mahapurusha ──
  mahapurusha(
    'YOGA-RUCHAKA',
    'Ma',
    'Ruchaka yoga',
    'रुचक योग',
    'Mars gives courage, drive and a strong body; leadership in action-oriented work is supported.',
    'मंगल साहस, ऊर्जा और सुदृढ़ शरीर देता है; कर्मठ कार्यों में नेतृत्व का योग बनता है।',
  ),
  mahapurusha(
    'YOGA-BHADRA',
    'Me',
    'Bhadra yoga',
    'भद्र योग',
    'Mercury favours a sharp intellect, good speech and skill in learning, trade or writing.',
    'बुध तीव्र बुद्धि, मधुर वाणी और विद्या, व्यापार या लेखन में कुशलता देता है।',
  ),
  mahapurusha(
    'YOGA-HAMSA',
    'Ju',
    'Hamsa yoga',
    'हंस योग',
    'Jupiter supports wisdom, good conduct and respect; teaching, advice and dharma come naturally.',
    'गुरु ज्ञान, सदाचार और सम्मान देता है; शिक्षा, परामर्श और धर्म में रुचि स्वाभाविक रहती है।',
  ),
  mahapurusha(
    'YOGA-MALAVYA',
    'Ve',
    'Malavya yoga',
    'मालव्य योग',
    'Venus favours comfort, charm, artistic taste and a pleasant family life.',
    'शुक्र सुख-सुविधा, आकर्षण, कलात्मक रुचि और सुखद पारिवारिक जीवन देता है।',
  ),
  mahapurusha(
    'YOGA-SASA',
    'Sa',
    'Sasa yoga',
    'शश योग',
    'Saturn gives endurance, discipline and the ability to manage people and large tasks.',
    'शनि धैर्य, अनुशासन और लोगों व बड़े कार्यों को सँभालने की क्षमता देता है।',
  ),

  // ── Lunar yogas ──
  {
    code: 'YOGA-GAJAKESARI',
    category: 'lunar',
    effect: 'shubh',
    name: 'Gaja Kesari yoga',
    nameHi: 'गजकेसरी योग',
    result:
      'Jupiter supporting the Moon tends to bring good name, a steady mind and help from others.',
    resultHi: 'चन्द्र को गुरु का सहयोग यश, स्थिर मन और दूसरों से सहायता दिलाता है।',
    over: 'grahas',
    condition: all(eq('code', 'Ju'), oneOf('houseFromMoon', KENDRAS)),
    why: 'Jupiter in house {houseFromMoon} from the Moon (a kendra).',
    whyHi: 'गुरु चन्द्र से भाव {houseFromMoon} (केन्द्र) में।',
    source: bphs('Ch. 36, Various Yogas'),
  },
  {
    code: 'YOGA-AMALA',
    category: 'other',
    effect: 'shubh',
    name: 'Amala yoga',
    nameHi: 'अमल योग',
    result: 'A benefic in the 10th favours a clean reputation and work that earns lasting respect.',
    resultHi: 'दशम में शुभ ग्रह निर्मल यश और स्थायी सम्मान देने वाले कर्म का संकेत है।',
    over: 'grahas',
    condition: all(
      oneOf('code', ['Me', 'Ju', 'Ve']),
      any(eq('house', 10), eq('houseFromMoon', 10)),
    ),
    why: '{graha} in the 10th house from the lagna or the Moon.',
    whyHi: '{grahaHi} लग्न या चन्द्र से दशम भाव में।',
    source: bphs('Ch. 36, Various Yogas'),
  },
  {
    code: 'YOGA-SUNAPHA',
    category: 'lunar',
    effect: 'shubh',
    name: 'Sunapha yoga',
    nameHi: 'सुनफा योग',
    result: 'Grahas after the Moon support self-earned wealth, a good intellect and reputation.',
    resultHi: 'चन्द्र से आगे ग्रह स्व-अर्जित धन, अच्छी बुद्धि और यश में सहायक होते हैं।',
    condition: all(gte('moon.second', 1), eq('moon.twelfth', 0)),
    why: '{moonSecondNames} in the 2nd from the Moon, none in the 12th.',
    whyHi: 'चन्द्र से द्वितीय में {moonSecondNamesHi}, द्वादश में कोई नहीं।',
    grahas: ['Mo'],
    source: bphs('Ch. 37, Lunar Yogas'),
  },
  {
    code: 'YOGA-ANAPHA',
    category: 'lunar',
    effect: 'shubh',
    name: 'Anapha yoga',
    nameHi: 'अनफा योग',
    result: 'Grahas before the Moon support good health, a pleasant manner and contentment.',
    resultHi: 'चन्द्र से पीछे ग्रह अच्छा स्वास्थ्य, विनम्र स्वभाव और संतोष देते हैं।',
    condition: all(gte('moon.twelfth', 1), eq('moon.second', 0)),
    why: '{moonTwelfthNames} in the 12th from the Moon, none in the 2nd.',
    whyHi: 'चन्द्र से द्वादश में {moonTwelfthNamesHi}, द्वितीय में कोई नहीं।',
    grahas: ['Mo'],
    source: bphs('Ch. 37, Lunar Yogas'),
  },
  {
    code: 'YOGA-DURUDHARA',
    category: 'lunar',
    effect: 'shubh',
    name: 'Durudhara yoga',
    nameHi: 'दुरुधरा योग',
    result: 'Grahas on both sides of the Moon favour comforts, means and a generous nature.',
    resultHi: 'चन्द्र के दोनों ओर ग्रह सुख-साधन, संपन्नता और उदार स्वभाव देते हैं।',
    condition: all(gte('moon.second', 1), gte('moon.twelfth', 1)),
    why: '{moonSecondNames} in the 2nd and {moonTwelfthNames} in the 12th from the Moon.',
    whyHi: 'चन्द्र से द्वितीय में {moonSecondNamesHi} और द्वादश में {moonTwelfthNamesHi}।',
    grahas: ['Mo'],
    source: bphs('Ch. 37, Lunar Yogas'),
  },
  {
    code: 'YOGA-KEMADRUMA',
    category: 'lunar',
    effect: 'ashubh',
    name: 'Kemadruma yoga',
    nameHi: 'केमद्रुम योग',
    result:
      'A lone Moon can bring phases of worry or uneven support; steady routine and family ties help.',
    resultHi:
      'अकेला चन्द्र कभी-कभी चिंता या अस्थिर सहयोग का संकेत देता है; नियमित दिनचर्या और परिवार का साथ सहायक है।',
    condition: all(
      eq('moon.second', 0),
      eq('moon.twelfth', 0),
      eq('moon.with', 0),
      eq('moon.kendraCompany', 0),
    ),
    why: 'No graha (Mars to Saturn) beside the Moon or in a kendra from the lagna or Moon.',
    whyHi: 'चन्द्र के साथ, आगे-पीछे या लग्न/चन्द्र से केन्द्र में कोई ग्रह (मंगल से शनि) नहीं।',
    grahas: ['Mo'],
    source: bphs('Ch. 37, Lunar Yogas (with its cancellation by kendra grahas)'),
  },
  {
    code: 'YOGA-ADHI',
    category: 'lunar',
    effect: 'shubh',
    name: 'Adhi yoga',
    nameHi: 'अधि योग',
    result:
      'Benefics around the 7th from the Moon support authority, comfort and long-lasting status.',
    resultHi: 'चन्द्र से सप्तम के आसपास शुभ ग्रह अधिकार, सुख और स्थायी प्रतिष्ठा देते हैं।',
    condition: eq('moon.beneficsIn678', 3),
    why: 'Mercury, Jupiter and Venus all in the 6th, 7th or 8th from the Moon.',
    whyHi: 'बुध, गुरु और शुक्र तीनों चन्द्र से षष्ठ, सप्तम या अष्टम में।',
    grahas: ['Me', 'Ju', 'Ve'],
    source: bphs('Ch. 37, Lunar Yogas'),
  },
  {
    code: 'YOGA-SHAKATA',
    category: 'lunar',
    effect: 'ashubh',
    name: 'Shakata yoga',
    nameHi: 'शकट योग',
    result:
      'Fortune may rise and dip like a cart wheel; steady saving and patience smooth the ups and downs.',
    resultHi: 'भाग्य गाड़ी के पहिये की तरह ऊपर-नीचे हो सकता है; नियमित बचत और धैर्य से उतार-चढ़ाव कम होते हैं।',
    condition: all(oneOf('g.Mo.houseFromJupiter', [6, 8, 12]), not(oneOf('g.Mo.house', KENDRAS))),
    why: 'Moon in house {moonFromJupiter} from Jupiter, and not in a kendra from the lagna.',
    whyHi: 'चन्द्र गुरु से भाव {moonFromJupiter} में, और लग्न से केन्द्र में नहीं।',
    grahas: ['Mo', 'Ju'],
    source: pd('Ch. 6, Yogas'),
  },

  // ── Solar yogas ──
  {
    code: 'YOGA-VESI',
    category: 'solar',
    effect: 'shubh',
    name: 'Vesi yoga',
    nameHi: 'वेशि योग',
    result: 'A graha after the Sun supports a truthful, balanced nature and steady effort.',
    resultHi: 'सूर्य से आगे ग्रह सत्यनिष्ठ, संतुलित स्वभाव और निरंतर प्रयास का संकेत है।',
    condition: all(gte('sun.second', 1), eq('sun.twelfth', 0)),
    why: '{sunSecondNames} in the 2nd from the Sun.',
    whyHi: 'सूर्य से द्वितीय में {sunSecondNamesHi}।',
    grahas: ['Su'],
    source: bphs('Ch. 38, Solar Yogas'),
  },
  {
    code: 'YOGA-VASI',
    category: 'solar',
    effect: 'shubh',
    name: 'Vasi yoga',
    nameHi: 'वासि योग',
    result: 'A graha before the Sun supports skill, generosity and recognition from seniors.',
    resultHi: 'सूर्य से पीछे ग्रह कुशलता, उदारता और वरिष्ठों से मान्यता का संकेत है।',
    condition: all(gte('sun.twelfth', 1), eq('sun.second', 0)),
    why: '{sunTwelfthNames} in the 12th from the Sun.',
    whyHi: 'सूर्य से द्वादश में {sunTwelfthNamesHi}।',
    grahas: ['Su'],
    source: bphs('Ch. 38, Solar Yogas'),
  },
  {
    code: 'YOGA-UBHAYACHARI',
    category: 'solar',
    effect: 'shubh',
    name: 'Ubhayachari yoga',
    nameHi: 'उभयचरी योग',
    result: 'Grahas on both sides of the Sun favour eloquence, capability and a comfortable life.',
    resultHi: 'सूर्य के दोनों ओर ग्रह वाक्पटुता, सामर्थ्य और सुखी जीवन देते हैं।',
    condition: all(gte('sun.second', 1), gte('sun.twelfth', 1)),
    why: '{sunSecondNames} in the 2nd and {sunTwelfthNames} in the 12th from the Sun.',
    whyHi: 'सूर्य से द्वितीय में {sunSecondNamesHi} और द्वादश में {sunTwelfthNamesHi}।',
    grahas: ['Su'],
    source: bphs('Ch. 38, Solar Yogas'),
  },
  {
    code: 'YOGA-BUDHADITYA',
    category: 'solar',
    effect: 'shubh',
    name: 'Budhaditya yoga',
    nameHi: 'बुधादित्य योग',
    result:
      'The Sun and Mercury together support clear thinking, good speech and recognition for skill and learning.',
    resultHi: 'सूर्य और बुध की युति स्पष्ट सोच, अच्छी वाणी और कौशल व विद्या से पहचान का संकेत है।',
    condition: { '==': [v('g.Su.sign'), v('g.Me.sign')] } as RulesLogic,
    why: 'The Sun and Mercury together in {sunSignName}, house {sunHouse}.',
    whyHi: 'सूर्य और बुध {sunSignNameHi} राशि, भाव {sunHouse} में एक साथ।',
    // A combust Mercury marks the yoga weak (yoga.engine isStrong).
    grahas: ['Su', 'Me'],
    source: {
      book: TRADITION_SOURCE,
      note: 'Sun with Mercury in one sign; counted weak when Mercury is combust',
      noteHi: 'एक ही राशि में सूर्य और बुध; बुध अस्त हो तो योग निर्बल माना जाता है',
    },
  },

  // ── Raja and Dhana yogas ──
  {
    code: 'YOGA-RAJA-KT',
    category: 'raja',
    effect: 'shubh',
    name: 'Raja yoga (kendra–trikona)',
    nameHi: 'राजयोग (केन्द्र–त्रिकोण)',
    result:
      'The lords of action and fortune joining supports rise in status, especially in their dashas.',
    resultHi: 'कर्म और भाग्य के स्वामियों का संबंध पद-प्रतिष्ठा में उन्नति देता है, विशेषकर उनकी दशा में।',
    over: 'links',
    condition: all(kendraTrikona, not(all(eq('a', 1), eq('b', 1)))),
    why: LINK_WHY,
    whyHi: LINK_WHY_HI,
    source: bphs('Ch. 39, Raja Yogas'),
  },
  {
    code: 'YOGA-YOGAKARAKA',
    category: 'raja',
    effect: 'shubh',
    name: 'Yogakaraka graha',
    nameHi: 'योगकारक ग्रह',
    result:
      'One graha rules both a kendra and a trikona; its dasha and placement carry extra weight for success.',
    resultHi:
      'एक ग्रह केन्द्र और त्रिकोण दोनों का स्वामी है; उसकी दशा और स्थिति सफलता के लिए विशेष महत्त्व रखती है।',
    over: 'grahas',
    condition: all(eq('ownsKendra', true), eq('ownsTrikona', true)),
    why: '{graha} rules houses {lordOfText}.',
    whyHi: '{grahaHi} भाव {lordOfText} के स्वामी हैं।',
    source: bphs('Ch. 39, Raja Yogas'),
  },
  {
    code: 'YOGA-DHANA',
    category: 'dhana',
    effect: 'shubh',
    name: 'Dhana yoga',
    nameHi: 'धन योग',
    result:
      'Wealth houses joining supports earning and saving, more so in the dashas of these lords.',
    resultHi: 'धन भावों का संबंध कमाई और बचत में सहायक है, विशेषकर इन स्वामियों की दशा में।',
    over: 'links',
    condition: all(
      oneOf('a', WEALTH_HOUSES),
      oneOf('b', WEALTH_HOUSES),
      any(oneOf('a', [2, 11]), oneOf('b', [2, 11])),
    ),
    why: LINK_WHY,
    whyHi: LINK_WHY_HI,
    source: bphs('Ch. 41, Combinations for Wealth'),
  },

  // ── Viparita Raja ──
  {
    code: 'YOGA-HARSHA',
    category: 'viparita',
    effect: 'shubh',
    name: 'Harsha yoga (Viparita Raja)',
    nameHi: 'हर्ष योग (विपरीत राजयोग)',
    result:
      'Obstacles tend to turn in your favour; good health and victory over rivals are supported.',
    resultHi: 'बाधाएँ अंततः पक्ष में बदलती हैं; अच्छा स्वास्थ्य और प्रतिद्वंद्वियों पर विजय का योग।',
    over: 'lords',
    condition: all(eq('house', 6), oneOf('inHouse', [6, 8, 12])),
    why: LORD_WHY,
    whyHi: LORD_WHY_HI,
    source: pd('Ch. 6, Yogas (Viparita Raja)'),
  },
  {
    code: 'YOGA-SARALA',
    category: 'viparita',
    effect: 'shubh',
    name: 'Sarala yoga (Viparita Raja)',
    nameHi: 'सरल योग (विपरीत राजयोग)',
    result: 'Resilience in crises; long life, learning and steady courage are supported.',
    resultHi: 'संकट में दृढ़ता; दीर्घायु, विद्या और स्थिर साहस का योग।',
    over: 'lords',
    condition: all(eq('house', 8), oneOf('inHouse', [6, 8, 12])),
    why: LORD_WHY,
    whyHi: LORD_WHY_HI,
    source: pd('Ch. 6, Yogas (Viparita Raja)'),
  },
  {
    code: 'YOGA-VIMALA',
    category: 'viparita',
    effect: 'shubh',
    name: 'Vimala yoga (Viparita Raja)',
    nameHi: 'विमल योग (विपरीत राजयोग)',
    result: 'Careful with money and independent in nature; expenses tend to stay in check.',
    resultHi: 'धन के प्रति सावधान और स्वतंत्र स्वभाव; खर्च नियंत्रण में रहते हैं।',
    over: 'lords',
    condition: all(eq('house', 12), oneOf('inHouse', [6, 8, 12])),
    why: LORD_WHY,
    whyHi: LORD_WHY_HI,
    source: pd('Ch. 6, Yogas (Viparita Raja)'),
  },

  // ── Parivartana (sign exchange) ──
  {
    code: 'YOGA-MAHA-PARIVARTANA',
    category: 'parivartana',
    effect: 'shubh',
    name: 'Maha Parivartana yoga',
    nameHi: 'महा परिवर्तन योग',
    result:
      'Two good houses exchange lords and strengthen each other; the matters of both prosper.',
    resultHi: 'दो शुभ भावों के स्वामी राशि बदलकर एक-दूसरे को बल देते हैं; दोनों भावों के फल बढ़ते हैं।',
    over: 'links',
    condition: all(
      eq('kind', 'exchange'),
      not(oneOf('a', [3, 6, 8, 12])),
      not(oneOf('b', [3, 6, 8, 12])),
    ),
    why: LINK_WHY,
    whyHi: LINK_WHY_HI,
    source: pd('Ch. 6, Yogas (Parivartana)'),
  },
  {
    code: 'YOGA-KHALA-PARIVARTANA',
    category: 'parivartana',
    effect: 'ashubh',
    name: 'Khala Parivartana yoga',
    nameHi: 'खल परिवर्तन योग',
    result: 'Results swing between effort and ease; patience with people and plans pays off.',
    resultHi: 'फल कभी प्रयास, कभी सहजता से मिलते हैं; लोगों और योजनाओं में धैर्य लाभ देता है।',
    over: 'links',
    condition: all(
      eq('kind', 'exchange'),
      any(eq('a', 3), eq('b', 3)),
      not(oneOf('a', [6, 8, 12])),
      not(oneOf('b', [6, 8, 12])),
    ),
    why: LINK_WHY,
    whyHi: LINK_WHY_HI,
    source: pd('Ch. 6, Yogas (Parivartana)'),
  },
  {
    code: 'YOGA-DAINYA-PARIVARTANA',
    category: 'parivartana',
    effect: 'ashubh',
    name: 'Dainya Parivartana yoga',
    nameHi: 'दैन्य परिवर्तन योग',
    result:
      'A difficult house exchanges with another; that area needs care and steady effort to improve.',
    resultHi: 'एक कठिन भाव का दूसरे भाव से परिवर्तन; उस क्षेत्र में सावधानी और निरंतर प्रयास से सुधार होता है।',
    over: 'links',
    condition: all(eq('kind', 'exchange'), any(oneOf('a', [6, 8, 12]), oneOf('b', [6, 8, 12]))),
    why: LINK_WHY,
    whyHi: LINK_WHY_HI,
    source: pd('Ch. 6, Yogas (Parivartana)'),
  },

  // ── Neecha Bhanga ──
  {
    code: 'YOGA-NEECHA-BHANGA',
    category: 'neecha-bhanga',
    effect: 'shubh',
    name: 'Neecha Bhanga yoga',
    nameHi: 'नीचभंग योग',
    result:
      'The weakness of a debilitated graha is cancelled; it can give good results after early struggle.',
    resultHi: 'नीच ग्रह का दोष भंग होता है; आरंभिक संघर्ष के बाद यह शुभ फल दे सकता है।',
    over: 'grahas',
    condition: eq('neechaBhanga', true),
    why: '{graha} is debilitated in {signName}, but its sign lord or exaltation lord is in a kendra from the lagna or Moon.',
    whyHi:
      '{grahaHi} {signNameHi} में नीच है, पर इसका राशि-स्वामी या उच्च-स्वामी लग्न या चन्द्र से केन्द्र में है।',
    source: pd('Ch. 7, Raja Yogas (Neecha Bhanga)'),
  },
];

/** How to read the yoga list, shown under it (English, Hindi). */
export const YOGA_NOTES: { text: string; textHi: string }[] = [
  {
    text: 'Yogas are checked from the D1 chart with classical rules (BPHS, Phaladeepika). A yoga gives its results mostly in the dashas of the grahas that form it.',
    textHi:
      'योग D1 कुंडली से शास्त्रीय नियमों (बृहत् पाराशर होरा शास्त्र, फलदीपिका) द्वारा देखे गए हैं। योग का फल मुख्यतः उसे बनाने वाले ग्रहों की दशा में मिलता है।',
  },
  {
    text: 'A yoga marked "weak" has a forming graha that is combust or debilitated, so it gives less.',
    textHi: '"निर्बल" चिह्नित योग का कोई ग्रह अस्त या नीच है, इसलिए उसका फल कम मिलता है।',
  },
];
