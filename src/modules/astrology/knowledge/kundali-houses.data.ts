/**
 * Bhava phal (K3): readings per house. Behaviour is data:
 *   - PLANET_IN_HOUSE: one short reading for each graha in each house (9 × 12), in our own words
 *     after the classical "planets in the houses" chapters;
 *   - LORD_IN_HOUSE: the lord of house A placed in house B (12 × 12), composed from the theme of A
 *     and a phrase for B (the Parashari principle: a lord carries its house's matters to where it
 *     sits), with its own-house case;
 *   - HOUSE_MODIFIERS: json-logic over the graha's facts (dignity, neecha bhanga, combustion,
 *     retrogression) adding one softened sentence each.
 * Wording is softened: tendencies, no statements about death, longevity or illness severity.
 */
import { BPHS_BOOK, PHALADEEPIKA_BOOK } from '../constants';
import type { BiText, GrahaCode } from '../constants';
import type { KundaliSource } from '../interfaces/yoga.interface';

const PROVISIONAL = {
  note: 'Provisional: chapter number, verse and page to confirm in expert review',
  noteHi: 'अस्थायी: अध्याय संख्या, श्लोक और पृष्ठ की पुष्टि विशेषज्ञ समीक्षा में शेष',
};

export const PLANET_IN_HOUSE_SOURCE: KundaliSource = {
  book: PHALADEEPIKA_BOOK,
  chapter: 'Effects of the grahas in the twelve houses (chapter number to confirm)',
  ...PROVISIONAL,
};

export const LORD_IN_HOUSE_SOURCE: KundaliSource = {
  book: BPHS_BOOK,
  chapter: 'Effects of the lords of the houses (chapter number to confirm)',
  ...PROVISIONAL,
};

/** House names (classical) and what each stands for. House 8 uses Randhra, not Ayu. */
export const HOUSE_NAMES: Record<number, BiText> = {
  1: { en: 'Tanu', hi: 'तनु' },
  2: { en: 'Dhana', hi: 'धन' },
  3: { en: 'Sahaja', hi: 'सहज' },
  4: { en: 'Sukha', hi: 'सुख' },
  5: { en: 'Putra', hi: 'पुत्र' },
  6: { en: 'Ripu', hi: 'रिपु' },
  7: { en: 'Kalatra', hi: 'कलत्र' },
  8: { en: 'Randhra', hi: 'रन्ध्र' },
  9: { en: 'Dharma', hi: 'धर्म' },
  10: { en: 'Karma', hi: 'कर्म' },
  11: { en: 'Labha', hi: 'लाभ' },
  12: { en: 'Vyaya', hi: 'व्यय' },
};

/** A [English, Hindi] pair, house 1 first. */
type Row = [string, string];

