/**
 * Lal Kitab combinations and life areas (P5). Source: "Arun Sanhita – Lal Kitab" (AS).
 * Paraphrased in our own words; harsh lines softened or left out (no death, lifespan,
 * child's-sex or childlessness content). Pair remedies live in the P3 catalogue.
 */
import type { GrahaCode } from '../constants';

export interface LkBiText {
  en: string;
  hi: string;
}

export interface LkPairInfo {
  planets: [GrahaCode, GrahaCode];
  title: LkBiText;
  /** Reading when both planets are in good shape. */
  good: LkBiText;
  /** Reading when either planet is troubled. */
  bad: LkBiText;
  /** Things tied to the pair (AS p365), when the book lists them. */
  things: LkBiText | null;
  source: string;
}

const t = (en: string, hi: string): LkBiText => ({ en, hi });

/** All 36 two-planet combinations (AS p257–324). Order: the book's. */
export const LK_PAIRS: LkPairInfo[] = [
  {
    planets: ['Ju', 'Su'],
    title: t('Royal wealth', 'राजसी दौलत'),
    good: t(
      'Father and son both prosper; dignity and wealth grow while they stay united.',
      'पिता-पुत्र दोनों फलते हैं; साथ रहें तो इज़्ज़त और दौलत बढ़ती है।',
    ),
    bad: t(
      'Health or money suffers when father and son live apart or accept free things.',
      'पिता-पुत्र अलग रहें या मुफ़्त की चीज़ें लें तो सेहत या धन पर असर।',
    ),
    things: null,
    source: 'AS p257–258',
  },
  {
    planets: ['Ju', 'Mo'],
    title: t('Gifted wealth', 'बख़्शी हुई दौलत'),
    good: t(
      'Help through learning, law and elders — a banyan-like shelter for the family.',
      'विद्या, कानून और बड़ों से मदद — परिवार के लिए बड़ के पेड़ जैसी छाया।',
    ),
    bad: t(
      'Weakens when Mercury is troubled; bringing an enemy planet’s things home can worry the parents.',
      'बुध मंदा हो तो कमज़ोर; शत्रु ग्रह की चीज़ें घर लाने से माता-पिता की चिंता।',
    ),
    things: t('Banyan tree', 'बड़ का पेड़'),
    source: 'AS p259–262',
  },
  {
    planets: ['Ju', 'Ve'],
    title: t('Wealth for show', 'दिखावे की दौलत'),
    good: t('Women of the family bring help and comfort.', 'घर की स्त्रियाँ मदद और सुख लाती हैं।'),
    bad: t(
      'Outward show without substance; take care with children’s matters and speculation.',
      'बाहर दिखावा, अंदर खोखलापन; संतान के मामलों और सट्टे में सावधानी।',
    ),
    things: null,
    source: 'AS p262–265',
  },
  {
    planets: ['Ju', 'Ma'],
    title: t('The best household', 'उत्तम गृहस्थी'),
    good: t(
      'A just nature and a well-run home; children come steadily.',
      'इंसाफ़ पसंद स्वभाव और अच्छी गृहस्थी; संतान का सुख।',
    ),
    bad: t(
      'Tension with brothers; borrowing and taking charity hurt this pair.',
      'भाइयों से तनाव; कर्ज़ और दान लेना इस जोड़ी को बिगाड़ता है।',
    ),
    things: null,
    source: 'AS p265–266',
  },
  {
    planets: ['Ju', 'Me'],
    title: t('Teacher and student', 'गुरु और विद्यार्थी'),
    good: t(
      'Learning and sound advice, best when Jupiter stands in an earlier house than Mercury.',
      'विद्या और अच्छी सलाह, खासकर जब बृहस्पति बुध से पहले के खाने में हो।',
    ),
    bad: t(
      'Elders’ breathing health and the family’s peace need care; Mercury’s remedy is the help.',
      'बड़ों की साँस की सेहत और घर की शांति का ध्यान; बुध का उपाय मदद करता है।',
    ),
    things: null,
    source: 'AS p266–268',
  },
  {
    planets: ['Ju', 'Sa'],
    title: t('The fakir’s wealth', 'फ़क़ीर की दौलत'),
    good: t(
      'Wealth with a detached heart; house 11 decides how it turns out.',
      'वैराग्य के साथ दौलत; खाना 11 तय करता है कि फल कैसा होगा।',
    ),
    bad: t(
      'Alcohol and free goods spoil Saturn’s side of the pair.',
      'शराब और मुफ़्त का माल शनि का पक्ष बिगाड़ते हैं।',
    ),
    things: null,
    source: 'AS p268–272',
  },
  {
    planets: ['Ju', 'Ra'],
    title: t('An elephant in a fakir’s hut', 'फ़क़ीर की कुटिया में हाथी'),
    good: t('A generous nature that can rise to office.', 'दरियादिल स्वभाव; ऊँचे पद तक पहुँच।'),
    bad: t(
      'Loss of gold and worry about the father in some years; avoid living as a resident son-in-law.',
      'कुछ सालों में सोने का नुकसान और पिता की चिंता; घरजमाई बनकर न रहें।',
    ),
    things: null,
    source: 'AS p272–275',
  },
  {
    planets: ['Ju', 'Ke'],
    title: t('Teacher and disciple (yellow lemon)', 'गुरु-चेला (पीला नींबू)'),
    good: t('Children do very well; learning and honour.', 'संतान बहुत अच्छी; विद्या और सम्मान।'),
    bad: t(
      'Enemies of the pair in houses 6, 9 or 12 hold results back for many years.',
      'खाना 6, 9 या 12 में इनके शत्रु हों तो फल लंबे समय तक रुकते हैं।',
    ),
    things: t('Yellow lemon', 'पीला नींबू'),
    source: 'AS p275–276',
  },
  {
    planets: ['Su', 'Mo'],
    title: t('The banyan’s pure milk', 'बड़ का शुद्ध दूध'),
    good: t(
      'Government service, medicine and a respected place; support from the mother’s side.',
      'सरकारी नौकरी, चिकित्सा और इज़्ज़त की जगह; ननिहाल से मदद।',
    ),
    bad: t(
      'Friction with women of the home; enemy planets in houses 4–5 disturb it.',
      'घर की स्त्रियों से अनबन; खाना 4–5 में शत्रु ग्रह इसे बिगाड़ते हैं।',
    ),
    things: t('Banyan milk, cardamom, a horse cart', 'बड़ का दूध, इलायची, घोड़ा-गाड़ी'),
    source: 'AS p277–278',
  },
  {
    planets: ['Su', 'Ve'],
    title: t('Sun with Venus', 'सूर्य के साथ शुक्र'),
    good: t(
      'Married comfort when the pair is cared for; Durga worship and Mercury’s care help.',
      'ध्यान रखें तो वैवाहिक सुख; दुर्गा पूजा और बुध की सेवा मदद करती है।',
    ),
    bad: t(
      'Marriage at 22–25 strains the couple; the father, children and the spouse’s health need care.',
      '22–25 की उम्र में विवाह तनाव देता है; पिता, संतान और जीवनसाथी की सेहत का ध्यान।',
    ),
    things: t('Burnt red clay, a bronze bowl', 'पकी लाल मिट्टी, काँसे का कटोरा'),
    source: 'AS p278–279',
  },
  {
    planets: ['Su', 'Ma'],
    title: t('Estate wealth', 'जागीरी दौलत'),
    good: t(
      'Land and high posts; a four-cornered house suits this pair.',
      'ज़मीन-जायदाद और ऊँचा पद; चौकोर मकान इसे रास आता है।',
    ),
    bad: t(
      'Irregular, many-cornered houses turn Mars troubled.',
      'टेढ़े-मेढ़े, कई कोनों वाले मकान मंगल को मंदा करते हैं।',
    ),
    things: null,
    source: 'AS p279–280',
  },
  {
    planets: ['Su', 'Me'],
    title: t('The government pen', 'सरकारी क़लम'),
    good: t(
      'Skill with writing, numbers and astrology; office or ministerial work.',
      'लिखने, हिसाब और ज्योतिष में हुनर; दफ़्तर या मंत्री जैसा काम।',
    ),
    bad: t(
      'Quarrels and a weak Sun; the Sun’s or Mars’s remedy helps.',
      'झगड़े और कमज़ोर सूर्य; सूर्य या मंगल का उपाय मदद करता है।',
    ),
    things: t('A green hill, red alum, white glass', 'हरा पहाड़, लाल फिटकरी, सफ़ेद शीशा'),
    source: 'AS p280–283',
  },
  {
    planets: ['Su', 'Sa'],
    title: t('Sun with Saturn', 'सूर्य के साथ शनि'),
    good: t(
      'Deep knowledge; gains through houses 5, 6, 9 and 12.',
      'गहरा ज्ञान; खाना 5, 6, 9 और 12 से लाभ।',
    ),
    bad: t(
      'Father–son friction; the years 22–45 need care. Mercury’s care helps.',
      'पिता-पुत्र में अनबन; 22–45 साल ध्यान रखें। बुध की सेवा मदद करती है।',
    ),
    things: null,
    source: 'AS p284–286',
  },
  {
    planets: ['Su', 'Ra'],
    title: t('Eclipse of the Sun', 'सूर्य ग्रहण'),
    good: t(
      'With Venus or Mercury alongside, the eclipse does no harm.',
      'साथ में शुक्र या बुध हो तो ग्रहण नुकसान नहीं करता।',
    ),
    bad: t(
      'Unexplained losses, fevers and skin trouble; give Venus’s and Mercury’s things together.',
      'बेवजह नुकसान, बुखार और त्वचा की तकलीफ़; शुक्र और बुध की चीज़ें साथ दान करें।',
    ),
    things: null,
    source: 'AS p287–288',
  },
  {
    planets: ['Su', 'Ke'],
    title: t('Unripe ears of grain', 'कच्ची बालियाँ'),
    good: t('Mercury’s care keeps it steady.', 'बुध की सेवा इसे स्थिर रखती है।'),
    bad: t('Maternal uncles and children need care.', 'मामा और संतान का ध्यान रखें।'),
    things: null,
    source: 'AS p289',
  },
  {
    planets: ['Mo', 'Ve'],
    title: t('Silver at the neck', 'गले में चाँदी'),
    good: t(
      'Healing work and medicine; a calm, content nature.',
      'इलाज और दवा का काम; शांत, संतोषी स्वभाव।',
    ),
    bad: t(
      'Mother-in-law and daughter-in-law may clash after marriage; take Mercury’s or Mars’s help.',
      'विवाह के बाद सास-बहू में अनबन हो सकती है; बुध या मंगल की मदद लें।',
    ),
    things: null,
    source: 'AS p290–291',
  },
  {
    planets: ['Mo', 'Ma'],
    title: t('The best wealth', 'उत्तम दौलत'),
    good: t(
      'Strong wealth; links with government when placed well.',
      'मज़बूत दौलत; अच्छी जगह हो तो सरकारी संबंध।',
    ),
    bad: t(
      'Sudden setbacks and accidents call for care, especially in houses 7, 9 and 10.',
      'अचानक रुकावट और दुर्घटना से सावधान, खासकर खाना 7, 9 और 10 में।',
    ),
    things: null,
    source: 'AS p291–293',
  },
  {
    planets: ['Mo', 'Me'],
    title: t('Mother and daughter', 'माँ-बेटी'),
    good: t('Sweet speech and warmth in the family.', 'मीठी वाणी और परिवार में अपनापन।'),
    bad: t(
      'Disappointment in love; Rahu’s or Mars’s help steadies Mercury.',
      'प्रेम में निराशा; राहु या मंगल की मदद बुध को संभालती है।',
    ),
    things: t('Sand in river water, a parrot, a stepwell', 'नदी के पानी में रेत, तोता, बावड़ी'),
    source: 'AS p293–294',
  },
  {
    planets: ['Mo', 'Sa'],
    title: t('A chain of mountains', 'पहाड़ों की ज़ंजीर'),
    good: t(
      'Steady wealth, judged by house 10; a well at home is lucky.',
      'टिकाऊ दौलत, खाना 10 से परखें; घर में कुआँ शुभ।',
    ),
    bad: t('Eyesight needs care.', 'आँखों का ध्यान रखें।'),
    things: t('Black ink, a stepwell, a tortoise', 'काली स्याही, बावड़ी, कछुआ'),
    source: 'AS p294–296',
  },
  {
    planets: ['Mo', 'Ra'],
    title: t('Moon with Rahu', 'चंद्र के साथ राहु'),
    good: t(
      'Pious when both are in house 2; Rahu turns good when Saturn is good.',
      'दोनों खाना 2 में हों तो धार्मिक; शनि अच्छा हो तो राहु भी अच्छा।',
    ),
    bad: t(
      'Losses through water; for children, use the Moon’s remedies.',
      'पानी से नुकसान; संतान के लिए चंद्र के उपाय करें।',
    ),
    things: null,
    source: 'AS p296–297',
  },
  {
    planets: ['Mo', 'Ke'],
    title: t('Eclipse of the Moon', 'चंद्र ग्रहण'),
    good: t(
      'With male planets helping, it turns good by about 28.',
      'पुरुष ग्रह साथ दें तो लगभग 28 तक अच्छा।',
    ),
    bad: t(
      'Studies may break off; keep Ketu’s two-coloured things and give Mercury’s things.',
      'पढ़ाई अधूरी रह सकती है; केतु की दो-रंगी चीज़ें रखें और बुध की चीज़ें दें।',
    ),
    things: null,
    source: 'AS p298',
  },
  {
    planets: ['Ve', 'Ma'],
    title: t('Earthen oven, sweet pomegranate', 'मिट्टी का तंदूर, मीठा अनार'),
    good: t(
      'Wealth through in-laws; the Moon’s or Jupiter’s aspect helps.',
      'ससुराल से धन; चंद्र या बृहस्पति की दृष्टि मदद करती है।',
    ),
    bad: t(
      'Sinful planets’ aspect spoils it; the spouse’s health needs care.',
      'पापी ग्रहों की दृष्टि बिगाड़ती है; जीवनसाथी की सेहत का ध्यान।',
    ),
    things: t('Artificial Sun, a scale, pomegranate, red ochre', 'नकली सूर्य, तराज़ू, अनार, गेरू'),
    source: 'AS p299–300',
  },
  {
    planets: ['Ve', 'Me'],
    title: t('Half a government job', 'आधी सरकारी नौकरी'),
    good: t(
      'Trade and brokerage; a raj yoga when in house 4.',
      'व्यापार और दलाली; खाना 4 में राजयोग।',
    ),
    bad: t(
      'Exchange marriages between the same two families bring trouble.',
      'एक ही दो परिवारों में अदला-बदली के विवाह से परेशानी।',
    ),
    things: null,
    source: 'AS p300–302',
  },
  {
    planets: ['Ve', 'Sa'],
    title: t('Black pepper', 'काली मिर्च'),
    good: t('Support for the father; a steady home.', 'पिता को सहारा; टिकाऊ घर।'),
    bad: t(
      'Mercury’s or the Sun’s aspect spoils it; protect the house from lightning.',
      'बुध या सूर्य की दृष्टि बिगाड़ती है; मकान को बिजली से बचाएँ।',
    ),
    things: t('Black pepper with ghee', 'काली मिर्च और घी'),
    source: 'AS p302–304',
  },
  {
    planets: ['Ve', 'Ra'],
    title: t('Dark soil', 'अंधेरी मिट्टी'),
    good: t('With the Moon’s help, home life settles.', 'चंद्र की मदद से घर-गृहस्थी संभलती है।'),
    bad: t(
      'Venus’s things lose their value; a south main door is unhelpful.',
      'शुक्र की चीज़ें बेअसर; दक्षिण का मुख्य दरवाज़ा ठीक नहीं।',
    ),
    things: null,
    source: 'AS p304–305',
  },
  {
    planets: ['Ve', 'Ke'],
    title: t('Venus with Ketu', 'शुक्र के साथ केतु'),
    good: t('Good in houses 9 and 12, with many children.', 'खाना 9 और 12 में अच्छा, संतान का सुख।'),
    bad: t('Troubled in houses 1 and 6.', 'खाना 1 और 6 में मंदा।'),
    things: null,
    source: 'AS p306',
  },
  {
    planets: ['Ma', 'Me'],
    title: t('A parrot with a red ring', 'लाल कंठी वाला तोता'),
    good: t('Children do well by about 24.', 'लगभग 24 तक संतान अच्छी।'),
    bad: t(
      'A troubled Mars doubles Mercury’s trouble; do the troubled-Mars remedy.',
      'मंदा मंगल बुध की तकलीफ़ दोगुनी करता है; मंगल बद का उपाय करें।',
    ),
    things: t(
      'Fiery glass, bright red cloth, a ringed parrot',
      'आतिशी शीशा, चमकीला लाल कपड़ा, कंठी वाला तोता',
    ),
    source: 'AS p307–308',
  },
  {
    planets: ['Ma', 'Sa'],
    title: t('Doctor and soldier', 'डॉक्टर और सिपाही'),
    good: t(
      'Rahu acts exalted; strong careers in medicine, the army or administration.',
      'राहु उच्च जैसा; चिकित्सा, फ़ौज या प्रशासन में मज़बूत काम।',
    ),
    bad: t('Health needs care; give money only in writing.', 'सेहत का ध्यान; पैसा सिर्फ़ लिखा-पढ़ी में दें।'),
    things: t('Coconut, dried dates', 'नारियल, छुहारे'),
    source: 'AS p309–311',
  },
  {
    planets: ['Ma', 'Ra'],
    title: t('A calm, good elephant', 'शांत नेक हाथी'),
    good: t('Calm strength.', 'शांत ताक़त।'),
    bad: t(
      'Rahu turns restless when the family cooks and eats in different places.',
      'परिवार अलग-अलग जगह पकाए-खाए तो राहु बेचैन होता है।',
    ),
    things: null,
    source: 'AS p312–313',
  },
  {
    planets: ['Ma', 'Ke'],
    title: t('A lion-breed dog', 'शेर नस्ल का कुत्ता'),
    good: t('Good by about 24.', 'लगभग 24 तक अच्छा।'),
    bad: t(
      'Keeping a pair of dogs, black and white, protects the home.',
      'काले-सफ़ेद कुत्तों का जोड़ा रखना घर की रक्षा करता है।',
    ),
    things: null,
    source: 'AS p313–314',
  },
  {
    planets: ['Me', 'Sa'],
    title: t('The mango tree — inherited property', 'आम का पेड़ — पुश्तैनी जायदाद'),
    good: t(
      'Inherited property; children do well by about 24.',
      'पुश्तैनी जायदाद; लगभग 24 तक संतान अच्छी।',
    ),
    bad: t('Worry about the father in some houses.', 'कुछ खानों में पिता की चिंता।'),
    things: t('Mango tree', 'आम का पेड़'),
    source: 'AS p315–316',
  },
  {
    planets: ['Me', 'Ra'],
    title: t('A lapwing on a banyan', 'बड़ पर टटीहरी'),
    good: t('Good when both are in houses 1–6.', 'दोनों खाना 1–6 में हों तो अच्छा।'),
    bad: t('Mostly troubled in houses 7–12 (except 11).', 'खाना 7–12 में ज़्यादातर मंदा (11 को छोड़कर)।'),
    things: null,
    source: 'AS p316–317',
  },
  {
    planets: ['Me', 'Ke'],
    title: t('The goat even an elephant fears', 'बकरी जिससे हाथी भी डरे'),
    good: t('Good in house 6.', 'खाना 6 में अच्छा।'),
    bad: t(
      'A sister’s children may need help around 17; Mars’s remedy helps.',
      'लगभग 17 पर बहन की संतान को मदद चाहिए; मंगल का उपाय मदद करता है।',
    ),
    things: t('Goat', 'बकरी'),
    source: 'AS p317–318',
  },
  {
    planets: ['Sa', 'Ra'],
    title: t('The snake’s jewel', 'साँप की मणि'),
    good: t('Rising rank and standing.', 'बढ़ता पद और रुतबा।'),
    bad: t(
      'Do the troubled Rahu and Saturn remedies; avoid alcohol.',
      'राहु और शनि मंदे के उपाय करें; शराब से बचें।',
    ),
    things: t('Snake’s jewel', 'साँप की मणि'),
    source: 'AS p319–320',
  },
  {
    planets: ['Sa', 'Ke'],
    title: t('The angel', 'फ़रिश्ता'),
    good: t('Good in houses 6, 8 and 9.', 'खाना 6, 8 और 9 में अच्छा।'),
    bad: t(
      'A two-coloured animal at home (a horse excepted) is unhelpful.',
      'घर में दो-रंगा जानवर (घोड़े को छोड़कर) ठीक नहीं।',
    ),
    things: null,
    source: 'AS p320–321',
  },
  {
    planets: ['Ra', 'Ke'],
    title: t('Head and feet', 'सिर और पैर'),
    good: t(
      'Rahu and Ketu never share a house at birth; this shows only in palm-based or yearly charts.',
      'राहु-केतु जन्म कुंडली में एक खाने में नहीं आते; सिर्फ़ हाथ से बनी या वर्ष कुंडली में।',
    ),
    bad: t(
      'For Rahu do the Moon’s remedy; for Ketu, the Sun’s.',
      'राहु के लिए चंद्र का उपाय; केतु के लिए सूर्य का।',
    ),
    things: null,
    source: 'AS p321–324',
  },
];

