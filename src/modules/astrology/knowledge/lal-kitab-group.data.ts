/**
 * Three and four planets sharing a house. Source: "Arun Sanhita – Lal Kitab", AS p325–335.
 * Paraphrased in our own words; death, lifespan, childlessness and a child's sex are left out and
 * harsh lines softened to a caution. Numbers (`no`) are the book's own.
 *
 * Four planets no. 8 says only "usual result"; read as "no special effect" (owner, 13 Dec 2026).
 * Left out: four planets no. 15 (names five planets, with both Rahu and Ketu, which cannot share a
 * house).
 */
import type { GrahaCode } from '../constants';
import type { LkBiText } from './lal-kitab-life.data';

export type LkGroupState = 'good' | 'mixed' | 'troubled';

/** When a line applies. No condition = every house. */
export interface LkGroupWhen {
  houses?: number[];
  except?: number[];
  /** Other planets that must sit in these houses. */
  at?: Partial<Record<GrahaCode, number>>;
  /** A house that must hold no planet. */
  empty?: number;
}

export interface LkGroupLine {
  when: LkGroupWhen;
  /** Replaces the entry's state where this line applies. */
  state?: LkGroupState;
  text: LkBiText;
}

export interface LkGroupInfo {
  no: number;
  planets: GrahaCode[];
  state: LkGroupState;
  lines: LkGroupLine[];
  source: string;
}

const all = (en: string, hi: string): LkGroupLine => ({ when: {}, text: { en, hi } });
const not = (except: number[], en: string, hi: string): LkGroupLine => ({
  when: { except },
  text: { en, hi },
});
const at = (
  houses: number[],
  en: string,
  hi: string,
  state?: LkGroupState,
  more: Omit<LkGroupWhen, 'houses' | 'except'> = {},
): LkGroupLine => ({ when: { houses, ...more }, ...(state && { state }), text: { en, hi } });
const entry = (
  no: number,
  planets: string,
  state: LkGroupState,
  page: string,
  ...lines: LkGroupLine[]
): LkGroupInfo => ({
  no,
  planets: planets.split(' ') as GrahaCode[],
  state,
  lines,
  source: `AS p${page}`,
});