export const PLANET_IN_HOUSE: Record<GrahaCode, Row[]> = {
  Su: [
    [
      'Confident and self-reliant, with a natural wish to lead.',
      'आत्मविश्वासी और आत्मनिर्भर, नेतृत्व की स्वाभाविक इच्छा।',
    ],
    [
      'Speech carries authority; wealth comes through status or government links. Be gentle with family.',
      'वाणी में अधिकार; प्रतिष्ठा या शासन से धन। परिवार से कोमल व्यवहार रखें।',
    ],
    [
      'Courageous and enterprising; effort brings recognition.',
      'साहसी और उद्यमी; प्रयास से पहचान मिलती है।',
    ],
    [
      'Seeks dignity at home; property may come later in life. Keep peace with family elders.',
      'घर में सम्मान की चाह; संपत्ति प्रायः बाद में। परिवार के बड़ों से सामंजस्य रखें।',
    ],
    [
      'Sharp intellect and good judgment; interest in leadership, politics or teaching.',
      'तीक्ष्ण बुद्धि और अच्छा निर्णय; नेतृत्व, राजनीति या अध्यापन में रुचि।',
    ],
    [
      'Wins over rivals and does well in service or competitive work.',
      'प्रतिस्पर्धियों पर विजय; सेवा या प्रतियोगी कार्य में सफलता।',
    ],
    [
      'A partner with a strong personality; give space and respect in relationships.',
      'दृढ़ व्यक्तित्व वाला साथी; संबंधों में सम्मान और स्थान दें।',
    ],
    [
      'Interest in research and hidden subjects; pace yourself and keep a steady routine.',
      'शोध और गूढ़ विषयों में रुचि; संतुलित दिनचर्या रखें।',
    ],
    [
      'Respect for father, teachers and dharma; fortune tends to rise with age.',
      'पिता, गुरु और धर्म के प्रति आदर; आयु के साथ भाग्य बढ़ता है।',
    ],
    [
      'A strong placement for career and status; suited to authority and public roles.',
      'करियर और प्रतिष्ठा के लिए उत्तम; अधिकार और सार्वजनिक भूमिका के योग्य।',
    ],
    ['Gains through influential people and a steady income.', 'प्रभावशाली लोगों से लाभ और स्थिर आय।'],
    [
      'Interest in distant places and spiritual life; plan expenses carefully.',
      'दूर स्थानों और आध्यात्म में रुचि; व्यय की योजना बनाकर चलें।',
    ],
  ],
  Mo: [
    [
      'Gentle, caring and sensitive; the mood follows the surroundings.',
      'कोमल, स्नेही और संवेदनशील; मन वातावरण के अनुसार बदलता है।',
    ],
    [
      'Pleasant speech and support from family; income may fluctuate.',
      'मधुर वाणी और परिवार का सहयोग; आय में उतार-चढ़ाव संभव।',
    ],
    [
      'Imaginative and fond of travel; close ties with siblings.',
      'कल्पनाशील और यात्रा-प्रिय; भाई-बहनों से निकटता।',
    ],
    [
      'Comfort at home and a close bond with the mother; good for peace of mind.',
      'घर में सुख और माता से गहरा स्नेह; मानसिक शांति के लिए उत्तम।',
    ],
    [
      'Creative and emotionally intelligent; affection for children.',
      'रचनात्मक और भावनात्मक रूप से समझदार; संतान से स्नेह।',
    ],
    [
      'Caring in service work; keep emotions and routine balanced.',
      'सेवा कार्य में संवेदनशील; भावनाओं और दिनचर्या में संतुलन रखें।',
    ],
    [
      'An affectionate, caring partner; enjoys dealing with people.',
      'स्नेही और ख्याल रखने वाला साथी; लोगों से व्यवहार में रुचि।',
    ],
    [
      'Intuitive and private; inner changes come in waves, so rest and support help.',
      'अंतर्ज्ञानी और एकांतप्रिय; भीतर के बदलाव लहरों में आते हैं, विश्राम और सहयोग सहायक हैं।',
    ],
    [
      'Devotional and fortunate; fond of pilgrimage and learning.',
      'भक्तिभाव और भाग्य का साथ; तीर्थ और ज्ञान में रुचि।',
    ],
    [
      'Work with the public; career may see changes but brings recognition.',
      'जनता से जुड़ा कार्य; करियर में बदलाव पर पहचान मिलती है।',
    ],
    [
      'Gains through friends and the public; wishes tend to be fulfilled.',
      'मित्रों और जनता से लाभ; इच्छाएँ पूरी होने की प्रवृत्ति।',
    ],
    [
      'A rich inner life and good imagination; watch spending and sleep.',
      'समृद्ध भीतरी जीवन और कल्पना; व्यय और नींद का ध्यान रखें।',
    ],
  ],
  Ma: [
    [
      'Energetic, bold and quick to act; channel the energy into sport or work.',
      'ऊर्जावान, साहसी और शीघ्र कर्म करने वाले; ऊर्जा को खेल या कार्य में लगाएँ।',
    ],
    [
      'Direct speech; earns through effort. Choose words calmly in the family.',
      'स्पष्ट वाणी; परिश्रम से धन। परिवार में शांति से बोलें।',
    ],
    [
      'Very courageous and enterprising; does well in competition.',
      'अत्यंत साहसी और उद्यमी; प्रतियोगिता में सफलता।',
    ],
    [
      'A drive to own land or property; keep home life calm.',
      'भूमि-संपत्ति की प्रबल इच्छा; घर का वातावरण शांत रखें।',
    ],
    [
      'A sharp, quick mind and competitive spirit; patience helps with children and studies.',
      'तेज बुद्धि और प्रतिस्पर्धा की भावना; संतान और पढ़ाई में धैर्य सहायक।',
    ],
    [
      'Overcomes rivals and obstacles; strong for service, sport and law.',
      'शत्रु और बाधाओं पर विजय; सेवा, खेल और कानून के लिए बलवान।',
    ],
    [
      'Passionate in partnership; patience and give-and-take keep harmony.',
      'साझेदारी में उत्साह; धैर्य और लेन-देन से सामंजस्य रहता है।',
    ],
    [
      'Interest in research, engineering or hidden matters; take care with haste and safety.',
      'शोध, इंजीनियरिंग या गूढ़ विषयों में रुचि; जल्दबाज़ी और सुरक्षा का ध्यान रखें।',
    ],
    [
      'Strong convictions and an active approach to dharma; respect differing views.',
      'दृढ़ विश्वास और धर्म में सक्रियता; दूसरों के विचारों का सम्मान करें।',
    ],
    [
      'Strong for a career in action: engineering, defence, sport or management.',
      'कर्मप्रधान करियर के लिए बलवान: इंजीनियरिंग, सेना, खेल या प्रबंधन।',
    ],
    [
      'Gains through effort, property or technical work; ambitious goals are reached.',
      'परिश्रम, संपत्ति या तकनीकी कार्य से लाभ; बड़े लक्ष्य पूरे होते हैं।',
    ],
    [
      'Energy goes to distant places or spiritual discipline; keep spending and rest in check.',
      'ऊर्जा दूर स्थानों या साधना में लगती है; व्यय और विश्राम का ध्यान रखें।',
    ],
  ],
  Me: [
    ['Quick-witted, youthful and good with words.', 'चतुर, युवा स्वभाव और बात करने में निपुण।'],
    [
      'Skilled speech and good with money, accounts or trade.',
      'कुशल वाणी; धन, हिसाब या व्यापार में निपुण।',
    ],
    [
      'Good at writing, media and communication; an enterprising mind.',
      'लेखन, मीडिया और संवाद में निपुण; उद्यमी बुद्धि।',
    ],
    [
      'A learned home; comfort through education and vehicles.',
      'घर में विद्या का वातावरण; शिक्षा और वाहन से सुख।',
    ],
    [
      'A bright intellect; strong for studies, mathematics and analysis.',
      'तेज बुद्धि; पढ़ाई, गणित और विश्लेषण के लिए बलवान।',
    ],
    [
      'Analytical in service work; good for accounts, law or health-related fields.',
      'सेवा कार्य में विश्लेषक; हिसाब, कानून या स्वास्थ्य-संबंधी क्षेत्रों के लिए अच्छा।',
    ],
    [
      'A youthful, talkative partner; good for business partnerships.',
      'युवा स्वभाव और बातचीत में कुशल साथी; व्यापारिक साझेदारी के लिए अच्छा।',
    ],
    ['Research-minded and curious about hidden subjects.', 'शोधप्रिय और गूढ़ विषयों के प्रति जिज्ञासु।'],
    [
      'Learned and fond of higher studies, scriptures and teaching.',
      'विद्वान; उच्च शिक्षा, शास्त्र और अध्यापन में रुचि।',
    ],
    [
      'A career in communication, trade, writing or analysis.',
      'संवाद, व्यापार, लेखन या विश्लेषण में करियर।',
    ],
    [
      'Gains through trade, intellect and a wide circle of contacts.',
      'व्यापार, बुद्धि और संपर्कों से लाभ।',
    ],
    [
      'An imaginative mind; interest in foreign languages or spiritual study. Keep track of spending.',
      'कल्पनाशील मन; विदेशी भाषा या आध्यात्मिक अध्ययन में रुचि। व्यय का हिसाब रखें।',
    ],
  ],
  Ju: [
    [
      'Wise, generous and respected; a blessing for the whole chart.',
      'बुद्धिमान, उदार और सम्मानित; पूरी कुंडली के लिए शुभ।',
    ],
    [
      'Wealth and wise speech; family life tends to be good.',
      'धन और विवेकपूर्ण वाणी; पारिवारिक जीवन प्रायः सुखी।',
    ],
    [
      'Thoughtful courage and good relations with siblings; effort brings growth.',
      'विवेकपूर्ण साहस और भाई-बहनों से अच्छे संबंध; प्रयास से उन्नति।',
    ],
    ['A happy home, good education and comforts.', 'सुखी घर, अच्छी शिक्षा और सुविधाएँ।'],
    [
      'Wise and learned; blessings for children and studies.',
      'ज्ञानी और विद्वान; संतान और विद्या के लिए शुभ।',
    ],
    [
      'Overcomes rivals through fairness; good for service and counselling.',
      'न्याय से प्रतिस्पर्धा पर विजय; सेवा और परामर्श के लिए अच्छा।',
    ],
    [
      'A wise, supportive partner; good for marriage and partnerships.',
      'समझदार और सहयोगी साथी; विवाह और साझेदारी के लिए शुभ।',
    ],
    [
      'Interest in deep and spiritual knowledge; support comes in times of change.',
      'गहन और आध्यात्मिक ज्ञान में रुचि; बदलाव के समय सहयोग मिलता है।',
    ],
    [
      'Very fortunate; devotion to dharma, teachers and higher learning.',
      'अत्यंत भाग्यशाली; धर्म, गुरु और उच्च शिक्षा में आस्था।',
    ],
    [
      'A respected career, often in teaching, law, finance or advisory roles.',
      'सम्मानित करियर, प्रायः अध्यापन, कानून, वित्त या परामर्श में।',
    ],
    [
      'Steady gains and helpful friends; wishes tend to be fulfilled.',
      'स्थिर लाभ और सहायक मित्र; इच्छाएँ पूरी होने की प्रवृत्ति।',
    ],
    [
      'Spends on good causes; interest in spirituality and distant places.',
      'शुभ कार्यों पर व्यय; आध्यात्म और दूर स्थानों में रुचि।',
    ],
  ],
  Ve: [
    ['Charming and artistic, fond of comfort and beauty.', 'आकर्षक और कलाप्रिय; सुख और सौंदर्य में रुचि।'],
    [
      'Sweet speech; wealth through arts, beauty or fine goods.',
      'मधुर वाणी; कला, सौंदर्य या उत्तम वस्तुओं से धन।',
    ],
    [
      'Artistic talents and pleasant relations with siblings.',
      'कलात्मक प्रतिभा और भाई-बहनों से मधुर संबंध।',
    ],
    [
      'A comfortable home, vehicles and a pleasant family life.',
      'सुखद घर, वाहन और आनंदमय गृहस्थ जीवन।',
    ],
    [
      'Creative and romantic; talent in arts and entertainment.',
      'रचनात्मक और रोमानी; कला और मनोरंजन में प्रतिभा।',
    ],
    [
      'Pleasant at work; keep a balance between comfort and discipline.',
      'कार्यस्थल पर मधुर व्यवहार; सुख और अनुशासन में संतुलन रखें।',
    ],
    [
      'An attractive, loving partner; strong for marriage and partnership.',
      'आकर्षक और प्रेमपूर्ण साथी; विवाह और साझेदारी के लिए बलवान।',
    ],
    [
      'Gains through partner or inheritance; interest in hidden arts.',
      'साथी या विरासत से लाभ; गूढ़ कलाओं में रुचि।',
    ],
    [
      'Fortunate; enjoys travel, culture and refined learning.',
      'भाग्यशाली; यात्रा, संस्कृति और परिष्कृत ज्ञान में आनंद।',
    ],
    [
      'A career in arts, design, hospitality, finance or beauty.',
      'कला, डिज़ाइन, आतिथ्य, वित्त या सौंदर्य में करियर।',
    ],
    ['Gains through social circles, arts and comforts.', 'सामाजिक संपर्क, कला और सुख-सुविधाओं से लाभ।'],
    ['Enjoys comforts and travel; spend with balance.', 'सुख और यात्रा का आनंद; व्यय में संतुलन रखें।'],
  ],
  Sa: [
    [
      'Serious, disciplined and patient; strength grows with age.',
      'गंभीर, अनुशासित और धैर्यवान; आयु के साथ बल बढ़ता है।',
    ],
    [
      'Careful with money and words; wealth builds slowly and steadily.',
      'धन और वाणी में सावधान; धन धीरे-धीरे स्थिर रूप से बढ़ता है।',
    ],
    [
      'Persistent effort and steady courage; good for long-term work.',
      'निरंतर प्रयास और स्थिर साहस; दीर्घकालीन कार्य के लिए अच्छा।',
    ],
    [
      'Responsibilities at home; property comes with patience.',
      'घर में ज़िम्मेदारियाँ; संपत्ति धैर्य से मिलती है।',
    ],
    [
      'A serious, practical mind; studies and children ask for patience.',
      'गंभीर, व्यावहारिक बुद्धि; पढ़ाई और संतान में धैर्य चाहिए।',
    ],
    [
      'Strong against rivals and obstacles; steady in service work.',
      'शत्रु और बाधाओं पर बलवान; सेवा कार्य में स्थिर।',
    ],
    [
      'A mature, dependable partner; marriage may come later and grows steadier with time.',
      'परिपक्व और भरोसेमंद साथी; विवाह कुछ देर से, समय के साथ स्थिर।',
    ],
    [
      'Patience through changes; interest in deep research. Steady routines help.',
      'बदलावों में धैर्य; गहन शोध में रुचि। नियमित दिनचर्या सहायक।',
    ],
    [
      'A practical approach to dharma; fortune grows through hard work.',
      'धर्म के प्रति व्यावहारिक दृष्टि; परिश्रम से भाग्य बढ़ता है।',
    ],
    [
      'A steady rise in career through hard work and responsibility.',
      'परिश्रम और ज़िम्मेदारी से करियर में स्थिर उन्नति।',
    ],
    [
      'Steady gains over time and loyal, older friends.',
      'समय के साथ स्थिर लाभ और वफ़ादार, वरिष्ठ मित्र।',
    ],
    [
      'Spending on duties; interest in solitude and spiritual discipline.',
      'कर्तव्यों पर व्यय; एकांत और साधना में रुचि।',
    ],
  ],
  Ra: [
    [
      'Ambitious and unconventional, with a strong wish to stand out.',
      'महत्वाकांक्षी और अलग सोच वाले; अलग दिखने की प्रबल इच्छा।',
    ],
    [
      'Unusual ways of earning; choose words carefully in the family.',
      'आय के असामान्य साधन; परिवार में सोच-समझकर बोलें।',
    ],
    [
      'Bold and adventurous; good with media or technology.',
      'साहसी और जोखिम उठाने वाले; मीडिया या तकनीक में निपुण।',
    ],
    ['Restless at home; changes of residence are possible.', 'घर में अस्थिरता; निवास में बदलाव संभव।'],
    [
      'An unconventional intellect; interest in new or foreign subjects.',
      'अलग प्रकार की बुद्धि; नए या विदेशी विषयों में रुचि।',
    ],
    [
      'Strong against rivals and competition; good for service roles.',
      'शत्रु और प्रतियोगिता पर बलवान; सेवा कार्य के लिए अच्छा।',
    ],
    [
      'The partner may come from a different background; keep trust and clarity.',
      'साथी अलग पृष्ठभूमि का हो सकता है; विश्वास और स्पष्टता रखें।',
    ],
    [
      'Interest in occult subjects or research; sudden changes call for caution.',
      'गूढ़ विद्या या शोध में रुचि; अचानक बदलावों में सावधानी रखें।',
    ],
    [
      'Unconventional beliefs; travel to distant places for learning.',
      'अलग प्रकार की आस्थाएँ; ज्ञान के लिए दूर की यात्रा।',
    ],
    [
      'Ambition for status; a career in technology, foreign work or public life.',
      'प्रतिष्ठा की महत्वाकांक्षा; तकनीक, विदेश या सार्वजनिक जीवन में करियर।',
    ],
    [
      'Good for gains and a large network; wishes are fulfilled through others.',
      'लाभ और बड़े संपर्क के लिए अच्छा; दूसरों के माध्यम से इच्छाएँ पूरी।',
    ],
    ['Links with foreign lands; watch expenses and sleep.', 'विदेश से संबंध; व्यय और नींद का ध्यान रखें।'],
  ],
  Ke: [
    [
      'Introspective and intuitive; less concerned with appearances.',
      'अंतर्मुखी और अंतर्ज्ञानी; दिखावे में कम रुचि।',
    ],
    [
      'Simple speech and a detached view of money; give the family attention.',
      'सरल वाणी और धन से विरक्ति; परिवार पर ध्यान दें।',
    ],
    [
      'Natural courage and skill; few but deep ties with siblings.',
      'स्वाभाविक साहस और कौशल; भाई-बहनों से कम पर गहरे संबंध।',
    ],
    [
      'Detached from comforts; inner peace comes through spirituality.',
      'सुखों से विरक्ति; आध्यात्म से भीतरी शांति।',
    ],
    [
      'An intuitive intellect; interest in mantra, mathematics or old texts.',
      'अंतर्ज्ञानी बुद्धि; मंत्र, गणित या प्राचीन ग्रंथों में रुचि।',
    ],
    [
      'Overcomes rivals; good for healing or technical service.',
      'शत्रुओं पर विजय; चिकित्सा या तकनीकी सेवा के लिए अच्छा।',
    ],
    [
      'A detached or spiritual partner; give the relationship time and attention.',
      'विरक्त या आध्यात्मिक साथी; संबंध को समय और ध्यान दें।',
    ],
    [
      'Deep interest in occult subjects and research; strong intuition.',
      'गूढ़ विद्या और शोध में गहरी रुचि; प्रबल अंतर्ज्ञान।',
    ],
    ['A spiritual inclination; finds its own path in dharma.', 'आध्यात्मिक झुकाव; धर्म में अपना मार्ग।'],
    [
      'Work done without seeking credit; technical or spiritual fields suit.',
      'श्रेय की चाह के बिना कार्य; तकनीकी या आध्यात्मिक क्षेत्र उपयुक्त।',
    ],
    ['Gains come unexpectedly; few wants.', 'लाभ अप्रत्याशित रूप से; कम इच्छाएँ।'],
    [
      'A strong pull towards spirituality and liberation; spend wisely.',
      'आध्यात्म और मोक्ष की ओर प्रबल झुकाव; विवेक से व्यय करें।',
    ],
  ],
};