/** Groups of three or more (AS p325–336): general rule. */
export const LK_GROUP_NOTE = t(
  'Three or more planets in one house: read each pair, then let the strongest planet lead (strength order: Sun, Moon, Venus, Jupiter, Mars, Mercury, Saturn, Rahu, Ketu).',
  'एक खाने में तीन या ज़्यादा ग्रह: हर जोड़ी पढ़ें, फिर सबसे ताक़तवर ग्रह आगे (क्रम: सूर्य, चंद्र, शुक्र, बृहस्पति, मंगल, बुध, शनि, राहु, केतु)।',
);
export const LK_PANCHAYAT_NOTE = t(
  'Five or more planets together form a "panchayat": the best one includes Rahu or Ketu rather than Mercury.',
  'पाँच या ज़्यादा ग्रह साथ हों तो "पंचायत": सबसे अच्छी वह जिसमें बुध की जगह राहु या केतु हो।',
);

/* ---------- Marriage (AS p390–393) ---------- */

/** Year-chart houses that favour marriage for Venus or Mercury (not Mercury in 12), AS p392. */
export const LK_MARRIAGE_HOUSES = [1, 2, 7, 11, 12];
/** Houses that must be free of Sun, Moon and Rahu in that year (AS p392 rule 3). */
export const LK_MARRIAGE_BLOCK_HOUSES = [3, 11];
export const LK_MARRIAGE_BLOCKERS: GrahaCode[] = ['Su', 'Mo', 'Ra'];
/** Ages scanned for favourable years. */
export const LK_MARRIAGE_AGES = { from: 18, to: 45 };