export const LK_TRIPLES: LkGroupInfo[] = [
  entry(
    1,
    'Ju Su Mo',
    'good',
    '325',
    all(
      'Excellent: good at trade and with the pen, and a help to others as well.',
      'उत्तम फल: व्यापार और कलम का धनी; दूसरों को भी फ़ायदा पहुँचाए।',
    ),
  ),
  entry(
    2,
    'Ju Su Ve',
    'good',
    '325',
    all(
      'Jupiter’s and Venus’s matters go well. A kind spouse; fortune wakes after marriage.',
      'बृहस्पति और शुक्र की चीज़ों का नेक फल। जीवनसाथी अच्छा; शादी के बाद भाग्य जागे।',
    ),
  ),
  entry(
    3,
    'Ju Su Ma',
    'good',
    '325',
    all(
      'Three lions living together: great courage and high fortune, shared by the father’s side and elder brothers.',
      'तीन शेर एक साथ: बड़ी हिम्मत और ऊँचा भाग्य, पिता-दादा और बड़े भाइयों का भी।',
    ),
    at([8], 'Skilled in the practice of yoga.', 'योगाभ्यास का मालिक।'),
  ),
  entry(
    4,
    'Ju Su Me',
    'good',
    '325',
    not(
      [5],
      'Usually a raj yoga: the Sun and Mercury both give their good results.',
      'अक्सर राजयोग: सूर्य और बुध दोनों का उत्तम फल।',
    ),
    at(
      [5],
      'Father’s and child’s fortunes move slowly, but faith, family and daily bread stay safe.',
      'पिता और संतान का भाग्य धीमा, पर धर्म, परिवार और दाना-पानी की कमी नहीं।',
      'mixed',
    ),
    at(
      [2],
      'The partner is more likely to be someone who chooses you than someone you choose.',
      'साथी वही बने जो खुद आपको चुने, न कि जिसे आप चुनें।',
      'mixed',
      { at: { Ve: 3 } },
    ),
    at(
      [2],
      'When a house foundation is dug, take extra care of the father and do Mercury 2’s remedy.',
      'मकान की नींव खोदते समय पिता का ख़ास ध्यान रखें और बुध खाना 2 का उपाय करें।',
      'mixed',
      { at: { Sa: 1, Ma: 1 } },
    ),
  ),
  entry(
    5,
    'Ju Su Sa',
    'mixed',
    '326',
    all(
      'No harm when the home has a dark room on the right of the entrance with farm goods kept on a shelf.',
      'मकान में प्रवेश के दाएँ अंधेरी कोठरी और उसमें शेल्फ़ पर खेती का सामान हो तो बुरा असर नहीं।',
    ),
    at(
      [5],
      'That room also protects the children’s side here.',
      'यहाँ वही कोठरी संतान पक्ष की भी रक्षा करे।',
    ),
    at([6], 'Respect everywhere.', 'हर जगह मान।', 'good'),
  ),
  entry(
    6,
    'Ju Su Ra',
    'troubled',
    '326',
    not(
      [5],
      'All three are dimmed, and relatives may not give due respect.',
      'तीनों का फल दबा हुआ; संबंधी सही मान न दें।',
    ),
    at([5], 'Here the three never give a bad result.', 'यहाँ तीनों कभी मंदा फल नहीं देते।', 'good'),
  ),
  entry(
    7,
    'Ju Su Ke',
    'troubled',
    '326',
    not([5], 'The Sun’s result is weak.', 'सूर्य का फल मंदा।'),
    at([5], 'Here all three give excellent results.', 'यहाँ तीनों का उत्तम फल।', 'good'),
  ),
  entry(
    8,
    'Ju Mo Ve',
    'mixed',
    '326',
    all(
      'Fortune swings: sometimes rich, sometimes short of money.',
      'भाग्य का अजीब रंग: कभी शाह, कभी तंगी।',
    ),
    not([7], 'In its good phase all three give kind results.', 'नेक हालत में तीनों का उत्तम फल।'),
    at(
      [7],
      'Money can shrink after marriage; love affairs bring a bad name.',
      'शादी के बाद धन घट सकता है; इश्क़ में बदनामी।',
      'troubled',
    ),
    at(
      [2],
      'If Mars is troubled, take gentle care in children’s matters.',
      'मंगल मंदा हो तो संतान के मामलों में ध्यान रखें।',
    ),
  ),
  entry(
    9,
    'Ju Mo Ma',
    'good',
    '326',
    all(
      'Like peepal, neem and banyan growing as one tree: excellent results from all three.',
      'पीपल, नीम और बड़ का साझा पेड़: तीनों का हर तरह उत्तम फल।',
    ),
  ),
  entry(
    10,
    'Ju Mo Me',
    'good',
    '326',
    all(
      'Large gains from brokerage, though worries can continue even with wealth.',
      'दलाली में बहुत लाभ, पर धन होते हुए भी मुश्किलें आती रहें।',
    ),
    not(
      [2, 3, 4],
      'All three give good results and Mercury helps.',
      'तीनों का उत्तम फल और बुध सहायक।',
    ),
    at([2], 'Good for money, heavy for the father.', 'धन के लिए उत्तम, पिता पर भारी।', 'mixed'),
    at([3], 'All three give weak results here.', 'यहाँ तीनों का फल मंदा।', 'troubled'),
    at(
      [4],
      'Good for your own money, heavy for the mother.',
      'अपने धन के लिए उत्तम, माता पर भारी।',
      'mixed',
    ),
  ),
  entry(
    11,
    'Ju Mo Sa',
    'good',
    '326',
    not(
      [9],
      'Jupiter and Saturn become fine friends, like a touchstone turning iron to gold; friendships bring gain.',
      'बृहस्पति-शनि की उत्तम मित्रता, लोहे को पारस; दोस्ती से लाभ।',
    ),
    at(
      [2],
      'The Moon is never troubled here, even when house 8 is.',
      'यहाँ चंद्र कभी मंदा नहीं, चाहे खाना 8 मंदा हो।',
    ),
    at(
      [9],
      'The Moon’s trouble mixes in, like whirlpools in a river.',
      'चंद्र का ख़राब असर मिला हो, जैसे नदी में भँवर।',
      'troubled',
    ),
    at(
      [11],
      'Take good care of the elder women of the family.',
      'घर की बड़ी स्त्रियों का ख़ास ध्यान रखें।',
      'mixed',
    ),
  ),
  entry(
    12,
    'Ju Mo Ke',
    'troubled',
    '327',
    all(
      'All three give weak results; journeys may miss their aim.',
      'तीनों का फल मंदा; सफ़र की मंज़िल अधूरी।',
    ),
  ),
  entry(
    13,
    'Ju Mo Ra',
    'mixed',
    '327',
    all(
      'Jupiter and the Moon are not spoiled, but married happiness is light.',
      'बृहस्पति और चंद्र ख़राब नहीं, पर दाम्पत्य सुख हल्का।',
    ),
    at(
      [12],
      'This shows most here, where Jupiter and the Moon stay silent.',
      'यह असर यहाँ सबसे ज़्यादा, जहाँ बृहस्पति और चंद्र चुप रहते हैं।',
    ),
  ),
  entry(
    14,
    'Ju Ve Ma',
    'troubled',
    '327',
    all(
      'Venus grows too strong: luxury and love affairs bring sorrow. Take gentle care in children’s matters.',
      'शुक्र बहुत बढ़ जाए: ऐश और इश्क़ दुख दें। संतान के मामलों में ध्यान रखें।',
    ),
  ),
  entry(
    15,
    'Ju Ve Me',
    'mixed',
    '327',
    all('Obstacles in marriage and home life.', 'शादी और गृहस्थी में रुकावट।'),
    at(
      [7],
      'Wealth may not be large, but food is never short; Venus and Mercury act as a helping Sun.',
      'धन ज़्यादा न सही, रोटी-पानी ज़रूर; शुक्र-बुध बनावटी सूर्य बनकर मदद करें।',
    ),
  ),
  entry(
    16,
    'Ju Ve Sa',
    'good',
    '327',
    all(
      'Excellent in every way. Keep words gentle at home, as teasing can start quarrels.',
      'हर तरह उत्तम। घर में बोल मीठे रखें, शरारत से झगड़े खड़े हो सकते हैं।',
    ),
    at([9], 'Strongest in this house.', 'इस खाने में सबसे बढ़िया।'),
  ),
  entry(
    17,
    'Ju Ma Me',
    'troubled',
    '327',
    all(
      'All three usually give weak results, more so when Rahu aspects or joins.',
      'तीनों का फल अक्सर कमज़ोर, राहु की दृष्टि या संबंध हो तो ज़्यादा।',
    ),
    at(
      [8],
      'Look after the children’s breathing and legs; gold on your own body helps.',
      'संतान की साँस और टाँगों का ध्यान रखें; अपने शरीर पर सोना मदद दे।',
      undefined,
      { at: { Ra: 11, Ke: 5 } },
    ),
  ),
  entry(
    18,
    'Ju Ma Sa',
    'troubled',
    '327',
    not(
      [2],
      'Jupiter is weak: ancestral goods may be sold and debt stays, despite a good income, until your own earnings grow.',
      'बृहस्पति मंदा: पैतृक चीज़ें बिक सकती हैं और अच्छी आय में भी क़र्ज़, जब तक अपनी कमाई न बने।',
    ),
    at([2], 'Money turns out well in the end.', 'धन का नतीजा अच्छा ही रहे।', 'good'),
  ),
  entry(
    19,
    'Ju Ma Ke',
    'mixed',
    '327',
    all(
      'Fortune moves slowly till age 45, but a brother helps even then.',
      '45 साल की उम्र तक भाग्य धीमा, पर भाई तब भी मददगार।',
    ),
  ),
  entry(
    20,
    'Ju Me Sa',
    'mixed',
    '328',
    not(
      [12],
      'When troubled, shortages come from a love of rich food or loose talk.',
      'मंदी हालत में तंगी, कारण ज़ुबान का चस्का।',
    ),
    at(
      [7],
      'If Mercury is good, wealth and family keep growing.',
      'बुध उत्तम हो तो धन और परिवार बढ़ता ही जाए।',
    ),
    at(
      [12],
      'Excellent: Mercury quietly guards the wealth and the family.',
      'बहुत उत्तम: बुध गुमनाम चौकीदार बनकर धन और परिवार की रक्षा करे।',
      'good',
    ),
  ),
  entry(
    21,
    'Ju Me Ra',
    'mixed',
    '328',
    all(
      'A guard of money: careful in spending on oneself even when rich, but never poor.',
      'माया का रखवाला: धनी होकर भी अपने पर कंजूस, पर निर्धन नहीं।',
    ),
    at(
      [12],
      'Here one mostly watches over the wealth rather than enjoying it.',
      'यहाँ धन भोगने से ज़्यादा उसकी चौकीदारी।',
    ),
  ),
  entry(
    22,
    'Ju Me Ke',
    'good',
    '328',
    all(
      'Your own fortune goes with you everywhere; comfort from wealth and family.',
      'अपना भाग्य हर जगह साथ दे; धन और परिवार का सुख।',
    ),
    at([2], 'Strongest in this house.', 'इस खाने में सबसे बढ़िया।'),
  ),
  entry(
    23,
    'Ju Sa Ra',
    'troubled',
    '328',
    not(
      [2],
      'Support from the men of the family is light. Breaking away from the family harms; a joint family helps.',
      'घर के मर्दों का सुख हल्का। ख़ानदान से अलग होना नुक़सान दे; संयुक्त परिवार में रहना अच्छा।',
    ),
    at([12], 'This shows most in this house.', 'यह असर इस खाने में सबसे ज़्यादा।'),
    at(
      [2],
      'Take good care of the father, the in-laws and the father’s brother.',
      'पिता, ससुराल और चाचा का ख़ास ध्यान रखें।',
    ),
  ),
  entry(
    24,
    'Ju Sa Ke',
    'troubled',
    '328',
    all(
      'Ketu’s things, work and relatives do poorly; give the children extra care.',
      'केतु की चीज़ें, काम और रिश्तेदार मंदे; संतान का ख़ास ध्यान रखें।',
    ),
  ),
  entry(
    25,
    'Ju Ra Ke',
    'troubled',
    '328',
    all(
      'Fortune turns the wrong way, and even a careful person may face undeserved blame.',
      'भाग्य का उल्टा चक्कर; संभलकर चलने वाले को भी नाहक बदनामी।',
    ),
  ),
  entry(
    26,
    'Su Mo Ve',
    'troubled',
    '328',
    all(
      'One difficulty after another, and money comes and goes; the person stays decent.',
      'मुसीबत पर मुसीबत, धन कभी आए कभी जाए; खुद शरीफ़।',
    ),
    at([9], 'This shows most in this house.', 'यह असर इस खाने में सबसे ज़्यादा।'),
  ),
  entry(
    27,
    'Su Mo Me',
    'mixed',
    '328',
    all(
      'Between ages 17 and 34 look after the father’s money and the elder women on the mother’s side.',
      '17 से 34 की उम्र में पिता के धन और माता पक्ष की बड़ी स्त्रियों का ध्यान रखें।',
    ),
    at(
      [1, 2, 7, 10],
      'The Sun and Mercury give good results here.',
      'यहाँ सूर्य और बुध का नेक प्रभाव।',
      'good',
    ),
  ),
  entry(
    28,
    'Su Mo Ra',
    'troubled',
    '329',
    all(
      'The Moon is weak: money and the mother’s comfort suffer and the mind is restless.',
      'चंद्र कमज़ोर: धन और माता का सुख मंदा, मन बेचैन।',
    ),
    at(
      [5],
      'The Sun still helps. Take gentle care in children’s matters; Mercury’s remedy or Durga puja helps.',
      'सूर्य की मदद रहे। संतान के मामलों में ध्यान रखें; बुध का उपाय या दुर्गा पूजा मदद दे।',
    ),
  ),
  entry(
    29,
    'Su Mo Ke',
    'troubled',
    '329',
    all(
      'Ketu is weak: little rest by day or night, even with wealth. Durga puja and Mercury’s remedy help.',
      'केतु मंदा: धन होते हुए भी न दिन को चैन न रात को आराम। दुर्गा पूजन और बुध का उपाय मदद दे।',
    ),
    at(
      [5],
      'The Sun still helps. Take gentle care in children’s matters.',
      'सूर्य की मदद रहे। संतान के मामलों में ध्यान रखें।',
    ),
  ),
  entry(
    30,
    'Su Ve Me',
    'troubled',
    '329',
    all(
      'Venus suffers, and home life depends on Ketu: if Ketu is good there is little trouble. Otherwise avoid harsh speech and quarrels in marriage.',
      'शुक्र कमज़ोर, गृहस्थी का फ़ैसला केतु से: केतु उत्तम हो तो मंदा नहीं। वरना कड़वी ज़ुबान और शादी में झगड़ों से बचें।',
    ),
    all(
      'A sign of trouble is old cot tape (niwar) lying rolled up at home; put it to use.',
      'मंदी हालत की निशानी: घर में पुरानी निवार के गोल बंडल; उसे इस्तेमाल में ले आएँ।',
    ),
    at(
      [3],
      'With Ketu in 12 there is no trouble.',
      'केतु खाना 12 में हो तो कोई मंदी हालत नहीं।',
      'good',
      { at: { Ke: 12 } },
    ),
    at(
      [8],
      'Take extra care on roads, above all if marriage came between ages 17 and 34.',
      'सड़क पर ख़ास सावधानी रखें, ख़ासकर शादी 17 से 34 की उम्र में हुई हो।',
    ),
    at(
      [9],
      'Once the remedy is done, results turn good all round.',
      'उपाय के बाद हर तरफ़ शुभ असर।',
      'mixed',
    ),
    at(
      [10],
      'It is better that the spouse’s sister does not live in your home.',
      'साली का अपने घर में रहना शुभ नहीं।',
    ),
  ),
  entry(
    31,
    'Su Ve Sa',
    'troubled',
    '330',
    all(
      'Home life is weak. The floor of the house should not be red.',
      'गृहस्थी मंदी। मकान का फ़र्श लाल रंग का न हो।',
    ),
  ),
  entry(
    32,
    'Su Ve Ra',
    'troubled',
    '330',
    all(
      'The spouse’s health and peace of mind need care.',
      'जीवनसाथी की सेहत और मन की शांति का ध्यान रखें।',
    ),
    at([1], 'This shows most in this house.', 'यह असर इस खाने में सबसे ज़्यादा।'),
  ),
  entry(
    33,
    'Su Ve Ke',
    'troubled',
    '330',
    all(
      'Venus suffers: the spouse may feel mental strain.',
      'शुक्र पर असर: जीवनसाथी को मानसिक कष्ट हो सकता है।',
    ),
    at(
      [1],
      'Strongest here, while the couple lives in the ancestral house.',
      'यहाँ सबसे ज़्यादा, जब तक जद्दी मकान में रहें।',
    ),
  ),
  entry(
    34,
    'Su Ma Me',
    'good',
    '330',
    all(
      'Great strength of heart that always stays with you; able to answer mischief-makers well.',
      'दिल की ताक़त ज़्यादा और हमेशा साथ; शरारत करने वालों को ठीक जवाब।',
    ),
  ),
  entry(
    35,
    'Su Ma Sa',
    'good',
    '330',
    all('Good for wealth.', 'धन उत्तम।'),
    at([11], 'Stubbornness and untruth slow the fortune.', 'झूठ और ज़िद से भाग्य मंदा।', 'mixed'),
  ),
  entry(
    36,
    'Su Me Sa',
    'good',
    '330',
    all(
      'The Sun and Saturn stop fighting and each gives good results, even in weak houses: gains from trade and mental work, and property.',
      'सूर्य-शनि की लड़ाई ख़त्म; मंदे खानों में भी अपना-अपना उम्दा फल: व्यापार और दिमाग़ी काम से लाभ, जायदाद।',
    ),
    at([2, 5, 9, 12], 'Jupiter’s support is weak here.', 'यहाँ बृहस्पति का साथ मंदा।', 'mixed'),
  ),
  entry(
    37,
    'Su Me Ra',
    'troubled',
    '330',
    all(
      'Home life is strained, and more than one marriage is possible unless another planet joins Venus. Look after sisters and a daughter’s married life.',
      'गृहस्थी मंदी; शुक्र के साथ कोई और ग्रह न हो तो शादी एक से ज़्यादा हो सकती है। बहन और बेटी की गृहस्थी का ध्यान रखें।',
    ),
  ),
  entry(
    38,
    'Su Me Ke',
    'troubled',
    '330',
    all(
      'Expect little help from nephews and Ketu’s matters; good deeds are forgotten and mistakes remembered.',
      'भानजे-भतीजों और केतु की चीज़ों से मदद कम; भलाई भूलें, बुराई याद रखें।',
    ),
  ),
  entry(
    39,
    'Mo Ve Me',
    'troubled',
    '330–331',
    all(
      'Mental strain and delay in marriage, often till about 34. Government work and trade may pay less.',
      'मानसिक कष्ट और शादी में देर, अक्सर 34 के आसपास। सरकारी काम और व्यापार से लाभ कम।',
    ),
    all(
      'Avoid disputes over land, and look after the spouse’s health.',
      'ज़मीन के झगड़ों से बचें और जीवनसाथी की सेहत का ध्यान रखें।',
    ),
  ),
  entry(
    40,
    'Mo Ve Sa',
    'troubled',
    '331',
    all(
      'God helps those who help themselves. Wealth looks large but goes to the children or in-laws, with little comfort for oneself.',
      'भगवान उसकी मदद करे जो अपनी खुद करे। धन दिखने में बड़ा, पर संतान या ससुराल के काम आए; अपने लिए सुख कम।',
    ),
  ),
  entry(
    41,
    'Mo Ma Me',
    'good',
    '331',
    not(
      [11],
      'Money and health are good, unless Saturn is linked.',
      'धन और सेहत अच्छे, जब तक शनि का संबंध न हो।',
    ),
    at([1, 4, 5], 'Strongest in this house.', 'इस खाने में सबसे बढ़िया।'),
    at([11], 'The result is weak here.', 'यहाँ फल मंदा।', 'troubled'),
  ),
  entry(
    42,
    'Mo Ma Sa',
    'troubled',
    '331',
    not(
      [1, 11],
      'Usually weak: look after health, above all the skin and eyes in old age. Wealth goes to brothers and uncles.',
      'अक्सर मंदा: सेहत का ध्यान, ख़ासकर बुढ़ापे में त्वचा और आँखें। धन भाई-चाचाओं के काम आए।',
    ),
    at(
      [3, 4, 8],
      'Losses are more likely here; take extra care of the home.',
      'यहाँ हानि का डर ज़्यादा; घर का ख़ास ध्यान रखें।',
    ),
    at([1], 'Excellent gains from government.', 'राजदरबार का फल उत्तम और मुबारक।', 'good'),
    at(
      [11],
      'The usual trouble of this group does not apply here.',
      'इस योग का आम मंदा असर यहाँ नहीं।',
      'mixed',
    ),
  ),
  entry(
    43,
    'Mo Ma Ra',
    'troubled',
    '331',
    all(
      'Look after the father’s health and comfort. Sweet halwa cooked in milk, eaten and shared, helps.',
      'पिता की सेहत और सुख का ध्यान रखें। दूध में बना मीठा हलवा खुद खाना और खिलाना मदद दे।',
    ),
  ),
  entry(
    44,
    'Mo Ma Ke',
    'troubled',
    '331',
    all(
      'The Moon and Jupiter are weak. Children’s matters may cause worry till age 48.',
      'चंद्र और बृहस्पति मंदे। 48 साल की उम्र तक संतान की चिंता रह सकती है।',
    ),
    at([7], 'This shows most in this house.', 'यह असर इस खाने में सबसे ज़्यादा।'),
  ),
  entry(
    45,
    'Mo Me Sa',
    'mixed',
    '332',
    not(
      [4],
      'Hot-tempered, but wealthy and brave. Look after dizziness and the heart; milk at a mango tree’s root helps.',
      'गुस्सैल, पर दौलतमंद और हौसले वाला। चक्कर और दिल का ध्यान रखें; आम के पेड़ को दूध डालना मदद दे।',
    ),
    at(
      [4],
      'The mother’s brothers may struggle, but you do not stay poor.',
      'मामा का घर मंदा हो सकता है, पर खुद ग़रीबी नहीं।',
    ),
  ),
  entry(
    46,
    'Mo Me Ra',
    'mixed',
    '332',
    all(
      'Take care of the father around water. The Moon itself is not harmed.',
      'पानी के पास पिता का ध्यान रखें। चंद्र पर बुरा असर नहीं।',
    ),
  ),
  entry(
    47,
    'Mo Sa Ra',
    'troubled',
    '332',
    all(
      'Ages 33, 36 and 39 are testing. Comfort from money, marriage and the mother is light.',
      '33, 36 और 39 की उम्र में परीक्षा के समय। धन, गृहस्थी और माता का सुख हल्का।',
    ),
    at(
      [12],
      'The Moon is silent here; restraint in relationships matters.',
      'यहाँ चंद्र चुप; रिश्तों में संयम रखें।',
    ),
  ),
  entry(
    48,
    'Ve Ma Me',
    'troubled',
    '332',
    all(
      'Confusion in marriage and children’s matters; go slowly and take advice.',
      'शादी और संतान के मामलों में गड़बड़; धीरज और सलाह से चलें।',
    ),
    at(
      [3],
      'This shows most in this house; look after health.',
      'यह असर इस खाने में सबसे ज़्यादा; सेहत का ध्यान रखें।',
    ),
  ),
  entry(
    49,
    'Ve Ma Sa',
    'good',
    '332',
    all(
      'Mars and Ketu both become doubly good: steady money and hidden help.',
      'मंगल और केतु दोनों दुगुने नेक: धन की ठीक हालत और छुपी मदद।',
    ),
  ),
  entry(
    50,
    'Ve Me Sa',
    'mixed',
    '332',
    all(
      'Offering food to a cow brings comfort in home, children and health.',
      'गऊग्रास देने से गृहस्थी, संतान और सेहत का सुख।',
    ),
    all(
      'A skylight in the ancestral house points to loss or theft; keep the room on the right of the entrance dark.',
      'जद्दी मकान में रोशनदान धन-हानि या चोरी की निशानी; प्रवेश के दाएँ की कोठरी अंधेरी रखें।',
    ),
  ),
  entry(
    51,
    'Ve Me Ra',
    'troubled',
    '332',
    all(
      'More than one marriage or relationship is possible, with little home comfort.',
      'शादियाँ या रिश्ते एक से ज़्यादा हो सकते हैं, गृहस्थ सुख मंदा।',
    ),
    at(
      [7],
      'Marriage and children’s matters need the most care here.',
      'यहाँ शादी और संतान के मामलों में सबसे ज़्यादा ध्यान।',
    ),
  ),
  entry(
    52,
    'Ve Me Ke',
    'troubled',
    '332',
    all('All three give weak results.', 'तीनों का फल मंदा।'),
    at(
      [7],
      'Marriage and children’s matters need the most care here.',
      'यहाँ शादी और संतान के मामलों में सबसे ज़्यादा ध्यान।',
    ),
  ),
  entry(
    53,
    'Ve Sa Ke',
    'troubled',
    '332',
    all(
      'Loose conduct in relationships can stain the home’s good name; stay loyal.',
      'चाल-चलन की ढील गृहस्थी के नाम पर दाग़ लगाए; वफ़ादार रहें।',
    ),
  ),
  entry(
    54,
    'Ve Ra Ke',
    'troubled',
    '333',
    all('Home comfort is weak, and the neighbours are troubled too.', 'गृहस्थ सुख मंदा, पड़ोस भी दुखी।'),
  ),
  entry(
    55,
    'Ma Me Sa',
    'troubled',
    '333',
    all(
      'The mother’s brothers have a hard time and do better away from home. Look after the eyes, nerves and blood.',
      'मामा का मंदा हाल, घर से बाहर रहकर बेहतर। आँख, नाड़ी और ख़ून का ध्यान रखें।',
    ),
    at(
      [2],
      'Milk or Jupiter’s things given at a temple clear the trouble here.',
      'यहाँ दूध या बृहस्पति की चीज़ें धर्मस्थान में देने से ख़राबी दूर हो।',
      'mixed',
    ),
    at([2, 12], 'Batashas given at a temple also help.', 'बताशे धर्मस्थान में देना भी मददगार।', 'mixed'),
  ),
  entry(
    56,
    'Ma Sa Ke',
    'troubled',
    '333',
    all(
      'Mars’s troubled side is strong. The sign is a house with a neem tree and a dog.',
      'मंगल बद का ज़ोर। निशानी: मकान में नीम का पेड़ और कुत्ता।',
    ),
  ),
  entry(
    57,
    'Me Sa Ra',
    'troubled',
    '333',
    all(
      'Same result as Venus, Mercury and Rahu together: home comfort is light.',
      'शुक्र, बुध और राहु के साथ जैसा फल: गृहस्थ सुख हल्का।',
    ),
  ),
  entry(
    58,
    'Me Ra Ke',
    'troubled',
    '333',
    all('A hard combination; follow the remedies steadily.', 'कठिन योग; उपाय लगातार करें।'),
    at([1], 'This shows most in this house.', 'यह असर इस खाने में सबसे ज़्यादा।'),
  ),
  entry(
    59,
    'Sa Ra Ke',
    'troubled',
    '333–334',
    all(
      'The three “papi” planets together; their meeting place is house 8.',
      'तीनों “पापी” ग्रह एक साथ; इनकी बैठक की जगह खाना 8।',
    ),
  ),
];