/**
 * Lord of house A in house B. The sentence is built as LORD_IN_HOUSE.lead + LORD_IN_HOUSE.to[B];
 * {theme}/{themeHi} is house A's theme (HOUSE_THEMES), {from} is A, {graha}/{grahaHi} the lord.
 */
export const LORD_IN_HOUSE: {
  lead: BiText;
  own: BiText;
  to: Record<number, BiText>;
} = {
  lead: {
    en: 'The lord of house {from} ({graha}) sits in house {to}: {theme} ',
    hi: 'भाव {from} के स्वामी ({grahaHi}) भाव {to} में हैं: {themeHi} से जुड़े विषय ',
  },
  own: {
    en: 'stay strong and protected, as the lord sits in its own house.',
    hi: 'सुरक्षित और बलवान रहते हैं, क्योंकि स्वामी अपने ही भाव में है।',
  },
  to: {
    1: {
      en: 'come through your own effort and personality, and stay close to your life.',
      hi: 'आपके अपने प्रयास और व्यक्तित्व से आते हैं और जीवन के निकट रहते हैं।',
    },
    2: {
      en: 'connect with family, speech and income.',
      hi: 'परिवार, वाणी और आय से जुड़ते हैं।',
    },
    3: {
      en: 'grow through effort, courage, short travel and siblings.',
      hi: 'प्रयास, साहस, छोटी यात्राओं और भाई-बहनों से बढ़ते हैं।',
    },
    4: {
      en: 'connect with home, mother, property and peace of mind.',
      hi: 'घर, माता, संपत्ति और मानसिक शांति से जुड़ते हैं।',
    },
    5: {
      en: 'connect with learning, children and creative intelligence, a fortunate link.',
      hi: 'विद्या, संतान और रचनात्मक बुद्धि से जुड़ते हैं, यह शुभ संबंध है।',
    },
    6: {
      en: 'involve service, competition and daily work; results come by overcoming obstacles.',
      hi: 'सेवा, प्रतिस्पर्धा और दैनिक कार्य से जुड़ते हैं; बाधाएँ पार करने पर फल मिलता है।',
    },
    7: {
      en: 'connect with partners, marriage and dealings with others.',
      hi: 'साथी, विवाह और दूसरों से व्यवहार से जुड़ते हैं।',
    },
    8: {
      en: 'go through changes and unexpected turns; patience and research help.',
      hi: 'बदलाव और अप्रत्याशित मोड़ों से गुज़रते हैं; धैर्य और शोध सहायक हैं।',
    },
    9: {
      en: 'are supported by fortune, teachers and dharma, a fortunate link.',
      hi: 'भाग्य, गुरु और धर्म से सहयोग पाते हैं, यह शुभ संबंध है।',
    },
    10: {
      en: 'connect with career, action and public standing.',
      hi: 'करियर, कर्म और सार्वजनिक प्रतिष्ठा से जुड़ते हैं।',
    },
    11: {
      en: 'bring gains, friends and fulfilled wishes.',
      hi: 'लाभ, मित्र और पूरी होती इच्छाएँ लाते हैं।',
    },
    12: {
      en: 'involve expenses, distant places or spiritual pursuits; plan spending carefully.',
      hi: 'व्यय, दूर स्थानों या आध्यात्मिक साधना से जुड़ते हैं; व्यय की योजना सावधानी से बनाएँ।',
    },
  },
};