/* ---------- Wealth (AS p402–405, p417) ---------- */

/** Monthly income units per planet (AS p402); shown only as a relative weight, never as money. */
export const LK_INCOME_UNITS: Record<GrahaCode, number> = {
  Ju: 11,
  Su: 10,
  Mo: 9,
  Ve: 6,
  Ma: 7.5,
  Me: 3,
  Sa: 1.5,
  Ra: 8,
  Ke: 5,
};

/** Where money comes from, by house (AS p403). */
export const LK_MONEY_SOURCE: Record<number, LkBiText> = {
  1: t('your own effort', 'अपनी मेहनत'),
  2: t('in-laws', 'ससुराल'),
  3: t('brothers and sisters', 'भाई-बहन'),
  4: t('your own effort', 'अपनी मेहनत'),
  5: t('children', 'संतान'),
  6: t('helpers and staff', 'मददगार और नौकर'),
  7: t('your own effort', 'अपनी मेहनत'),
  8: t('unexpected gains', 'अचानक लाभ'),
  9: t('parents and elders', 'माता-पिता और बड़े'),
  10: t('your own effort', 'अपनी मेहनत'),
  11: t('your own earnings', 'अपनी कमाई'),
  12: t('savings and spending', 'बचत और खर्च'),
};

/** Work areas per planet (AS p417). Speculation left out. */
export const LK_WORK_AREAS: Record<GrahaCode, LkBiText> = {
  Ju: t('medicine, teaching and law', 'चिकित्सा, उपदेश और कानून'),
  Su: t('government accounts and administration', 'सरकारी हिसाब और प्रशासन'),
  Mo: t('education and treasury', 'शिक्षा और खज़ाना'),
  Ve: t('farming, animals and household goods', 'खेती, पशु और घरेलू सामान'),
  Ma: t('the army, administration and public work', 'फ़ौज, प्रशासन और जनसेवा'),
  Me: t('trade, brokerage and writing', 'व्यापार, दलाली और लेखन'),
  Sa: t('buildings, machines, iron, wood and railways', 'इमारतें, मशीनें, लोहा, लकड़ी और रेलवे'),
  Ra: t('electrical work and security', 'बिजली का काम और सुरक्षा'),
  Ke: t('travel, advice and work with children', 'यात्रा, सलाह और बच्चों से जुड़ा काम'),
};