export const LK_QUADS: LkGroupInfo[] = [
  entry(
    1,
    'Ju Su Mo Ma',
    'good',
    '334',
    all(
      'Like Jupiter in house 2 at its best: a respected guide whose advice people take.',
      'बृहस्पति खाना 2 जैसा उत्तम फल: ऐसा गुरु जिसे सब प्रणाम करें और उपदेश लें।',
    ),
  ),
  entry(
    2,
    'Ju Su Ve Ma',
    'good',
    '334',
    all(
      'Like a cow safe among three lions: a wise, giving person from a fortunate family.',
      'तीन शेरों के बीच सुखी गाय जैसा: ज्ञानी, त्यागी और भाग्यवान ख़ानदान।',
    ),
  ),
  entry(
    3,
    'Ju Su Ve Me',
    'good',
    '334',
    at(
      [3],
      'Greeting the Sun every morning raises your fortune with government.',
      'सवेरे सूर्य की ओर मुँह करके नमस्कार करने से राजदरबार में नसीब ऊँचा।',
      'good',
      { empty: 11 },
    ),
  ),
  entry(
    4,
    'Ju Mo Me Sa',
    'mixed',
    '334',
    all(
      'Company decides: bad company leads to bad work, good company does good.',
      'संगति से फ़ैसला: खोटी संगति से खोटे काम, अच्छी संगति से भला।',
    ),
    at([2], 'Be most careful about bad company here.', 'यहाँ खोटी संगति से सबसे ज़्यादा बचें।'),
    at([6], 'Good company helps most here.', 'यहाँ अच्छी संगति सबसे ज़्यादा भला करे।', 'good'),
  ),
  entry(
    5,
    'Ju Mo Me Ra',
    'mixed',
    '334',
    all(
      'This house’s matters stay weak till age 42; after that all four help one another like friends.',
      '42 साल की उम्र तक इस खाने की चीज़ों का फल मंदा; बाद में चारों दोस्त की तरह मदद करें।',
    ),
  ),
  entry(
    6,
    'Ju Me Sa Ra',
    'mixed',
    '334',
    at(
      [12],
      'Business with your own money alone may lose; work done with help from the in-laws or the father’s brother gives excellent results.',
      'सिर्फ़ अपने पैसे के व्यापार में हानि हो सकती है; ससुराल या चाचा के पैसे की मदद से उत्तम फल।',
    ),
  ),
  entry(
    7,
    'Su Mo Ve Me',
    'good',
    '334',
    all('A good person, devoted to both parents.', 'भला आदमी, माँ-बाप दोनों का सेवक।'),
  ),
  entry(
    8,
    'Su Mo Ma Sa',
    'mixed',
    '334',
    at(
      [2, 6, 8, 12],
      'No special effect from the four together: each planet gives its usual result for this house.',
      'चारों के मिलने से कोई ख़ास असर नहीं: हर ग्रह इस खाने का अपना आम फल दे।',
    ),
  ),
  entry(
    9,
    'Su Mo Me Ke',
    'troubled',
    '334',
    all(
      'Take care of the father around water. Worldly life has spells of sorrow; follow the remedies steadily.',
      'पानी के पास पिता का ध्यान रखें। संसारी जीवन में दुख के दौर; उपाय लगातार करें।',
    ),
  ),
  entry(
    10,
    'Su Ve Me Sa',
    'troubled',
    '334–335',
    all(
      'What you save, others tend to use. Married life and conduct need care.',
      'जोड़ें आप, खाएँ और लोग। गृहस्थी और चाल-चलन का ध्यान रखें।',
    ),
    at([4], 'This shows most in this house.', 'यह असर इस खाने में सबसे ज़्यादा।'),
  ),
  entry(
    11,
    'Su Ma Me Sa',
    'mixed',
    '335',
    all(
      'The strength to stand alone against many, and wealth through hard dealing; deal fairly. This house’s own matters stay weak.',
      'अकेले ही बहुतों से मुक़ाबले की ताक़त और कड़े सौदे से धन; ईमानदारी रखें। इस खाने की चीज़ों का फल मंदा।',
    ),
  ),
  entry(
    12,
    'Mo Ve Ma Me',
    'mixed',
    '335',
    all(
      'All four start weak; good results begin with a daughter’s marriage.',
      'शुरू में चारों का फल मंदा; लड़की की शादी से नेक फल शुरू।',
    ),
  ),
  entry(
    13,
    'Mo Ve Ma Sa',
    'good',
    '335',
    all('Linked with government, happy and comfortable.', 'राज से संबंध, खुशहाल और अच्छा गुज़ारा।'),
    at([2], 'Strongest in this house.', 'इस खाने में सबसे बढ़िया।'),
  ),
  entry(
    14,
    'Mo Ve Me Sa',
    'mixed',
    '335',
    all(
      'Joys and sorrows in the wider family tend to come together.',
      'कुनबे में ख़ुशी और ग़म की घटनाएँ अक्सर साथ-साथ।',
    ),
  ),
  entry(
    16,
    'Ma Me Sa Ra',
    'mixed',
    '335',
    all(
      'The house they sit in does not suffer. With the Sun in the next house, guard against theft and money loss.',
      'जिस खाने में बैठें उसका मंदा हाल नहीं। साथ वाले खाने में सूर्य हो तो चोरी और धन-हानि से बचें।',
    ),
    all(
      'A south-facing door is the root of trouble: lay a flat silver wire under the threshold, as long as the threshold.',
      'दक्षिण दरवाज़ा मंदे असर की जड़: दहलीज़ के नीचे चाँदी की चपटी तार, लंबाई दहलीज़ के बराबर।',
    ),
  ),
];