/** One sentence added when the json-logic `when` holds on the graha's facts (GrahaFact). */
export interface HouseModifier {
  code: string;
  when: Record<string, unknown>;
  text: string;
  textHi: string;
}

const isNode = { in: [{ var: 'code' }, ['Ra', 'Ke']] };

export const HOUSE_MODIFIERS: HouseModifier[] = [
  {
    code: 'exalted',
    when: { '==': [{ var: 'dignity' }, 'exalted'] },
    text: '{graha} is exalted here, so these results come more fully.',
    textHi: '{grahaHi} यहाँ उच्च का है, इसलिए ये फल अधिक पूर्ण रूप से मिलते हैं।',
  },
  {
    code: 'own',
    when: { '==': [{ var: 'dignity' }, 'own'] },
    text: '{graha} is in its own sign, so these results come with confidence.',
    textHi: '{grahaHi} स्वराशि में है, इसलिए ये फल आत्मविश्वास से मिलते हैं।',
  },
  {
    code: 'neecha-bhanga',
    when: { var: 'neechaBhanga' },
    text: '{graha} is debilitated, but the debility is cancelled (neecha bhanga), so results improve with time.',
    textHi: '{grahaHi} नीच का है, पर नीच भंग है, इसलिए समय के साथ फल सुधरते हैं।',
  },
  {
    code: 'debilitated',
    when: {
      and: [{ '==': [{ var: 'dignity' }, 'debilitated'] }, { '!': { var: 'neechaBhanga' } }],
    },
    text: '{graha} is debilitated, so these results come after patience and steady effort.',
    textHi: '{grahaHi} नीच का है, इसलिए ये फल धैर्य और निरंतर प्रयास के बाद मिलते हैं।',
  },
  {
    code: 'combust',
    when: { var: 'combust' },
    text: '{graha} is close to the Sun (combust), so its results may come more quietly.',
    textHi: '{grahaHi} सूर्य के निकट (अस्त) है, इसलिए इसके फल धीरे-धीरे मिल सकते हैं।',
  },
  {
    code: 'retrograde',
    when: { and: [{ var: 'retrograde' }, { '!': isNode }] },
    text: '{graha} is retrograde, so these matters may be revisited before they settle.',
    textHi: '{grahaHi} वक्री है, इसलिए ये विषय स्थिर होने से पहले दोबारा सामने आ सकते हैं।',
  },
];

export const HOUSE_NOTES: { text: string; textHi: string }[] = [
  {
    text: 'Each house is read from its lord (where the lord sits) and from the grahas in it. The house sign follows the lagna (whole-sign houses).',
    textHi:
      'हर भाव उसके स्वामी (स्वामी कहाँ बैठा है) और उसमें स्थित ग्रहों से पढ़ा गया है। भाव की राशि लग्न से क्रम में है (पूर्ण-राशि भाव)।',
  },
  {
    text: 'Readings are short tendencies in our own words after the classical texts; aspects and divisional charts can change them. For decisions, consult a qualified astrologer.',
    textHi:
      'ये शास्त्रों पर आधारित, हमारे अपने शब्दों में संक्षिप्त प्रवृत्तियाँ हैं; दृष्टि और वर्ग कुंडलियाँ इन्हें बदल सकती हैं। निर्णयों के लिए योग्य ज्योतिषी से परामर्श करें।',
  },
];
