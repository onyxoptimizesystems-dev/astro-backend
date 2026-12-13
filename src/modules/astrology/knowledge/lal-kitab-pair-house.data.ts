/**
 * House-by-house lines for two planets sharing a house (P5b). Source: "Arun Sanhita – Lal Kitab",
 * AS p257–320. Paraphrased in our own words; death, lifespan, childlessness and body-mark lines are
 * left out and harsh ones softened to a caution. Houses the book skips ("the rest give their own
 * result") have no entry. Rahu–Ketu has none: they never share a house in a birth chart.
 */
import type { LkBiText } from './lal-kitab-life.data';

export interface LkPairHouseLine {
  houses: number[];
  /** Which side of the pair the line speaks for. */
  side: 'good' | 'troubled';
  text: LkBiText;
}

const g = (houses: number[], en: string, hi: string): LkPairHouseLine => ({
  houses,
  side: 'good',
  text: { en, hi },
});
const b = (houses: number[], en: string, hi: string): LkPairHouseLine => ({
  houses,
  side: 'troubled',
  text: { en, hi },
});

/** Keyed "Ju-Su" in the order of LK_PAIRS. */
export const LK_PAIR_HOUSE: Record<string, LkPairHouseLine[]> = {
  'Ju-Su': [
    g(
      [1],
      'Commands respect like a king; a comfortable home life and success through skilled handwork, even without much schooling.',
      'राजा जैसा मान; गृहस्थी का सुख और हाथ के हुनर से सफलता, चाहे पढ़ाई कम हो।',
    ),
    g(
      [2],
      'A fine house and a cheerful, brave life; stay kind with that strength.',
      'शानदार मकान और प्रसन्न, बहादुर जीवन; इस ताक़त के साथ दया भी रखें।',
    ),
    b(
      [2],
      'Greed can undo the family’s standing even when there is plenty of money.',
      'लालच हो तो बहुत धन होते हुए भी ख़ानदान का मान घटता है।',
    ),
    g(
      [3],
      'Wealth keeps growing as long as greed stays away.',
      'जब तक लालच न हो, दौलत लगातार बढ़ती है।',
    ),
    g(
      [4],
      'Turns even stone into gold: Saturn’s work and goods pay, with authority in life.',
      'पत्थर से भी सोना बनाए: शनि के काम और चीज़ें लाभ दें, जीवन में हुकूमत रहे।',
    ),
    b(
      [4],
      'With Saturn in 10, results fall asleep: decisions at work may go against you unless Saturn is good.',
      'शनि खाना 10 में हो तो फल सोया रहता है: शनि नेक न हो तो सरकारी कामों के फ़ैसले उलटे पड़ सकते हैं।',
    ),
    g(
      [5],
      'Children prosper and bring support; opponents fade, and even difficult planets here do no harm.',
      'संतान फलती है और सहारा देती है; विरोधी हटते हैं, पापी ग्रह भी यहाँ हानि नहीं करते।',
    ),
    g(
      [6, 7, 10, 11],
      'Each planet gives its own house result; their joint effect shows mostly later in life.',
      'दोनों ग्रह अपना-अपना फल देते हैं; मिला हुआ असर अक्सर बुढ़ापे की ओर दिखता है।',
    ),
    g([8], 'Luck stays awake and protects in danger.', 'भाग्य जागता रहता है और ख़तरे में बचाव करता है।'),
    g(
      [9, 12],
      'The whole family line grows — in members, standing and money.',
      'पूरे ख़ानदान की बढ़ोतरी — सदस्य, मान और धन में।',
    ),
  ],
  'Ju-Mo': [
    g([1], 'Gives the same result as both planets in house 2.', 'दोनों के खाना 2 वाला ही फल।'),
    g(
      [2],
      'A shade and support for many; mother’s comfort, farm land, inherited property and unseen help grow.',
      'बहुतों के लिए छाया और सहारा; माता का सुख, खेती की ज़मीन, जद्दी जायदाद और ग़ैबी मदद।',
    ),
    b(
      [2],
      'When Mercury or Rahu join in, both planets weaken; living with the wife’s sister in the home is not favoured.',
      'बुध या राहु का संबंध हो तो दोनों ग्रह कमज़ोर; साली का साथ रहना शुभ नहीं।',
    ),
    g(
      [3],
      'Fortunate with money and lifts the brothers too; the home fills with good things.',
      'भाग्यवान, धनवान; भाइयों को भी तारे और घर शान से भर जाए।',
    ),
    g(
      [4],
      'Wealth flows from birth; a small boat does a ship’s work, the family helps and the heart is at peace.',
      'जन्म से धन का चश्मा; छोटी नाव भी जहाज़ का काम दे, कबीला मदद करे और मन शांत रहे।',
    ),
    g(
      [5],
      'Acts like a good Sun: trade in ready goods and work with the pen help you and others.',
      'सूर्य जैसा नेक फल: हाज़िर माल का व्यापार और क़लम का काम अपने और दूसरों के लिए लाभकारी।',
    ),
    g(
      [6],
      'The result follows how Mercury and Ketu stand in the chart; a well for a hospital does no harm.',
      'बुध और केतु जैसे हों वैसा ही असर; अस्पताल के लिए कुआँ लगवाना मंदा नहीं।',
    ),
    b(
      [6],
      'Sinking a well on farm land or as public work can spoil the good result.',
      'खेती की ज़मीन या जन-कल्याण में कुआँ लगवाना अच्छे असर को बिगाड़ सकता है।',
    ),
    g([7], 'Brokerage and trade bring good gains.', 'दलाली और व्यापार से बहुत फ़ायदा।'),
    b(
      [7],
      'A harder childhood and worries for the parents; money may dip after marriage or a daughter’s birth, so plan for it.',
      'बचपन में तकलीफ़ और माता-पिता की चिंता; विवाह या बेटी के जन्म के बाद धन घट सकता है, इसलिए पहले से तैयारी रखें।',
    ),
    g(
      [8],
      'Some brothers help like commanders and some quarrel, but your own money stays safe.',
      'कोई भाई कमांडर जैसी मदद दे, कोई लड़ाई का बहाना हो, पर आपका धन सुरक्षित रहता है।',
    ),
    b(
      [8],
      'Money can divide brothers; avoid bringing Saturn’s or Mars’s things from the mother’s family.',
      'धन भाइयों में फूट डाल सकता है; ननिहाल से शनि या मंगल की चीज़ें न लाएँ।',
    ),
    g(
      [9],
      'A tree raised on milk: long support of parents, peace of heart, pilgrimage, and money that returns in good years.',
      'दूध से पला पेड़: माता-पिता का लंबा सुख, दिल की शांति, तीर्थ यात्रा और अच्छे सालों में धन की लहर।',
    ),
    b(
      [9],
      'Living on charity or on money taken for a daughter spoils both planets.',
      'दान-ख़ैरात या लड़की के पैसे पर गुज़ारा दोनों ग्रहों को बिगाड़ता है।',
    ),
    g(
      [10],
      'A self-made person; listening to others and to the father keeps luck steady.',
      'अपने दम पर बना व्यक्ति; दूसरों और पिता की बात सुनने से भाग्य टिकता है।',
    ),
    b(
      [10],
      'Parents’ wealth may be more show than help; pride misleads, so rely on your own work.',
      'माता-पिता की दौलत दिखावे की रह सकती है; घमंड धोखा देता है, अपनी मेहनत पर भरोसा रखें।',
    ),
    g(
      [11],
      'Work for the public’s comfort lifts others; your own luck follows the planets in house 3, and sleeps if it is empty.',
      'लोगों के आराम के काम दूसरों को तारते हैं; अपनी क़िस्मत खाना 3 के ग्रहों से, वह खाली हो तो सोई रहे।',
    ),
    b(
      [11],
      'With Mercury, Venus or Rahu in 3 the parents have worries; caring for daughters, sisters, cows and grandparents helps.',
      'खाना 3 में बुध, शुक्र या राहु हो तो माता-पिता को परेशानी; बेटी-बहन, गाय और नाना-नानी की सेवा सहायक।',
    ),
    g([12], 'A king with a detached heart, like Raja Janak.', 'राजा जनक की तरह धन के बीच भी त्यागी।'),
    b(
      [12],
      'Money may thin out around a marriage or a daughter’s birth; keep the house bright and free of cobwebs.',
      'विवाह या बेटी के जन्म के समय धन घट सकता है; घर में रोशनी रखें और जाले न लगने दें।',
    ),
  ],
  'Ju-Ve': [
    g([1], 'Respect comes even far from home.', 'घर से दूर भी इज़्ज़त मिलती है।'),
    b(
      [1],
      'Money stays thin and home life is strained; simple habits help.',
      'धन की तंगी और गृहस्थी में खिंचाव; सादा रहन-सहन मदद करता है।',
    ),
    g(
      [2],
      'Earns gold from earth: work with land, clay or farming pays.',
      'मिट्टी से सोना: ज़मीन, मिट्टी या खेती के काम फलते हैं।',
    ),
    b(
      [2],
      'Dealing in gold tends to lose; matters of children may face delays or disputes.',
      'सोने के काम में घाटा; संतान के मामलों में देरी या झगड़े।',
    ),
    g(
      [3],
      'Cheerful and fortunate; money helps the brothers and the wife supports like a brother.',
      'प्रसन्न और भाग्यवान; धन भाइयों को तारे और पत्नी भाई जैसी मदद दे।',
    ),
    b(
      [3],
      'Flattery at the height of success leads to losses.',
      'ऊँचे समय में ख़ुशामद से हानि शुरू होती है।',
    ),
    g(
      [4],
      'Jupiter’s good house-4 result holds while conduct with women stays respectful.',
      'स्त्रियों के प्रति आचरण ठीक रहे तो बृहस्पति खाना 4 का नेक फल।',
    ),
    b(
      [4],
      'Restless relationships unsettle home and children.',
      'अस्थिर संबंध घर और संतान को बेचैन करते हैं।',
    ),
    g(
      [5],
      'Earns well through learning; growth continues with education and children.',
      'विद्या से ख़ूब धन; विद्या और संतान के साथ बढ़त।',
    ),
    b(
      [5],
      'An affair outside marriage brings losses and theft.',
      'विवाह से बाहर का संबंध धन हानि और चोरी लाता है।',
    ),
    g(
      [6],
      'Pure gold kept in the wife’s hair supports children and luck.',
      'पत्नी के बालों में शुद्ध सोना संतान और भाग्य में मदद देता है।',
    ),
    b(
      [6],
      'Disrespect to the wife turns luck down; honour her for family blessings.',
      'पत्नी की बेक़द्री से भाग्य मंदा; उसका मान रखने से बरकत।',
    ),
    g(
      [7],
      'Mercury’s goods, work and relatives keep want away; after a fall, life settles well again.',
      'बुध की चीज़ें, काम और रिश्तेदार तंगी नहीं आने देते; गिरकर भी दोबारा ख़ुशहाली।',
    ),
    b(
      [7],
      'Others in the house enjoy comfort while you stay restless; possessive attachment causes sorrow.',
      'घर के सब आराम करें पर ख़ुद बेआराम; अंधा लगाव दुख का कारण।',
    ),
    g(
      [8],
      'Except for money, results are good; money follows Jupiter in 2.',
      'धन को छोड़कर बाक़ी सब असर अच्छा; धन के लिए बृहस्पति खाना 2 जैसा फल।',
    ),
    g(
      [9],
      'Each gives its own house-9 result and both stay good: worldly comfort and pilgrimage.',
      'दोनों खाना 9 का अपना फल देते हैं, फिर भी अच्छा: दुनिया का आराम और तीर्थ यात्रा।',
    ),
    b([9], 'The wife’s side of luck may run lean.', 'स्त्री भाग्य की ओर से तंगी हो सकती है।'),
    g([10], 'Self-earned money stays sound.', 'अपना कमाया धन ख़राब नहीं होता।'),
    b(
      [10],
      'Ancestral wealth turns to dust when conduct goes against dharma; guard health and character in youth.',
      'आचरण धर्म के ख़िलाफ़ हो तो पैतृक धन मिट्टी; जवानी में सेहत और चाल-चलन सँभालें।',
    ),
    g(
      [11],
      'Both give their own results; good advice comes along with love.',
      'दोनों अपना-अपना फल देते हैं; प्रेम के साथ नसीहत भी मिलती है।',
    ),
    b(
      [11],
      'Vitality and luck run down when house 3 is empty; use the remedy of Venus in 11.',
      'खाना 3 खाली हो तो शक्ति और भाग्य घटे; शुक्र खाना 11 का उपाय करें।',
    ),
    g([12], 'All household comfort and spiritual ease.', 'गृहस्थी का पूरा आराम और रूहानी सुकून।'),
    b([12], 'Speculation and betting give poor results.', 'सट्टे का काम मंदा फल देता है।'),
  ],
  'Ju-Ma': [
    g([1], 'Very rich and in authority.', 'बहुत अमीर और हुकूमत वाला।'),
    b(
      [1],
      'Mercury acting as minister can spoil both planets.',
      'बुध वज़ीर बने तो दोनों ग्रहों का असर बिगाड़ सकता है।',
    ),
    g(
      [2],
      'The wife’s family is a good tie; companions stand by you, and with Mercury in 6 intelligence earns well.',
      'ससुराल से नेक संबंध; साथी जान लगा दें, और बुध खाना 6 में हो तो बुद्धि से धन।',
    ),
    b([2], 'Weak results when a troubled Mars joins in.', 'मंगल बद का संबंध हो तो फल मंदा।'),
    g(
      [3],
      'Guards and keeps the elders’ house and is unmatched in worship, though not a big earner.',
      'बुज़ुर्गों के घर की पूरी हिफ़ाज़त और पूजा-पाठ में बेजोड़, चाहे धन बड़ा न हो।',
    ),
    g(
      [4],
      'The family has many men; money comes only in measure.',
      'परिवार में मर्दों की कमी नहीं, पर धन गुज़ारे भर।',
    ),
    g(
      [5],
      'Wealth springs up with children’s birth and grows with giving.',
      'संतान के जन्म के साथ धन का चश्मा, जो दान देने से बढ़ता है।',
    ),
    b([5], 'Taking charity weakens luck and health.', 'दान लेने से भाग्य और सेहत कमज़ोर।'),
    g(
      [6],
      'Plays the elder brother; the father stays well and Mercury gives good results.',
      'ख़ुद बड़े भाई की भूमिका; पिता पर बुरा असर नहीं, बुध का फल भी नेक।',
    ),
    b(
      [6],
      'Mercury’s and Ketu’s matters — trade, relatives, children — need extra care.',
      'बुध और केतु के मामले — कारोबार, रिश्तेदार, संतान — ध्यान माँगते हैं।',
    ),
    b([7], 'Debts can build up in spite of a good income.', 'अच्छी आय होते हुए भी क़र्ज़ हो सकता है।'),
    g([8], 'Each planet gives its own house-8 result.', 'दोनों अपना-अपना खाना 8 का फल देते हैं।'),
    b(
      [8],
      'A weak spell falls on one’s own family line, more so if Mercury is troubled.',
      'मंदा समय अपने ही ख़ानदान पर आता है, ख़ासकर जब बुध मंदा हो।',
    ),
    g([9], 'Excellent for home, family and money.', 'गृहस्थी, परिवार और धन में हर तरह से उत्तम।'),
    g([10], 'Planets in 4 and 6 decide the luck.', 'खाना 4 और 6 के ग्रह क़िस्मत का फ़ैसला करते हैं।'),
    b(
      [10],
      'With 4 and 6 empty, luck is only gold plating; avoid free goods and dishonest gain.',
      'खाना 4 और 6 खाली हों तो क़िस्मत पर सिर्फ़ मुलम्मा; मुफ़्त के माल और बेईमानी से बचें।',
    ),
    g(
      [11],
      'Royal while brother and father are around; keep things of Mars and Jupiter at home.',
      'भाई और पिता के रहते शाही हालत; मंगल और बृहस्पति की चीज़ें घर में क़ायम रखें।',
    ),
    b(
      [11],
      'Without Jupiter’s and Mars’s goods, work and relatives, luck clouds over.',
      'बृहस्पति और मंगल की चीज़ों, काम और रिश्तेदारों के बिना भाग्य धुँधला।',
    ),
    g(
      [12],
      'A large, good family; your blessing lifts others and you sleep in peace.',
      'बड़ा और उत्तम परिवार; जिसे आशीर्वाद दें वह तर जाए, ख़ुद मीठी नींद।',
    ),
  ],
  'Ju-Me': [
    g([1], 'Rich or an officer.', 'अमीर या अफ़सर।'),
    b(
      [1],
      'A poor and unwise ascetic’s luck; use good judgement with money.',
      'निर्धन साधु जैसी क़िस्मत; धन में समझदारी रखें।',
    ),
    g([2], 'Spiritual wisdom, money and good counsel.', 'ब्रह्मज्ञान, धन और उपदेश उत्तम।'),
    g(
      [3],
      'Money with authority, a brave and single-minded nature.',
      'धन और हुकूमत साथ, शूरवीर और एक तरफ़ा तबीयत।',
    ),
    b([3], 'Venus matters (marriage, comforts) weaken.', 'शुक्र के मामले (विवाह, सुख) मंदे।'),
    g(
      [4],
      'A raj yoga: father’s side and long-term growth are excellent and Mars does no harm.',
      'राजयोग: पिता और उम्र की रेखा का उत्तम फल, मंगल का असर बुरा नहीं।',
    ),
    b(
      [4],
      'Fear and wrong deeds bring ruin; choose courage and honest work, and lean on family in low times.',
      'डर और बुरे काम बर्बादी लाते हैं; हिम्मत और ईमानदारी रखें, कठिन समय में परिवार का सहारा लें।',
    ),
    g(
      [5],
      'Happy and fortunate, more so after a child born on a Thursday.',
      'प्रसन्न और भाग्यवान, ख़ासकर वीरवार को जन्मे बच्चे के बाद।',
    ),
    g([6], 'Devoted to worship.', 'पूजा-पाठ वाला।'),
    b([6], 'Indulgence is the weak spot.', 'ऐशपरस्ती कमज़ोरी है।'),
    g([7], 'Very good in a woman’s chart.', 'स्त्री के टेवे में शुभ।'),
    b(
      [7],
      'In a man’s chart money swings between plenty and want; take advice before big decisions.',
      'पुरुष के टेवे में धन कभी ख़ूब कभी तंग; बड़े फ़ैसलों से पहले सलाह लें।',
    ),
    g([8], 'With house 2 empty, Mercury is never troubled.', 'खाना 2 खाली हो तो बुध कभी मंदा नहीं।'),
    b(
      [8],
      'Frequent ill health, and storms in luck around ages 16–22; every task needs a second try.',
      'बीमारी का साथ और 16–22 की उम्र में भाग्य के तूफ़ान; हर काम में दोबारा कोशिश।',
    ),
    b(
      [9],
      'Marriage and family life need care; see Mercury in 9.',
      'विवाह और गृहस्थी का ध्यान; बुध खाना 9 देखें।',
    ),
    g(
      [10],
      'Together they do well: money and a contented family.',
      'मिलकर दोनों उत्तम: धन और सुखी कबीला।',
    ),
    g(
      [11],
      'Money grows when the pair comes to house 1 in the yearly chart (ages 11, 23, 36); learned, modest, with a good name.',
      'वर्षफल में दोनों खाना 1 में आएँ (11, 23, 36 की उम्र) तो धन ही धन; विद्वान, शर्मसार, नेकनाम।',
    ),
    g([12], 'Good personal luck; trade stays modest.', 'अपने लिए नेक भाग्य; व्यापार मामूली।'),
  ],
  'Ju-Sa': [
    g([1], 'A saint or teacher, though with little money.', 'साधु या गुरु, मगर धन कम।'),
    b([1], 'Money runs very thin when Saturn is troubled.', 'शनि मंदा हो तो धन की बहुत तंगी।'),
    g(
      [2],
      'Learned; Saturn’s condition decides the shine. Good for health, with true devotion.',
      'विद्वान; चमक का फ़ैसला शनि की हालत से। सेहत के लिए उत्तम और सच्ची लगन।',
    ),
    b(
      [2],
      'Health may dip when the pair returns to house 2 in the yearly chart (ages 9, 21, 33, 45, 57…); Saturn’s remedy helps.',
      'वर्षफल में दोनों फिर खाना 2 में आएँ (9, 21, 33, 45, 57… की उम्र) तो सेहत पर असर; शनि का उपाय मदद करे।',
    ),
    g(
      [3],
      'A middle-class life of comfort, better still in later years.',
      'मध्यम दर्जे का सुखी जीवन, बुढ़ापे में और आराम।',
    ),
    b(
      [3],
      'Ages 9, 18 and 36 are weak for the father’s money matters.',
      '9, 18 और 36 की उम्र पिता और धन के लिए हल्की।',
    ),
    g(
      [4],
      'Well known in their time; even what harms others turns helpful.',
      'समय में प्रसिद्धि; जो दूसरों को हानि दे वह यहाँ मददगार बने।',
    ),
    g(
      [5],
      'Ordinary luck but high respect; court matters end in your favour while you avoid cunning, alcohol and meat.',
      'साधारण भाग्य पर बड़ा मान; चालाकी, शराब और मांस से बचें तो मुक़दमे का फ़ैसला हक़ में।',
    ),
    b(
      [5],
      'Work tied to government or religion can become the root of quarrels.',
      'सरकारी या धर्म-कर्म के काम झगड़े की जड़ बन सकते हैं।',
    ),
    g(
      [6],
      'Full comfort from the wife when Rahu or Ketu is in 2.',
      'खाना 2 में राहु या केतु हो तो स्त्री का पूरा सुख।',
    ),
    b(
      [6],
      'Less harmony with the wife or her family; planets in 2 decide which side.',
      'पत्नी या ससुराल से मेल कम; किस ओर से, यह खाना 2 के ग्रह बताते हैं।',
    ),
    g(
      [7],
      'The “fish line”: with Moon, Venus or Mars steady, a poor person grows rich; a big family, and money spent on Saturn’s work returns more.',
      'मच्छ रेखा: चंद्र, शुक्र या मंगल क़ायम हो तो ग़रीब भी धनी; बड़ा परिवार, शनि के काम पर ख़र्च से धन और बढ़े।',
    ),
    b(
      [7],
      'If Moon, Venus or Mars is weak, blessings shrink and family quarrels cost money; avoid indulgence.',
      'चंद्र, शुक्र या मंगल मंदे हों तो बरकत घटे और घर के झगड़े धन खाएँ; ऐश से बचें।',
    ),
    g(
      [8],
      'Middling wealth; the house of danger turns harmless and the family grows.',
      'मध्यम धन; खाना 8 का डर हटता है और सदस्य बढ़ते हैं।',
    ),
    g(
      [9],
      'Very large family and property; rises and lifts others.',
      'बहुत बड़ा कबीला और जायदाद; ख़ुद बढ़े और दूसरों को तारे।',
    ),
    b(
      [9],
      'Love of money alone turns people away; keep faith, fairness and the father’s advice.',
      'सिर्फ़ धन का प्यार लोगों को दूर करता है; धर्म, इंसाफ़ और पिता की बात रखें।',
    ),
    g(
      [10],
      'Excellent for oneself, honoured like Shri Ganesh.',
      'अपने लिए बहुत उत्तम, श्री गणेश जैसा मान।',
    ),
    b(
      [10],
      'With Sun in 4 wealth gained by trickery does not stay; Jupiter’s goods, work and relatives rebuild it.',
      'सूर्य खाना 4 में हो तो ठगी का धन नहीं टिकता; बृहस्पति की चीज़ें, काम और रिश्तेदार धन बढ़ाते हैं।',
    ),
    g(
      [11],
      'Your friendship benefits others like a touchstone; planets in house 3 decide your own luck.',
      'आपकी मित्रता दूसरों के लिए पारस; अपनी क़िस्मत खाना 3 के ग्रहों से।',
    ),
    b(
      [11],
      'With Mercury weak, money is hard to hold; strengthen Mercury.',
      'बुध निकम्मा हो तो धन को तरसना पड़े; बुध को नेक करें।',
    ),
    g(
      [12],
      'Fortunate, free of Rahu’s and Ketu’s trouble; money grows from the wedding day. Moon worship helps.',
      'भाग्यवान, राहु-केतु का मंदा असर नहीं; धन विवाह के दिन से बढ़े। चंद्र की पूजा सहायक।',
    ),
    b(
      [12],
      'Gains may last only a while and swing with Moon, Venus and Mars; Moon worship helps.',
      'लाभ थोड़े समय का रह सकता है, चंद्र, शुक्र और मंगल के साथ घटे-बढ़े; चंद्र की पूजा सहायक।',
    ),
  ],
  'Ju-Ra': [
    g(
      [1],
      'Rich or poor, always generous, and never short of a livelihood.',
      'धनी हो या निर्धन, दानी ज़रूर; रिज़क़ की कमी नहीं।',
    ),
    g(
      [2],
      'Rahu follows Jupiter here: do many good deeds and help the poor, and respect stays even in lean times.',
      'राहु यहाँ बृहस्पति की आज्ञा में: नेकी और ग़रीबों की मदद करें, तंगी में भी मान बना रहे।',
    ),
    b(
      [2],
      'Difficult planets in house 8 may bring obstacles in matters of children.',
      'खाना 8 में मंदे ग्रह हों तो संतान के मामलों में विघ्न।',
    ),
    g(
      [3],
      'A sharp, brave eye that keeps opponents away; the full result shows after 21–42.',
      'आँख की होशियारी और वीरता शत्रु से बचाए; पूरा फल 21–42 के बाद।',
    ),
    b(
      [3],
      'Mercury and Ketu matters stay weak until 34; Ketu’s remedy helps.',
      '34 की उम्र तक बुध और केतु का फल मंदा; केतु का उपाय सहायक।',
    ),
    g(
      [4],
      'Full benefit of a good Moon, while Jupiter works quietly.',
      'उत्तम चंद्र का पूरा लाभ, बृहस्पति चुपचाप काम करे।',
    ),
    g([5], 'An officer or leader.', 'हाकिम या सरदार।'),
    b([5], 'For children’s matters, read Rahu in house 5.', 'संतान के लिए राहु खाना 5 का असर देखें।'),
    g([7], 'Great comfort in youth.', 'जवानी में ख़ूब आराम।'),
    b(
      [7],
      'Elders on both sides need care, especially their breathing.',
      'पिता और ससुर दोनों की सेहत, ख़ासकर साँस, का ध्यान रखें।',
    ),
    b(
      [8],
      'Life feels like routine and hope runs low; the remedy of Jupiter in 8 and good company help.',
      'जीवन खानापूर्ति सा और निराशा; बृहस्पति खाना 8 का उपाय और अच्छी संगत मदद करे।',
    ),
    g(
      [12],
      'Artistic and intelligent; Rahu and Jupiter do not quarrel here.',
      'कलाकार और अक़्लमंद; राहु और बृहस्पति का झगड़ा नहीं।',
    ),
    b([12], 'Little gain from crafts or mechanical work.', 'दस्तकारी या मैकेनिक के काम से ख़ास लाभ नहीं।'),
  ],
  'Ju-Ke': [
    g(
      [1],
      'A righteous, comfortable life; your arrival brings happiness to a home.',
      'धर्मी और आरामदेह जीवन; जिस घर क़दम रखें वहाँ सुख आए।',
    ),
    g(
      [2],
      'A high, kind officer without worry for tomorrow when house 8 is empty or holds friends.',
      'खाना 8 खाली हो या मित्र ग्रह हों तो ऊँचा, हमदर्द अफ़सर, कल की फ़िक्र नहीं।',
    ),
    b(
      [2],
      'With enemy planets in house 8, selfishness pulls luck down.',
      'खाना 8 में शत्रु ग्रह हों तो ख़ुदगर्ज़ी भाग्य घटाए।',
    ),
    g(
      [4],
      'Learned, devoted parents, good property; money and wisdom keep growing.',
      'विद्वान, भक्त माता-पिता, उत्तम जायदाद; धन और बुद्धि बढ़ते रहें।',
    ),
    b(
      [4],
      'Children may come late; patience and the pair’s remedy help.',
      'संतान में देरी हो सकती है; धैर्य और जोड़ी का उपाय सहायक।',
    ),
    g(
      [6],
      'Happy and good-natured when house 2 is empty or helpful.',
      'खाना 2 खाली या नेक हो तो प्रसन्न, नेक स्वभाव और भला भाग्य।',
    ),
    b(
      [6],
      'House 2 decides: a weak Jupiter makes one dependent on others.',
      'खाना 2 फ़ैसला करे: बृहस्पति मंदा हो तो दूसरों पर निर्भरता।',
    ),
    b(
      [7],
      'A devoted ascetic with little money; Jupiter in 7 leads the result.',
      'तपस्वी मगर धन कम; बृहस्पति खाना 7 का फल प्रबल।',
    ),
    b(
      [8],
      'Money is scarce and spirits low; help from company and charity work.',
      'धन की कमी और मन उदास; संगत और सेवा से सहारा।',
    ),
    g(
      [12],
      'Very rich, sleeps without care for tomorrow.',
      'बड़ा अमीर, कल की फ़िक्र के बिना चैन की नींद।',
    ),
  ],
  'Su-Mo': [
    g([1], 'Like a king who collects taxes from others.', 'राजा जैसा, जो दूसरों से टैक्स ले।'),
    g(
      [2],
      'Promotion and honour in government work, as long as women are not made rivals.',
      'स्त्रियों से मुक़ाबला न हो तो राजदरबार में तरक़्क़ी और मान।',
    ),
    b(
      [2],
      'Dislike of or quarrels with women bring loss.',
      'स्त्रियों से घृणा या झगड़ा हार और हानि लाए।',
    ),
    g(
      [3],
      'Excellent luck for oneself; remember others too.',
      'अपने लिए उत्तम भाग्य; दूसरों का भी ध्यान रखें।',
    ),
    g(
      [4],
      'Like a pearl in its shell: full comfort and the best vehicles when house 10 is empty.',
      'सीप में मोती: खाना 10 खाली हो तो संसार का पूरा आराम और ऊँची सवारी।',
    ),
    b(
      [4],
      'Take care near deep or flowing water when Saturn is in 10.',
      'शनि खाना 10 में हो तो गहरे या बहते पानी के पास सावधानी।',
    ),
    g(
      [5],
      'A lifetime of comfort; luck improves as soon as a child is expected.',
      'सारा जीवन आराम; संतान की आस के साथ ही भाग्य जागे।',
    ),
    g([6], 'Each gives its own house-6 result.', 'दोनों अपना-अपना खाना 6 का फल देते हैं।'),
    b(
      [6],
      'With house 2 empty the parents’ side weakens; Mars’s remedy lifts the Sun.',
      'खाना 2 खाली हो तो माता-पिता का पक्ष हल्का; मंगल का उपाय सूर्य को ऊँचा करे।',
    ),
    g(
      [9],
      'The mother’s side and her help are excellent; long pilgrimage gives good results.',
      'माता की ओर और उनकी सहायता अति उत्तम; तीर्थ यात्रा का उत्तम फल।',
    ),
    b(
      [11],
      'Health needs care; giving up meat strengthens both planets.',
      'सेहत का ध्यान; मांस छोड़ने से दोनों ग्रह मज़बूत।',
    ),
    g([12], 'Each gives its own result, and the Sun leads.', 'दोनों का अपना फल, सूर्य का प्रभाव प्रबल।'),
    b(
      [12],
      'Enemy planets in house 2 heat things up at work and at home.',
      'खाना 2 में शत्रु ग्रह हों तो काम और घर में तपिश।',
    ),
  ],
  'Su-Ve': [
    g(
      [1],
      'Good for your own body and for work with authority.',
      'अपने शरीर और राजदरबार के लिए भला।',
    ),
    b(
      [1],
      'The wife’s health and peace of mind need care; an affair brings legal trouble.',
      'पत्नी की सेहत और मन की शांति का ध्यान; पराया संबंध क़ानूनी परेशानी लाए।',
    ),
    g(
      [7],
      'For oneself it works like Sun in 9; pilgrimage gives good results.',
      'अपने लिए सूर्य खाना 9 जैसा फल; तीर्थ यात्रा उत्तम।',
    ),
    b(
      [7],
      'Quarrels with the wife affect her health; avoid a red floor in the ancestral house.',
      'पत्नी से झगड़ा उसकी सेहत पर असर डाले; जद्दी मकान में लाल फ़र्श न रखें।',
    ),
    g(
      [9],
      'At times a sea of wealth; pilgrimage gives long good results.',
      'कभी अमीरी का समुद्र; तीर्थ यात्रा का लंबा उत्तम फल।',
    ),
    b(
      [9],
      'The wife’s side of luck is thin, with wealth glinting only now and then.',
      'स्त्री भाग्य हल्का; धन कभी-कभी रेत के कण सा चमके।',
    ),
    g(
      [10],
      'Planets in house 4 help; if it is empty the Moon helps by itself.',
      'खाना 4 के ग्रह मदद करें; वह खाली हो तो चंद्र ख़ुद मदद करता है।',
    ),
    b(
      [10],
      'Setbacks in government work; keep conduct firm. Moon’s remedy or giving a cow (not cash) helps.',
      'राजदरबार में नाकामी; चाल-चलन पक्का रखें। चंद्र का उपाय या गाय का दान (नक़द नहीं) सहायक।',
    ),
  ],
  'Su-Ma': [
    g(
      [1, 2],
      'Early life glows like the rising sun; clear-hearted and strong.',
      'पहली उम्र चढ़ते सूरज की लाली जैसी; साफ़ दिल और बलवान।',
    ),
    b(
      [1, 2],
      'A troubled Mars makes one rush into fights; keep away from violence and weapons.',
      'मंगल बद हो तो लड़ाई में कूदना; हिंसा और हथियार से दूर रहें।',
    ),
    g([9], 'High position, especially with Saturn in 11.', 'ऊँची पदवी, ख़ासकर शनि खाना 11 में हो।'),
    g(
      [10],
      'Fortunate with growing wealth, especially with Moon in 6.',
      'भाग्यवान और बढ़ती दौलत, ख़ासकर चंद्र खाना 6 में हो।',
    ),
    b(
      [9, 10],
      'Disputes with dear ones over money when Mars is troubled.',
      'मंगल बद हो तो अपनों से धन के लिए झगड़ा।',
    ),
  ],
  'Su-Me': [
    g(
      [1],
      'A minister-like adviser, good at mathematics and yoga; matters with authority settle in your favour.',
      'मंत्री समान सलाहकार, गणित और योग में माहिर; राजदरबार के फ़ैसले हक़ में।',
    ),
    b(
      [1],
      'Disputes with seniors; the outcome is uncertain when Saturn crosses in that year.',
      'बड़ों से झगड़ा; उस साल शनि का टकराव हो तो फ़ैसले की तसल्ली नहीं।',
    ),
    g([2], 'Strong body and mind.', 'शरीर और दिमाग़ दोनों उत्तम।'),
    b([2], 'Money stays light.', 'धन का प्रभाव हल्का।'),
    g(
      [3],
      'Faithful in love, very good results; Rahu does no harm.',
      'पक्का प्यार करने वाला, अति उत्तम प्रभाव; राहु का बुरा असर नहीं।',
    ),
    b([3], 'Improper affairs bring a bad name and long losses.', 'गंदे इश्क़ से बदनामी और लंबा नुक़सान।'),
    g(
      [4],
      'Trade in cloth, silk and general goods; money fills even empty channels.',
      'रेशम, बजाजी और बिसाती का व्यापार; धन से ख़ाली नाली भी भर जाए।',
    ),
    g(
      [5],
      'Sun and Mercury work as one; with Saturn in 9 elders and children stay well.',
      'सूर्य-बुध एक होकर चलें; शनि खाना 9 में हो तो बड़ों और संतान पर बुरा असर नहीं।',
    ),
    g(
      [6],
      'Rises by the pen; happiness from children when house 2 is empty.',
      'अपनी क़लम से ऊँचाई; खाना 2 खाली हो तो संतान का सुख।',
    ),
    b(
      [6],
      'When a planet in house 2 weakens the Sun, both lose strength slowly.',
      'खाना 2 की दृष्टि से सूर्य मंदा हो तो दोनों का नेक असर घटता जाए।',
    ),
    g(
      [7],
      'Income flows like a water wheel and helps many; crosses trouble easily, childhood and old age are good.',
      'रहट की तरह आय, जो बहुतों का भला करे; मुसीबत आसानी से पार, बचपन और बुढ़ापा उत्तम।',
    ),
    b(
      [7],
      'With Venus weak, the wife and in-laws have less comfort; until 34 people may be slow to trust.',
      'शुक्र मंदा हो तो पत्नी और ससुराल का सुख कम; 34 तक लोगों में बेएतबारी।',
    ),
    g([8], 'Good throughout when house 2 is empty.', 'खाना 2 खाली हो तो हरदम उत्तम।'),
    b(
      [8],
      'Sisters and aunts need care, and planets in house 2 suffer; keep away from fights.',
      'बहन, बुआ, मौसी का ध्यान रखें, खाना 2 के ग्रह बिगड़ें; लड़ाई-झगड़े से दूर रहें।',
    ),
    g(
      [9],
      'Good for government work and learning from 24, better still from 34; a daughter proves lucky.',
      '24 की उम्र से राजदरबार और विद्या में नेक असर, 34 से और बढ़े; बेटी शुभ।',
    ),
    b(
      [9],
      'Ages 17–27 bring one worry after another; strengthen the Sun or Mars.',
      '17–27 में एक के बाद एक परेशानी; सूर्य या मंगल को नेक करें।',
    ),
    g(
      [10],
      'Very rich; planets in 1 and 2 add their friendship or enmity.',
      'अधिक धनी; खाना 1–2 के ग्रहों की दोस्ती-दुश्मनी साथ जुड़े।',
    ),
    b([10], 'One may spoil one’s own work and name.', 'अपने काम और नाम को ख़ुद बिगाड़ने का डर।'),
    g(
      [11],
      'Luck keeps growing when good people and worship live in the ancestral house.',
      'जद्दी मकान में पूजा और भले लोग हों तो भाग्य हरदम बढ़े।',
    ),
    b(
      [11],
      'People doing wrong in your house harm your luck.',
      'घर में मंदे काम करने वाले रहें तो आप पर बुरा असर।',
    ),
    g(
      [12],
      'Mercury does not harm the Sun while gold is kept on the body.',
      'शरीर पर सोना रहे तो बुध सूर्य को हानि नहीं देता।',
    ),
    b(
      [12],
      'Needless spending through trade or relatives; look after the nerves. The remedy of Mercury in 11 helps.',
      'कारोबार या रिश्तेदारों से नाहक़ ख़र्च; नसों की सेहत का ध्यान। बुध खाना 11 का उपाय सहायक।',
    ),
  ],
  'Su-Sa': [
    g([1], 'Spiritual wisdom.', 'ब्रह्मज्ञान।'),
    b(
      [1],
      'What the Sun earns, Saturn spends, and the wife’s side suffers; honest dealing at work is the protection.',
      'सूर्य कमाए, शनि उड़ाए, स्त्री भाग्य हल्का; काम में ईमानदारी ही बचाव है।',
    ),
    g([5], 'A firm nature.', 'मज़बूत स्वभाव।'),
    b(
      [5],
      'A troubled Saturn brings nine anxious years after the pair comes to house 5 in the yearly chart.',
      'शनि मंदा हो तो वर्षफल में खाना 5 में आने से 9 साल चिंता के।',
    ),
    g(
      [6],
      'With Mercury and Moon steady, full comfort from the wife.',
      'बुध और चंद्र क़ायम हों तो स्त्री का पूरा सुख।',
    ),
    b(
      [6],
      'Ketu’s side (children) feels Saturn’s weight; green plants, flower pots and music at home help.',
      'केतु (संतान) पर शनि का मंदा असर; घर में हरे पौधे, फूलों के गमले और संगीत शुभ।',
    ),
    b(
      [7],
      'Keep clear of disputes with authority, more so with Mercury in 5.',
      'राजदरबार से झगड़े में न पड़ें, ख़ासकर बुध खाना 5 में हो।',
    ),
    b(
      [8],
      'Be careful with Saturn’s trades (mustard, oil-cake, buildings) around age 36–37.',
      '36–37 की उम्र में शनि के काम (सरसों, खल, मकान) में सावधानी।',
    ),
    g([9], 'Wealthy; sharing it keeps it blessed.', 'धनी; बाँटने से बरकत रहे।'),
    b(
      [9],
      'With Mercury in 3 or a troubled Mars, the planets of 3 and 9 both weaken.',
      'बुध खाना 3 में या मंगल बद हो तो खाना 3 और 9 दोनों के ग्रह मंदे।',
    ),
    b(
      [10],
      'False blame may come through others, more so with Mercury in 10 or 8; keep clean records.',
      'दूसरों की तोहमत लग सकती है, ख़ासकर बुध खाना 10 या 8 में हो; लिखा-पढ़ी साफ़ रखें।',
    ),
    b([11], 'As in house 9, only the weak side shows.', 'खाना 9 जैसा, पर सिर्फ़ मंदा हिस्सा।'),
    g(
      [12],
      'Sun and Saturn stop quarrelling: good results in time, Venus is safe and the couple is happy.',
      'सूर्य-शनि का झगड़ा नहीं: समय पर उत्तम फल, शुक्र भी ठीक, पति-पत्नी सुखी।',
    ),
  ],
  'Su-Ra': [
    b([3], 'Mercury and Ketu give weak results until 34.', '34 की उम्र तक बुध और केतु का फल मंदा।'),
    g([5], 'Holds full authority; never just a clerk.', 'पूरी शक्ति वाला पद; मामूली मुंशी या क्लर्क नहीं।'),
    b(
      [5],
      'Children’s matters settle after 21; work with authority stays safe.',
      'संतान के मामले 21 के बाद सुधरें; राजदरबार में ख़राबी नहीं।',
    ),
    b(
      [6],
      'The effect also reaches houses 7 and 12 — partner and expenses.',
      'असर खाना 7 और 12 — जीवनसाथी और ख़र्च — तक पहुँचता है।',
    ),
    b(
      [9, 12],
      'An eclipse-like spell for the Sun: things look tangled, then the light returns in full.',
      'सूर्य ग्रहण जैसा समय: बातें उलझी लगें, फिर रोशनी पूरी लौट आए।',
    ),
    b(
      [10, 11],
      'Support from Jupiter, Sun or Mars is needed; keep healthy habits and use the pair’s remedies.',
      'नर ग्रहों का सहारा ज़रूरी; सेहत की अच्छी आदतें और जोड़ी के उपाय रखें।',
    ),
  ],
  'Su-Ke': [
    b(
      [2],
      'A stormy spell for the mother’s brothers and children’s matters; look after urinary health.',
      'मामा और संतान के मामलों में तूफ़ान; पेशाब की सेहत का ध्यान रखें।',
    ),
  ],
  'Mo-Ve': [
    b(
      [1],
      'The wife’s health and peace of mind need care.',
      'पत्नी की सेहत और मन की शांति का ध्यान रखें।',
    ),
    g(
      [2],
      'Gains from medicine work, even without being a doctor; success in love.',
      'दवाइयों के काम से फ़ायदा, चाहे ख़ुद हकीम न हों; प्रेम में सफलता।',
    ),
    b(
      [2],
      'Luck feels muddy and Jupiter gives little help; keep worldly attachments in limits.',
      'भाग्य दूध में मिट्टी जैसा, बृहस्पति का साथ कम; संसारी मोह सीमा में रखें।',
    ),
    g(
      [4],
      'Clean family, good company; mother’s support with Saturn in 10, father’s with the Sun’s help.',
      'शरीफ़ ख़ानदान, भला स्वभाव; शनि खाना 10 में हो तो माता का, सूर्य की मदद से पिता का नेक असर।',
    ),
    b([4], 'Stay away from every intoxicant.', 'हर तरह के नशे से दूर रहें।'),
    g(
      [7],
      'Money grows when used well and alcohol and bad habits are avoided.',
      'धन का नेक उपयोग हो, शराब और बुरे कामों से दूर रहें तो दौलत बढ़े।',
    ),
    b(
      [7],
      'The mother’s eyesight needs care and money may stop growing after marriage.',
      'माता की नज़र का ध्यान; विवाह के बाद धन का बढ़ना रुक सकता है।',
    ),
    g(
      [8],
      'Serving elderly mothers and cows brings health and money.',
      'बूढ़ी माताओं और गाय की सेवा से सेहत और धन।',
    ),
    b(
      [8],
      'One’s own mistakes cost money and home comfort; the Raksha Bandhan thread and service to elders help.',
      'अपनी ही ग़लतियों से धन और गृहस्थी का सुख घटे; रक्षाबंधन और बुज़ुर्गों की सेवा शुभ।',
    ),
  ],
  'Mo-Ma': [
    g(
      [3],
      'Wise and very rich, independent of others.',
      'बुद्धिमान और बड़ा धनवान, किसी की परवाह नहीं।',
    ),
    g(
      [4],
      'Excellent wealth and free spending, while Mercury and Saturn stay out of 4 and 10.',
      'बहुत उत्तम दौलत और ख़र्च का मालिक, जब तक बुध-शनि खाना 4–10 में न हों।',
    ),
    g([7], 'Rich in money and family.', 'धन और परिवार दोनों से भरपूर।'),
    b(
      [7],
      'Greed keeps the elders’ wealth out of reach when Saturn is in 1; take care on journeys.',
      'शनि खाना 1 में हो तो लालच से बड़ों की माया काम न आए; सफ़र में सावधानी।',
    ),
    g([9], 'Good, wealthy children.', 'संतान उत्तम और धनवान।'),
    b([9, 10], 'Drive and work carefully; avoid risks.', 'गाड़ी चलाने और काम में सावधानी; जोखिम से बचें।'),
    g(
      [10],
      'Saturn decides about money; without enemies in house 4 the treasury fills.',
      'धन का फ़ैसला शनि करे; खाना 4 में शत्रु न हों तो ख़ज़ाना भरे।',
    ),
    g(
      [11],
      'Money follows Saturn: good Saturn, good wealth.',
      'धन का फ़ैसला शनि पर: शनि उम्दा तो धन भी उत्तम।',
    ),
    b([11], 'Doubt and greed spoil results, also in love.', 'वहम और लालच काम और प्रेम दोनों बिगाड़ें।'),
    g(
      [12],
      'Life like honey in milk: restful nights and peace of heart.',
      'दूध में शहद जैसा जीवन: रात का आराम और दिल की शांति।',
    ),
  ],
  'Mo-Me': [
    g(
      [2],
      'The father’s life and savings are safe; Mercury helps.',
      'पिता का साया और बचाया हुआ धन सुरक्षित; बुध मदद करे।',
    ),
    b(
      [3],
      'Venus, Saturn and Rahu matters weaken unless Mercury’s friends sit in 6.',
      'खाना 6 में बुध के मित्र न हों तो शुक्र, शनि और राहु के मामले मंदे।',
    ),
    g(
      [4],
      'A priceless diamond: a deep river of money and peace.',
      'अमोलक हीरा: धन का गहरा दरिया और शांति।',
    ),
    b(
      [4],
      'The mind can feel heavy over love or false fears; talk to family or a counsellor, and strengthen Mercury.',
      'प्रेम या झूठे वहम से मन भारी हो सकता है; परिवार या सलाहकार से बात करें और बुध को मज़बूत करें।',
    ),
    g(
      [6],
      'Long comfort from parents; cloth trade makes one like a king.',
      'माता-पिता का लंबा सुख; बजाजी के काम से राजा समान।',
    ),
    b(
      [6],
      'Troubles come in spite of wealth; avoid anger and one-sided decisions.',
      'धन होते हुए भी मुसीबतें; ग़ुस्से और एकतरफ़ा फ़ैसलों से बचें।',
    ),
    b(
      [7],
      'Both give a weak result: take care of the mother’s eyes and health, and be careful with handwork trades.',
      'दोनों का फल हल्का: माता की आँखों और सेहत का ध्यान, हाथ के कारोबार में सावधानी।',
    ),
    b([8], 'Same as the troubled result in house 4.', 'खाना 4 के मंदे फल जैसा।'),
    g(
      [10],
      'Sea and travel both bring pearls; trade or uniformed work and a growing family.',
      'समुद्र और सफ़र दोनों मोती दें; व्यापार या फ़ौजी काम और परिवार की बरकत।',
    ),
    b(
      [10],
      'Less ease in matters of women and children; stay careful when house 8 is troubled.',
      'स्त्री और बच्चों के मामलों में कम सुख; खाना 8 मंदा हो तो सावधानी।',
    ),
    g(
      [11],
      'Pearls form now and then, not daily; good results start from a daughter’s wedding.',
      'मोती बनाने वाली बारिश रोज़ नहीं होती; बेटी के विवाह से शुभ फल।',
    ),
    b(
      [12],
      'Saturn’s side turns harmful, however well placed; plan before acting.',
      'शनि कितना भी अच्छा हो, उसका फल मंदा; सोच-समझकर क़दम उठाएँ।',
    ),
  ],
  'Mo-Sa': [
    g([1], 'Like Sun with Saturn in house 10, on its good side.', 'सूर्य-शनि खाना 10 के नेक असर जैसा।'),
    g(
      [2],
      'Success in work for public good; a well or a black horse is lucky.',
      'लोगों की भलाई के काम में सफलता; कुआँ लगवाना या काला घोड़ा शुभ।',
    ),
    g(
      [3],
      'A great deal of property, though ready cash may be small.',
      'जायदाद बेशुमार, चाहे नक़द कम हो।',
    ),
    g(
      [4],
      'Parents’ shade is a blessing when the Sun helps, and Saturn protects.',
      'सूर्य की मदद हो तो माता-पिता का साया शुभ, और शनि रक्षा करे।',
    ),
    b([4], 'Look after the eyes when Mercury joins here.', 'बुध भी यहाँ हो तो आँखों का ध्यान रखें।'),
    b(
      [5],
      'Children’s and money matters need care; keep dry dates, not Moon’s things, in the safe.',
      'संतान और धन का ध्यान; तिजोरी में चंद्र की नहीं, छुआरे जैसी चीज़ें रखें।',
    ),
    g(
      [6],
      'A self-built house and your own earnings are lucky.',
      'अपना बनाया मकान और अपनी कमाई शुभ।',
    ),
    b(
      [6],
      'Things, work and relatives of both planets give weak results.',
      'दोनों ग्रहों की चीज़ें, काम और रिश्तेदार मंदा फल दें।',
    ),
    b(
      [7],
      'Eyes and chest need care; avoid black pepper in milk at night and quarrels at home.',
      'आँखों और छाती का ध्यान; रात को दूध में काली मिर्च और घर के झगड़ों से बचें।',
    ),
    b(
      [8],
      'Be careful with tools and animals at 9, 18 and 36; care for the eyes in later years.',
      '9, 18 और 36 की उम्र में औज़ार और जानवरों से सावधानी; बुढ़ापे में आँखों का ध्यान।',
    ),
    g([9], 'Excellent and very helpful wealth.', 'धन-दौलत उत्तम और बहुत सहायक।'),
    b(
      [9],
      'Comforts come with a little Moon trouble mixed in; care for the skin and for the mother.',
      'सुख में चंद्र की थोड़ी कमी मिली रहे; त्वचा और माता का ध्यान रखें।',
    ),
    b(
      [10],
      'Overspending dries even a full well; repay debts early.',
      'फ़िज़ूल ख़र्च भरा कुआँ भी सुखा दे; क़र्ज़ समय पर चुकाएँ।',
    ),
    g([12], 'Unattached to money and carefree.', 'धन से बेपरवाह, बेग़रज़ इंसान।'),
    b([12], 'Married comfort is light.', 'स्त्री का सुख हल्का।'),
  ],
  'Mo-Ra': [
    g(
      [2],
      'A righteous chart: the difficult planets lose their harm.',
      'धर्मी टेवा: पापी ग्रहों का मंदा फल नहीं।',
    ),
    b([3], 'Mercury and Ketu give weak results until 34.', '34 की उम्र तक बुध और केतु का फल मंदा।'),
    g([7], 'Marriage and government work stay good.', 'स्त्री और राजदरबार मंदा नहीं।'),
    b([7], 'The in-laws’ home goes through a lean time.', 'ससुराल घर में मंदा समय।'),
    g(
      [9],
      'Happiness in the ancestral home; a dry well fills again.',
      'जद्दी घर में ख़ुशी; सूखे कुएँ में पानी फिर आए।',
    ),
    b([9], 'The Moon gives only a half-light result.', 'चंद्र का फल ग्रहण में आए चाँद जैसा हल्का।'),
    g(
      [11],
      'With Mercury in 3 and Jupiter in 2, children bring blessings.',
      'बुध खाना 3 और बृहस्पति खाना 2 में हों तो संतान की बरकत।',
    ),
    b(
      [12],
      'Moon and Venus matters both weaken; look after the mother and the wife.',
      'चंद्र और शुक्र दोनों के मामले मंदे; माता और पत्नी का ध्यान रखें।',
    ),
  ],
  'Mo-Ke': [
    b(
      [1],
      'Both planets weaken each other; use the pair’s remedy.',
      'दोनों एक-दूसरे को कमज़ोर करें; जोड़ी का उपाय करें।',
    ),
    b(
      [2],
      'Chest and joint health need care; a silver ring tied at the newborn’s foot helps.',
      'छाती और जोड़ों की सेहत का ध्यान; नए बच्चे के पाँव में चाँदी का छल्ला सहायक।',
    ),
    b(
      [6],
      'A lunar-eclipse spell: Moon’s good results hide like behind a wall for a while.',
      'चंद्र ग्रहण का समय: चंद्र का शुभ असर कुछ समय दीवार की छाया में।',
    ),
    b(
      [12],
      'Much money passes through but little stays; keep accounts and save first.',
      'कमाई की आवाज़ बहुत पर गिनने पर कम; हिसाब रखें और पहले बचत करें।',
    ),
  ],
  'Ve-Ma': [
    g(
      [2],
      "Money and property come through the wife's family, and the in-laws stay prosperous.",
      'ससुराल से जायदाद और धन; ससुराल अमीर और लाभ लगातार।',
    ),
    b(
      [2],
      'A troubled Mars burns these gains; keep peace with the in-laws.',
      'मंगल बद मिले तो लाभ जल जाए; ससुराल से मेल रखें।',
    ),
    g([3], 'This wealth lifts brothers and sisters.', 'ऐसा धन भाई-बहनों को तारे।'),
    b([3], 'Keep conduct in relationships clean.', 'संबंधों में चाल-चलन साफ़ रखें।'),
    b(
      [4],
      'Family quarrels drain money; keep peace between the wife and the brothers, and be careful near water.',
      'घर के झगड़े धन खाएँ; पत्नी और भाइयों में मेल रखें, पानी के पास सावधानी।',
    ),
    g(
      [7],
      'Grain and wealth never run short; a large family and flourishing descendants.',
      'अनाज-दौलत कभी न घटे; भारी कबीला और फलती संतान।',
    ),
    g(
      [8],
      'Courage to face attacks; a comfortable, prosperous life.',
      'हमला रोकने की हिम्मत; आसूदा और समृद्ध जीवन।',
    ),
    b(
      [8],
      'A habit of criticising others harms those around you.',
      'दूसरों की निंदा की आदत साथ वालों को हानि दे।',
    ),
    b(
      [9],
      "The wife's health needs care; help through her elder brother, and red bangles with silver, are helpful.",
      'पत्नी की सेहत का ध्यान; उसके बड़े भाई के हाथों मदद और चाँदी के साथ लाल चूड़ी शुभ।',
    ),
    g(
      [10],
      "The wife's brothers are rich; planets in house 2 have a special say.",
      'साले-बहनोई अमीर; खाना 2 के ग्रहों का विशेष संबंध।',
    ),
    b(
      [10],
      'Small matters grow into long quarrels; let them go.',
      'मामूली बात पर लंबा झगड़ा; बात जाने दें।',
    ),
  ],
  'Ve-Me': [
    g(
      [1],
      'A good artificial Sun: half the benefit of government work.',
      'शुभ बनावटी सूर्य: आधा राजदरबार का लाभ।',
    ),
    g(
      [2],
      'With good conduct both planets do well: a top trader or commission agent.',
      'चाल-चलन उत्तम हो तो दोनों का उत्तम फल; बढ़िया व्यापारी और आढ़ती।',
    ),
    b([2], 'Indulgence is the weak spot.', 'ऐशपरस्ती कमज़ोरी है।'),
    g(
      [3],
      "A good head protects from a weak Moon's harm.",
      'सिर रेखा का उत्तम फल चंद्र के बुरे असर से बचाए।',
    ),
    b(
      [3],
      "Partners from the wife's family bring little gain; think well before a second marriage tie in the same family.",
      'ससुराल के साझीदारों से लाभ कम; उसी ख़ानदान में दोबारा रिश्ता सोच-समझकर।',
    ),
    g(
      [4],
      "Trade itself is the raj yoga, best in goods of planets other than Mercury and Venus; the mother's brother helps.",
      'व्यापार ही राजयोग, बुध-शुक्र के अलावा दूसरे ग्रहों का काम उत्तम; मामू सहायक।',
    ),
    b(
      [4],
      "Utensils, music goods, farming and cattle pay poorly and the in-laws' side is weak; a steady Moon removes it.",
      'बर्तन, राग-रंग, खेती और पशु के काम मंदे, ससुराल हल्का; चंद्र क़ायम हो तो असर नहीं।',
    ),
    g([5], 'No bad effect on children.', 'संतान पर कोई बुरा असर नहीं।'),
    b(
      [5],
      'Youthful affairs hurt companions; avoid a round deep fire pit under the house floor.',
      'जवानी का इश्क़ साथियों को हानि दे; घर की ज़मीन के नीचे आग का गोल गड्ढा न रखें।',
    ),
    g(
      [6],
      'A raj yoga for oneself: sand turns to cement. Daughters bring luck; printing, writing and honest money pay.',
      'अपने लिए राजयोग: रेत से सिमेंट। बेटियाँ शुभ; छापाख़ाना, लिखाई और ईमानदारी का धन फले।',
    ),
    b(
      [6],
      'If the Sun joins in, differences with women and family worries appear.',
      'सूर्य का संबंध हो तो स्त्रियों से मतभेद और घर की चिंता।',
    ),
    g(
      [7],
      'A blooming garden of home comfort; trade and commission work bring steady profit.',
      'गुलज़ार घरबार और गृहस्थी सुख; व्यापार और आढ़त से लाभ ही लाभ।',
    ),
    b(
      [7],
      'When Rahu or Ketu weakens the Moon, marriage matters face hurdles; keeping a bronze bowl helps.',
      'राहु-केतु से चंद्र मंदा हो तो विवाह के मामलों में विघ्न; काँसे का कटोरा सहायक।',
    ),
    b(
      [8],
      'The couple pulls in different directions until 34; patience at home, and care for sisters and aunts.',
      '34 तक पति-पत्नी की राह अलग; घर में धैर्य और बहन-बुआ का ध्यान।',
    ),
    g(
      [9],
      'With Moon, Ketu or Jupiter in 1, 3, 6, 7, 9 or 11 both planets stay good.',
      'खाना 1, 3, 6, 7, 9, 11 में चंद्र, केतु या गुरु हो तो दोनों का फल भला।',
    ),
    b(
      [9],
      "A weak Mercury upsets the elders' hopes around 17; be patient then.",
      'बुध निकम्मा हो तो 17 के आसपास बड़ों की उम्मीदें टूटें; उस समय धैर्य रखें।',
    ),
    g(
      [10],
      'Good health and intelligence while house 2 is not troubled.',
      'खाना 2 मंदा न हो तो उत्तम सेहत और बुद्धि।',
    ),
    b([10], 'A troubled house 8 spoils both planets.', 'खाना 8 मंदा हो तो दोनों के फल में ज़हर।'),
    b(
      [11],
      "Distance from dear ones or the first boss; serving daughters and cows helps, or the Moon's remedy.",
      'अपनों या पहले हाकिम से दूरी; बेटी और गाय की सेवा या चंद्र का उपाय सहायक।',
    ),
    g([12], 'Excellent health.', 'स्वास्थ्य उत्तम।'),
    b(
      [12],
      'Unless Saturn or Jupiter is in 2, 3 or 12, both run weak; sweet offers may hide sand, so check before trusting.',
      'शनि या गुरु खाना 2, 3, 12 में न हो तो दोनों निकम्मे; मीठी बात में रेत हो सकती है, परखकर भरोसा करें।',
    ),
  ],
  'Ve-Sa': [
    g(
      [1],
      'The same high money result as Saturn in house 1 (fish line).',
      'शनि खाना 1 वाली मच्छ रेखा का ऊँचा फल।',
    ),
    b(
      [1],
      'Laziness and indulgence keep money low; look after health when Sun and a node sit in 7.',
      'आलस्य और ऐश से तंगी; खाना 7 में सूर्य के साथ राहु या केतु हो तो सेहत का ध्यान।',
    ),
    g([3], 'A life of ease for both partners.', 'पति-पत्नी दोनों आराम पाने वाले।'),
    b(
      [3],
      'Others enjoy most of your earnings; keep savings in your own name.',
      'कमाई का लाभ दूसरों को; बचत अपने नाम रखें।',
    ),
    g(
      [4],
      "Each gives its own result; paying house 10's dues helps income, e.g. with Sun in 10 float a copper coin in running water.",
      'दोनों अपना-अपना फल; खाना 10 का टैक्स दें, जैसे सूर्य 10 में हो तो चलते पानी में ताँबे का पैसा।',
    ),
    b(
      [4],
      'Money leaks unnoticed from a single-cloth purse; use one of two cloths in different colours.',
      'एक कपड़े की थैली से धन गुम; दो रंग के दो कपड़ों की थैली रखें।',
    ),
    b(
      [7],
      'Close relatives who join the work use up its gains; keep clear accounts.',
      'निकट संबंधी काम में मिलकर सब खा जाएँ; हिसाब साफ़ रखें।',
    ),
    g(
      [9],
      'Venus turns excellent: property and a happy married life, more so with Jupiter in 5, 6 or 10.',
      'शुक्र उत्तम: जायदाद और स्त्री सुख, ख़ासकर गुरु खाना 5, 6 या 10 में हो।',
    ),
    g(
      [10],
      'Protected from mishaps; houses get built, family grows and old age is restful.',
      'दुर्घटनाओं से बचाव; मकान बनें, परिवार बढ़े और बुढ़ापा आराम से।',
    ),
    g(
      [12],
      "A large household; farming and Venus's trades pay fully when Mercury is in 6.",
      'घर के सदस्य अधिक; बुध खाना 6 में हो तो खेती और शुक्र के काम से पूरा लाभ।',
    ),
  ],
  'Ve-Ra': [
    b(
      [1],
      "The wife's peace of mind and your own health (head, fevers) need care.",
      'पत्नी के मन और अपनी सेहत (सिर, बुखार) का ध्यान।',
    ),
    b([3], 'Mercury and Ketu give weak results until 34.', '34 की उम्र तक बुध और केतु का फल मंदा।'),
    b(
      [7],
      "Selfishness in love hurts the home and the mother's side; stay loyal.",
      'प्रेम में स्वार्थ घर और ननिहाल को हानि दे; वफ़ादार रहें।',
    ),
    g(
      [12],
      'Livelihood comes through the wife; burying a blue flower in the evening brightens luck.',
      'रिज़क़ स्त्री के भाग्य से; शाम को नीला फूल दबाने से लेख चमके।',
    ),
    b(
      [12],
      "The wife's health and savings need care; she may bury blue flowers in soil at evening.",
      'पत्नी की सेहत और बचत का ध्यान; शाम को उसके हाथों नीले फूल मिट्टी में दबवाएँ।',
    ),
  ],
  'Ve-Ke': [
    b(
      [1],
      "Delays in matters of children; avoid affairs. Jupiter's remedy helps.",
      'संतान के मामलों में देरी; पराए इश्क़ से बचें। गुरु का उपाय उत्तम।',
    ),
    b(
      [6],
      "Good things come but are hard to enjoy; Jupiter's remedy helps.",
      'अच्छी चीज़ मिले पर हज़म न हो; गुरु का उपाय सहायक।',
    ),
    g(
      [9],
      'Very good together, though Venus alone is weak here.',
      'शुक्र अकेला यहाँ मंदा, पर दोनों मिलकर अति उत्तम।',
    ),
    g(
      [12],
      'A brave wife, healthy and prosperous children, and growing wealth.',
      'बहादुर पत्नी, सेहतमंद और सुखी संतान, बढ़ता धन।',
    ),
  ],
  'Ma-Me': [
    g(
      [1],
      "A strong body; lifts the wife's family and shares wealth with them.",
      'मज़बूत शरीर; ससुराल को तारे और धन दे।',
    ),
    b(
      [1],
      'A weak spell for the brothers; bury a pitcher filled with sugar, honey and fennel in a deserted place.',
      'भाई पर मंदा असर; खांड, शहद, सौंफ से भरी सुराही वीराने में दबाएँ।',
    ),
    g(
      [2],
      'Rich yourself with rich, giving in-laws when house 8 is empty.',
      'खाना 8 खाली हो तो ख़ुद धनी, ससुराल भी धनी और मददगार।',
    ),
    g(
      [3],
      "With the elder brother's support, good living, parents' comfort and natural help.",
      'बड़े भाई का साथ हो तो अच्छा गुज़ारा, माता-पिता का सुख और क़ुदरती मदद।',
    ),
    b(
      [3],
      'Losses such as theft; guard money and keep away from wrong company.',
      'चोरी जैसे नुक़सान; धन सँभालें और बुरी संगत से बचें।',
    ),
    g([4], 'No bad effect on yourself.', 'अपने ऊपर कभी बुरा असर नहीं।'),
    b(
      [4],
      'Others may be hurt without your meaning it; act with care.',
      'बिना इरादे भी दूसरों को हानि; सोचकर काम करें।',
    ),
    g([6], 'Both give their own good results.', 'दोनों अपना-अपना उत्तम फल दें।'),
    b(
      [7],
      'Harsh words start needless quarrels at home; soft speech protects marriage.',
      'कड़वी ज़ुबान से घर में फ़िज़ूल झगड़े; मीठी बोली गृहस्थी बचाए।',
    ),
    g(
      [8],
      'For yourself the two together turn very good, though each alone is weak here.',
      'अकेले मंदे, पर मिलकर अपने लिए अति उत्तम।',
    ),
    b(
      [8],
      "Setbacks in work and the mother's family; patience and simple living help.",
      'कारोबार और ननिहाल में धक्के; धैर्य और सादगी मदद करे।',
    ),
    b(
      [11],
      "Alcohol brings losses; use Ganga water in the morning, or the Moon's or Jupiter's remedy.",
      'शराब से हार-हानि; सुबह गंगा जल का प्रयोग या चंद्र-गुरु का उपाय।',
    ),
  ],
  'Ma-Sa': [
    g(
      [1],
      'Good results begin with government work; the in-laws prosper and travel work protects.',
      'राजदरबार का काम शुरू होते ही नेक फल; ससुराल धनी हो और सफ़र के काम बचाव दें।',
    ),
    b(
      [1],
      "With a weak Mercury money slips away through relatives until 36–39; the Moon's remedy and the mother's advice help.",
      'बुध मंदा हो तो 36–39 तक संबंधी धन उड़ाएँ; चंद्र का उपाय और माता की सलाह सहायक।',
    ),
    g(
      [2],
      'Wealth and property rise from the wedding day through the in-laws.',
      'विवाह के दिन से ससुराल द्वारा धन और जायदाद।',
    ),
    b(
      [2],
      'With Moon and Rahu in 12, elders should avoid temple visits after dark; daytime is fine.',
      'चंद्र-राहु खाना 12 में हों तो बड़े रात को धर्म स्थान न जाएँ; दिन में कोई वहम नहीं।',
    ),
    g(
      [3],
      "Plenty of property and a brave heart; a daughter's wedding starts the best time.",
      'जायदाद अधिक, दिलावर; बेटी की शादी से उत्तम फल शुरू।',
    ),
    b(
      [3],
      'Opposition from brothers and loss of money; settle matters calmly.',
      'भाई-बंधु का विरोध और धन हानि; शांति से मामला निपटाएँ।',
    ),
    g(
      [4],
      'Good results begin with farm land or a foal in the house.',
      'खेती की ज़मीन आने या घोड़ी के बच्चा देने से नेक फल।',
    ),
    b(
      [4],
      'Each gives its own weak result; take care against accidents.',
      'दोनों का अलग-अलग मंदा फल; दुर्घटना से सावधानी।',
    ),
    g([5], 'Luck wakes with the birth of a child.', 'संतान के जन्म से भाग्य जागे।'),
    b(
      [5],
      "With Ketu in 1, children's matters improve after 42.",
      'केतु खाना 1 में हो तो संतान का उत्तम फल 42 के बाद।',
    ),
    g(
      [6],
      'Ketu wakes the luck: puppies born near the house are a good sign.',
      'केतु के ज़रिए भाग्य जागे: घर के पास कुतिया के बच्चे शुभ निशानी।',
    ),
    b(
      [6],
      'Selfishness and stomach trouble, more so with Ketu in 2; giving sweets at a religious place helps.',
      'ख़ुदगर्ज़ी और पेट की तकलीफ़, ख़ासकर केतु खाना 2 में; धर्म स्थान में मीठा देना सहायक।',
    ),
    g(
      [7],
      'Luck wakes through marriage: wealthy, with children, and a support for relatives.',
      'विवाह से भाग्य जागे: धनी, संतान वाला, कबीले को तारे।',
    ),
    b(
      [7],
      'Eyesight may weaken in later years; get regular check-ups.',
      'बुढ़ापे में नज़र कमज़ोर हो सकती है; जाँच कराते रहें।',
    ),
    b(
      [8],
      "A heavy placement; avoid a three-cornered house and follow Mars's and Saturn's remedies.",
      'भारी स्थान; तीन कोने वाले मकान से बचें और मंगल-शनि के उपाय करें।',
    ),
    g(
      [9],
      'A family ceremony for the elders wakes luck; royal wealth for long, while Mercury stays away.',
      'बुज़ुर्गों का यज्ञ भाग्य जगाए; बुध का संबंध न हो तो लंबे समय शाही धन।',
    ),
    b(
      [9],
      "Mercury's link here brings the weakest time for money.",
      'बुध का संबंध हो तो धन का सबसे मंदा समय।',
    ),
    g(
      [10],
      'King-like with a large family and government favour; a snake seen at home by day is a lucky sign, so do not harm it.',
      'राजा समान, बड़ा परिवार, सरकार से लाभ; दिन में घर में साँप दिखे तो शुभ निशानी, मारें नहीं।',
    ),
    b(
      [10],
      "Debts despite good income; replace the father's old things with your own and stay honest.",
      'ठीक आय पर भी क़र्ज़; पिता की चीज़ों की जगह अपनी बनाई चीज़ें रखें और ईमानदार रहें।',
    ),
    g(
      [12],
      'Both excellent; Rahu, Ketu and Mercury also do well.',
      'दोनों का उम्दा असर; राहु, केतु और बुध भी उत्तम।',
    ),
  ],
  'Ma-Ra': [
    g([3, 6], 'Rahu is at its best here: a king-like life.', 'राहु यहाँ उत्तम: राजा समान जीवन।'),
    b(
      [1],
      'With Ketu in 4 and Sun in 6, children’s and urinary health need care: fill a clay pot with barley or mustard and float it in running water.',
      'केतु खाना 4 और सूर्य खाना 6 में हो तो संतान और पेशाब की सेहत का ध्यान: मिट्टी के बर्तन में जौ या सरसों भरकर चलते पानी में बहाएँ।',
    ),
  ],
  'Ma-Ke': [
    g(
      [2],
      'An officer without worry for tomorrow; each planet does well.',
      'ऐसा हाकिम जिसे कल की फ़िक्र नहीं; दोनों का अपना उत्तम फल।',
    ),
    b(
      [4, 6],
      'The two work against each other here; keep the pair’s remedies.',
      'यहाँ दोनों एक-दूसरे के ख़िलाफ़; जोड़ी के उपाय रखें।',
    ),
    b([8], 'Same weak result as Mars and Ketu together in 4.', 'मंगल-केतु खाना 4 जैसा मंदा असर।'),
    g(
      [9],
      'Things change for the better around 28; rain water or honey in a silver vessel under the house foundation, or Ganga water, helps.',
      '28 के आसपास हालत बदले; मकान की नींव में चाँदी के बर्तन में वर्षा का पानी या शहद, या गंगा जल सहायक।',
    ),
    g([10], 'The remedy for house 9 works here too.', 'खाना 9 वाला उपाय यहाँ भी शुभ।'),
    b(
      [10],
      'A testing time from 28 to 45, decided by Jupiter and house 11; use Ketu’s remedy, or milk and honey under the foundation.',
      '28 से 45 तक परीक्षा का समय, फ़ैसला गुरु और खाना 11 से; केतु का उपाय या नींव में दूध-शहद।',
    ),
    g(
      [11],
      'Like Mars alone in 10, as long as Mars is not troubled.',
      'मंगल बद न हो तो अकेले मंगल खाना 10 जैसा फल।',
    ),
  ],
  'Me-Sa': [
    g(
      [2, 12],
      'Work in iron and stone is worth diamonds; good health, kindness and long comfort from parents.',
      'लोहे और पत्थर के काम हीरे का मोल दें; उत्तम सेहत, हमदर्दी और माता-पिता का लंबा सुख।',
    ),
    b(
      [2, 12],
      'Machines, vehicles and alcohol call for care around the father.',
      'मशीन, गाड़ी और शराब के मामले में पिता का ध्यान रखें।',
    ),
    g(
      [4],
      'Mercury never turns bad, even if the Moon joins.',
      'चंद्र भी साथ हो तो भी बुध का फल बुरा नहीं।',
    ),
    b(
      [4],
      'The Moon’s side weakens; be gentle so that others are not hurt.',
      'चंद्र का फल हल्का; नरमी रखें ताकि दूसरों को चोट न पहुँचे।',
    ),
    g([7], 'Rich and happy.', 'धनी और सुखी।'),
    b([7], 'Alcohol, meat and ingratitude spoil the pair.', 'शराब, मांस और नेकी भूलना जोड़ी को बिगाड़े।'),
    b(
      [9],
      'A lean time until 34; after that Saturn’s excellent house-9 result follows.',
      '34 तक मंदा समय; उसके बाद शनि खाना 9 का उत्तम फल।',
    ),
    g(
      [11],
      'The rich and happy person of the village when Saturn is good and house 3 does not harm it; money until 45.',
      'शनि नेक हो और खाना 3 से मंदा न हो तो गाँव का अमीर और सुखी; 45 तक धन।',
    ),
    b(
      [11],
      'If house 3 troubles Saturn, Saturn’s own nature decides luck.',
      'खाना 3 शनि को मंदा करे तो फ़ैसला शनि के स्वभाव पर।',
    ),
  ],
  'Me-Ra': [
    g(
      [2, 5, 6],
      'Good and helpful for you and for others.',
      'अपने और दूसरों, दोनों के लिए मुबारक और लाभदायक।',
    ),
    g([3], 'Good and helpful for you and for others.', 'अपने और दूसरों, दोनों के लिए मुबारक और लाभदायक।'),
    b(
      [3],
      'Mercury and Ketu stay weak until 34; give support to a sister’s married life.',
      '34 तक बुध और केतु मंदे; बहन के गृहस्थ जीवन को सहारा दें।',
    ),
    g([7, 10], 'Helpful for yourself, sharp as a hawk.', 'अपने लिए सहायक, बाज़ की तरह उत्तम।'),
    b(
      [7, 10],
      'Others may lose through your advice; think before you guide them.',
      'दूसरों को आपकी सलाह से हानि हो सकती है; सोचकर राय दें।',
    ),
    b(
      [1],
      'Weak for oneself but harmless to others; children’s matters may be delayed.',
      'अपने लिए मंदा, दूसरों पर असर नहीं; संतान के मामलों में विघ्न।',
    ),
    g([4], 'A raj yoga for money.', 'धन के लिए राजयोग।'),
    b(
      [4],
      'Mercury goes empty and the mind may feel low; talk to family and keep the Moon strong.',
      'बुध शून्य सा और मन उदास हो सकता है; परिवार से बात करें और चंद्र को मज़बूत रखें।',
    ),
    b([8, 9], 'Weak for oneself but harmless to others.', 'अपने लिए मंदा, पर दूसरों पर बुरा असर नहीं।'),
    g([11], 'Helpful for yourself; Ketu cannot spoil it.', 'अपने लिए सहायक; केतु इसे बिगाड़ नहीं सकता।'),
    b(
      [11],
      'A sister’s marriage may need support: move any kitchen or fireplace away from the west part of the family home before the wedding.',
      'बहन के विवाह को सहारा चाहिए: शादी से पहले जद्दी मकान के पश्चिमी हिस्से से रसोई या आग की जगह हटा दें।',
    ),
    b(
      [12],
      'Hard on your home and the in-laws’; speak only good words. Ten balls of raw clay, one a day to a place of worship for ten days, help.',
      'अपने और ससुराल घर पर भारी; अच्छे बोल बोलें। कच्ची मिट्टी की 10 गोलियाँ, रोज़ एक, 10 दिन लगातार धर्म स्थान में दें।',
    ),
  ],
  'Me-Ke': [
    g(
      [2],
      'A king-like life when house 8 is empty and no enemy sits in 12.',
      'दृष्टि खाली हो और खाना 12 में शत्रु न हो तो राजा समान।',
    ),
    b(
      [2],
      'When one does well the other weakens; sisters and the mother’s brothers need care with Moon and Rahu in 8.',
      'एक अच्छा तो दूसरा मंदा; चंद्र-राहु खाना 8 में हों तो बहन और मामा का ध्यान।',
    ),
    b(
      [3, 11],
      'Both give weak results; Mars’s remedy helps.',
      'दोनों का मंदा फल; मंगल का उपाय सहायक।',
    ),
    g([4], 'A raj yoga for money.', 'धन के लिए राजयोग।'),
    b(
      [4],
      'Mother and children need care, and journeys give little; Moon’s or Mars’s remedy helps.',
      'माता और संतान का ध्यान, सफ़र का फल कम; चंद्र या मंगल का उपाय सहायक।',
    ),
    b(
      [5],
      'If a sister has a son when you are 17, give charity in the child’s name.',
      '17 की उम्र में बहन के घर बेटा हो तो बच्चे के नाम दान करें।',
    ),
    g(
      [6],
      'The quarrel stops and both do well while house 2 does not trouble them.',
      'दोनों का झगड़ा नहीं, नेक फल, जब तक खाना 2 से मंदे न हों।',
    ),
    b(
      [6],
      'A weak Ketu harms only its own things; a weak Mercury also affects others.',
      'केतु मंदा हो तो सिर्फ़ उसकी चीज़ों पर असर; बुध मंदा हो तो दूसरों पर भी।',
    ),
    b(
      [12],
      'Legs, back and spine need care at 17 and 34; the remedy of Mercury in 12 helps.',
      '17 और 34 में टाँग, कमर और रीढ़ का ध्यान; बुध खाना 12 का उपाय मदद दे।',
    ),
  ],
  'Sa-Ra': [
    g([1], 'A very large family and royal wealth.', 'भारी कबीला और शाही दौलत।'),
    g(
      [2],
      'Saturn turns protector; the in-laws come to no harm.',
      'शनि रक्षक बने; ससुराल पर बुरा असर नहीं।',
    ),
    g(
      [3],
      'With Moon in 11 the mother keeps well; floating rice in a river brings peace of mind.',
      'चंद्र खाना 11 में हो तो माता की सेहत अच्छी; नदी में चावल बहाने से दिल की शांति।',
    ),
    b(
      [7],
      'Married life needs patience, more so with Venus in 5, 8 or 9.',
      'गृहस्थी में धैर्य चाहिए, ख़ासकर शुक्र खाना 5, 8 या 9 में हो।',
    ),
    g(
      [9],
      'Very lucky: a large family and wealth of a high order.',
      'अति शुभ: भारी कबीला और ऊँचे दर्जे का धन।',
    ),
    b(
      [9],
      'Keep bad company out of the family home; no alcohol protects the father’s health and gold.',
      'जद्दी मकान में बुरी संगत न आने दें; शराब न पीना पिता की सेहत और सोने को बचाए।',
    ),
    g([12], 'Keeps secrets well and works cleverly.', 'अपना भेद छिपाए, हर काम चतुराई से करे।'),
    b(
      [12],
      'Less comfort from the wife’s family and for the Sun’s side; stay straightforward.',
      'ससुराल और सूर्य के पक्ष का सुख कम; साफ़ व्यवहार रखें।',
    ),
  ],
  'Sa-Ke': [
    g([6], 'Both always good; a comfortable living.', 'दोनों हरदम उत्तम; अच्छा गुज़ारा।'),
    g(
      [8],
      'Apart they are weak here, together they protect.',
      'अलग-अलग मंदे, पर मिलकर उत्तम और रक्षा करने वाले।',
    ),
    b(
      [8],
      'Pride is the weak point when a troubled Mars joins.',
      'मंगल बद साथ हो तो तकब्बर और ख़ुदपसंदी कमज़ोरी।',
    ),
    g(
      [9],
      'A large family, royal wealth and comfort that lasts through generations.',
      'भारी कबीला, राजाओं सा धन और पीढ़ियों तक सुख।',
    ),
  ],
};