/** Five or more planets, the "panchayat" (AS p335–336). */
export const LK_PANCHAYAT_LINES = {
  best: {
    en: 'The best kind: male, female and papi planets together without Mercury. Rich in fortune, authority, family and home comfort.',
    hi: 'सबसे उत्तम पंचायत: नर, स्त्री और पापी ग्रह साथ, बुध के बिना। किस्मत का धनी, हाकिम, परिवार और गृहस्थी का सुख।',
  },
  withPapi: {
    en: 'Five planets together are good in every state, better than others even with faults.',
    hi: 'पाँच ग्रह साथ: हर हालत में उत्तम, ऐब हों तो भी औरों से अच्छा।',
  },
  noPapi: {
    en: 'Without Saturn, Rahu or Ketu the panchayat gives little benefit. Live rightly and give away barley, grain, coconut, bananas or almonds.',
    hi: 'शनि, राहु या केतु न हों तो पंचायत का ख़ास लाभ नहीं। धर्म से रहें और जौ, अनाज, नारियल, केले या बादाम मुफ़्त बाँटें।',
  },
  namedFirst: {
    en: 'These five in houses 1–6 give excellent results.',
    hi: 'ये पाँच खाना 1 से 6 में: उत्तम फल।',
  },
  namedLater: {
    en: 'These five in houses 7–12: self-made wealth, with no worry about tomorrow.',
    hi: 'ये पाँच खाना 7 से 12 में: स्वयं बना अमीर, कल की फ़िक्र नहीं।',
  },
} satisfies Record<string, LkBiText>;
/** The one five-planet group the book names. */
export const LK_PANCHAYAT_NAMED: GrahaCode[] = ['Sa', 'Ju', 'Su', 'Ve', 'Me'];

/** All planets in one house, with only Rahu or Ketu outside (AS p336). */
export const LK_ALL_TOGETHER = {
  raj: {
    en: 'All the planets are together with one of Rahu and Ketu in an earlier house: a raj yoga.',
    hi: 'राहु या केतु पहले घर में और बाक़ी सब ग्रह बाद के घर में इकट्ठे: राजयोग।',
  },
  houses: {
    2: { en: 'Standing like a king.', hi: 'राजा जैसा मान।' },
    3: { en: 'King-like, with great standing.', hi: 'राजा जैसा, साहब-ए-इक़बाल।' },
    8: { en: 'A leader who raises himself or herself.', hi: 'हुक्मरान, अपने आप को बढ़ाए।' },
    9: { en: 'A leader who raises companions.', hi: 'हुक्मरान, साथियों को बढ़ाए।' },
  } as Record<number, LkBiText>,
};