/* ---------- Health care areas (AS p427–428) — not medical advice ---------- */

export const LK_CARE_AREAS: Record<GrahaCode, LkBiText> = {
  Ju: t('lungs and breathing', 'फेफड़े और साँस'),
  Su: t('heart rate and blood pressure', 'दिल की धड़कन और ब्लड प्रेशर'),
  Mo: t('heart and eyes', 'दिल और आँखें'),
  Ve: t('skin', 'त्वचा'),
  Ma: t('stomach and digestion', 'पेट और पाचन'),
  Me: t('nerves, teeth and the mind', 'नसें, दाँत और दिमाग़'),
  Sa: t('eyes and chest', 'आँखें और छाती'),
  Ra: t('fevers and care against accidents', 'बुखार और दुर्घटना से बचाव'),
  Ke: t('spine, joints, ears and the urinary system', 'रीढ़, जोड़, कान और मूत्र तंत्र'),
};

/** Household practices for repeated illness (AS p427), cremation-ground items left out. */
export const LK_HEALTH_PRACTICES: LkBiText[] = [
  t(
    'Once a month, make sweet rotis a few more than the people at home and feed them to animals.',
    'महीने में एक बार, घर के लोगों से कुछ ज़्यादा मीठी रोटियाँ बनाकर जानवरों को खिलाएँ।',
  ),
  t(
    'Every 3 or 6 months, give a ripe yellow pumpkin at a religious place.',
    'हर 3 या 6 महीने में पका पीला कद्दू धर्म स्थान में दें।',
  ),
  t(
    'For someone slow to recover: keep two copper coins at their head overnight and give them to a sanitation worker next morning, for 4 to 43 days.',
    'जो जल्दी ठीक न हो: रात को सिरहाने दो ताँबे के सिक्के रखें और सुबह सफ़ाई कर्मचारी को दें, 4 से 43 दिन।',
  ),
];

/* ---------- Children (AS p400–401, p408–415) — gentle, no sex prediction, no verdicts ---------- */

export const LK_CHILD_PRACTICES: LkBiText[] = [
  t(
    'During pregnancy, tie a red thread on the mother’s arm; at the birth move it to the child and tie a new one for the mother — keep this up for 18 months.',
    'गर्भ के समय माँ की बाँह पर लाल धागा; जन्म पर वह बच्चे को और माँ को नया — 18 महीने तक।',
  ),
  t('Worship Ganesh.', 'गणेश पूजा करें।'),
  t(
    'Set aside a share of each meal for a cow, a crow and a dog (gau-graas).',
    'हर भोजन से गाय, कौए और कुत्ते का हिस्सा निकालें (गौ-ग्रास)।',
  ),
  t(
    'Before the birth, the mother touches a vessel of milk and sugar (khand), which is sent to a religious place and not taken back.',
    'जन्म से पहले माँ दूध और खांड का बर्तन छुए, जो धर्म स्थान भेजा जाए और वापस न लिया जाए।',
  ),
];
