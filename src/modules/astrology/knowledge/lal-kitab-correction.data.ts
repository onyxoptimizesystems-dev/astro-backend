/**
 * Lal Kitab chart correction (P7) knowledge. Paraphrased and softened from Arun Sanhita (AS)
 * p58 (quick correction: shift the lagna up to three signs until the chart fits the life) and
 * p62 (special palm marks, Rahu/Ketu lines). Harsh labels (thief, fraud, coward, sudden death)
 * are softened to cautions or dropped. The detailed per-planet palm signs of p59–61 (counts of
 * conch, chakra and lines on the fingers) need a trained palm reader and are not asked here.
 */
import type { GrahaCode } from '../constants';
import type { LkPalmLine, LkText } from '../interfaces/lal-kitab.interface';

const t = (en: string, hi: string): LkText => ({ en, hi });

/** The book shifts the lagna by up to three signs either way (AS p58). */
export const LK_CORRECTION = {
  maxShift: 3,
  /** A shift must beat the birth chart by this many matches before we suggest a check. */
  margin: 2,
  /** …only once this many answers have been given… */
  minChecks: 4,
  /** …and only when the better chart matches at least this share of the answers. */
  minFit: 0.7,
  source: 'AS p55, p58, p62',
} as const;

export interface LkPalmMarkData {
  code: string;
  name: LkText;
  /** Planet → houses the mark places it in. Empty for marks the book reads by count only. */
  place: Partial<Record<GrahaCode, number[]>>;
  meaning: LkText;
}

/** Special palm marks (AS p62). Two "stove" rows exist; the second (Mars in 8) is held for review. */
export const LK_PALM_MARKS: LkPalmMarkData[] = [
  {
    code: 'fish',
    name: t('Fish', 'मछली'),
    place: { Sa: [12] },
    meaning: t('Wealth, good nature and good fortune.', 'दौलतमंद, नेक और भाग्यवान।'),
  },
  {
    code: 'lion',
    name: t('Lion', 'शेर'),
    place: { Su: [2] },
    meaning: t('Brave and fearless.', 'बहादुर और बेधड़क।'),
  },
  {
    code: 'snake',
    name: t('Snake', 'साँप'),
    place: { Sa: [12] },
    meaning: t('A keeper of wealth.', 'ख़ज़ाने का स्वामी।'),
  },
  {
    code: 'elephant',
    name: t('Elephant', 'हाथी'),
    place: { Ra: [3, 4, 5, 6] },
    meaning: t('A life of high standing.', 'राजा समान जीवन।'),
  },
  {
    code: 'crow',
    name: t('Crow', 'कौआ'),
    place: { Sa: [1] },
    meaning: t(
      'Keep dealings careful and straightforward; Rahu and Ketu are weak.',
      'लेन-देन में सावधानी और सीधापन रखें; राहु-केतु कमज़ोर।',
    ),
  },
  {
    code: 'cow',
    name: t('Cow or bull', 'गाय या बैल'),
    place: { Ve: [12] },
    meaning: t('Gains from farming and land.', 'खेती और ज़मीन से लाभ।'),
  },
  {
    code: 'stove',
    name: t('Stove', 'चूल्हा'),
    place: { Ma: [4], Sa: [1] },
    meaning: t('Keep dealings careful and honest.', 'लेन-देन में सावधानी और ईमानदारी रखें।'),
  },
  {
    code: 'bow',
    name: t('Bow', 'कमान'),
    place: { Ma: [3] },
    meaning: t('Brave and spirited.', 'बहादुर और हौसले वाला।'),
  },
  {
    code: 'flower',
    name: t('Flower', 'फूल'),
    place: { Me: [6] },
    meaning: t('Wealth and a good life.', 'धन और अच्छा जीवन।'),
  },
  {
    code: 'flag',
    name: t('Flag', 'झंडा'),
    place: { Ju: [7] },
    meaning: t('Skilled in religious learning.', 'धार्मिक विद्या में निपुण।'),
  },
  {
    code: 'umbrella',
    name: t('Umbrella', 'छत्र'),
    place: { Mo: [2], Ju: [4] },
    meaning: t('Wealthy, one who leads.', 'धनी, आगे चलने वाला।'),
  },
  {
    code: 'mountain',
    name: t('Mountain', 'पहाड़'),
    place: { Su: [1], Me: [7] },
    meaning: t('A trusted adviser of high rank.', 'नेक राय देने वाला ऊँचा सलाहकार।'),
  },
  {
    code: 'village',
    name: t('Village', 'गाँव'),
    place: { Sa: [7], Me: [11] },
    meaning: t('Well-off.', 'रईस।'),
  },
  {
    code: 'shield',
    name: t('Shield', 'ढाल'),
    place: { Ma: [4], Ju: [8] },
    meaning: t('A caution for courage and money.', 'हिम्मत और धन के लिए सावधानी।'),
  },
  {
    code: 'sword',
    name: t('Sword', 'तलवार'),
    place: { Ma: [1] },
    meaning: t('Wins over opponents.', 'शत्रु पर विजय।'),
  },
  {
    code: 'horse',
    name: t('Horse', 'घोड़ा'),
    place: { Mo: [2] },
    meaning: t('Wealthy.', 'दौलतमंद।'),
  },
  {
    code: 'temple',
    name: t('Temple', 'मंदिर'),
    place: { Ju: [2] },
    meaning: t('Devout, disciplined and gentle.', 'पूजापाठी, परहेज़गार और सात्विक।'),
  },
  {
    code: 'chaupar',
    name: t('Chaupar board', 'चौसर / चौपड़'),
    place: { Sa: [6], Ke: [10] },
    meaning: t('A skilled player of games and strategy.', 'माना हुआ खिलाड़ी।'),
  },
  {
    code: 'pen',
    name: t('Pen', 'कलम'),
    place: { Me: [7] },
    meaning: t('A master of writing and accounts.', 'कलम का धनी।'),
  },
  {
    code: 'ankush',
    name: t('Goad, ear-ring circle or ear-ring', 'अंकुश, कान का दायरा या कुंडल'),
    place: { Ju: [1], Ma: [1] },
    meaning: t('All three together: great wealth.', 'तीनों साथ हों तो बड़ा अमीर।'),
  },
  {
    code: 'pestle',
    name: t('Pestle', 'मूसल'),
    place: { Me: [12] },
    meaning: t('Very careful with money.', 'पैसे में बहुत किफ़ायती।'),
  },
  {
    code: 'mortar',
    name: t('Mortar', 'ऊखल'),
    place: { Ju: [7] },
    meaning: t('Money can stay tight.', 'पैसे की तंगी रह सकती है।'),
  },
  {
    code: 'sun-tree',
    name: t('Banyan or peepal on the Sun mount', 'सूर्य पर्वत पर बड़ या पीपल'),
    place: { Ju: [1, 4], Su: [1, 4] },
    meaning: t('High standing, respected by others.', 'राजा समान, दूसरों में मान।'),
  },
  {
    code: 'tree',
    name: t('Tree', 'वृक्ष'),
    place: { Sa: [10] },
    meaning: t('An owner of property.', 'जायदाद का स्वामी।'),
  },
  {
    code: 'seat',
    name: t('Seat (chowki)', 'चौकी'),
    place: { Ma: [1] },
    meaning: t('Holds a seat of authority.', 'तख़्त का मालिक।'),
  },
  {
    code: 'chariot',
    name: t('Chariot', 'रथ-गाड़ी'),
    place: { Su: [4] },
    meaning: t('The comfort of good transport.', 'सवारी का सुख।'),
  },
  {
    code: 'scales',
    name: t('Scales', 'तराज़ू'),
    place: { Me: [7, 12], Ve: [7, 12] },
    meaning: t('A trader or agent.', 'व्यापारी या आढ़ती।'),
  },
  {
    code: 'palanquin',
    name: t('Palanquin', 'पालकी'),
    place: { Ju: [9] },
    meaning: t('Much comfort.', 'बहुत आराम।'),
  },
  {
    code: 'eye',
    name: t('Eye', 'आँख'),
    place: { Sa: [11] },
    meaning: t('Wealthy; keep dealings honest.', 'धनी; लेन-देन ईमानदार रखें।'),
  },
  {
    code: 'nose',
    name: t('Nose', 'नाक'),
    place: { Me: [12] },
    meaning: t('A modest trader.', 'मामूली व्यापारी।'),
  },
  {
    code: 'trishul',
    name: t('Trident (trishul)', 'त्रिशूल'),
    place: { Sa: [12] },
    meaning: t('A good life.', 'जीवन अच्छा।'),
  },
  {
    code: 'padma',
    name: t('Lotus (padma)', 'पद्म'),
    place: {},
    meaning: t(
      'Read by count: 1–4 high standing, 5–8 very high, 9 or more a spiritual life.',
      'गिनती से: 1–4 बड़ा मान, 5–8 बहुत ऊँचा, 9 या अधिक तो योगी।',
    ),
  },
  {
    code: 'mace',
    name: t('Mace', 'गदा'),
    place: {},
    meaning: t(
      'Authority; with 2–5, a seat of power; more than 5, deep spiritual knowledge.',
      'हुकूमत; 2–5 हों तो सिंहासन; पाँच से ज़्यादा तो ब्रह्मज्ञानी।',
    ),
  },
];

/** Rahu and Ketu have no lines of their own, only these (AS p62). */
export const LK_PALM_LINES: Record<
  LkPalmLine,
  { text: LkText; place: Partial<Record<GrahaCode, number[]>> }
> = {
  fish: {
    text: t(
      'A fish-shaped line: Rahu in houses 3–6, Ketu in 9–12.',
      'मछली रेखा: राहु खाना 3–6, केतु 9–12 में।',
    ),
    place: { Ra: [3, 4, 5, 6], Ke: [9, 10, 11, 12] },
  },
  crow: {
    text: t(
      'A crow-foot line: Rahu in houses 9–12, Ketu in 3–6.',
      'कौआ रेखा: राहु खाना 9–12, केतु 3–6 में।',
    ),
    place: { Ra: [9, 10, 11, 12], Ke: [3, 4, 5, 6] },
  },
};

export const LK_CORRECTION_VERDICT = {
  fits: (m: number, n: number) =>
    t(
      `Your birth chart already fits your answers best (${m} of ${n}). No change is suggested.`,
      `आपकी जन्म कुंडली आपके जवाबों से सबसे अच्छी मिलती है (${n} में ${m})। कोई बदलाव नहीं सुझाया गया।`,
    ),
  slight: (k: number, mb: number, m0: number, n: number) =>
    t(
      `A chart with the lagna ${moveEn(k)} fits a little better (${mb} vs ${m0} of ${n}). That is not enough to change anything; answer more questions or keep your chart.`,
      `लग्न ${moveHi(k)} करने पर कुंडली थोड़ी बेहतर मिलती है (${n} में ${mb} बनाम ${m0})। यह बदलाव के लिए काफ़ी नहीं; और सवालों के जवाब दें या कुंडली वैसी ही रखें।`,
    ),
  clear: (k: number, mb: number, m0: number, n: number) =>
    t(
      `A chart with the lagna ${moveEn(k)} fits your answers clearly better (${mb} vs ${m0} of ${n}). Check the birth time against your records or with an astrologer; this app does not change your chart. One sign is roughly two hours of birth time.`,
      `लग्न ${moveHi(k)} करने पर कुंडली आपके जवाबों से साफ़ बेहतर मिलती है (${n} में ${mb} बनाम ${m0})। जन्म समय अपने रिकॉर्ड या ज्योतिषी से जाँचें; यह ऐप आपकी कुंडली नहीं बदलता। एक राशि लगभग दो घंटे के जन्म समय के बराबर है।`,
    ),
};

function moveEn(k: number) {
  const n = Math.abs(k);
  return `moved ${n} sign${n > 1 ? 's' : ''} ${k > 0 ? 'later' : 'earlier'}`;
}
function moveHi(k: number) {
  return `${Math.abs(k)} राशि ${k > 0 ? 'आगे' : 'पीछे'}`;
}

export const LK_CORRECTION_NOTES = [
  {
    code: 'cr-method',
    en: 'Lal Kitab checks a chart against the life: try the lagna up to three signs either way and keep the one whose planets match your relatives and things.',
    hi: 'लाल किताब कुंडली को जीवन से मिलाती है: लग्न को तीन राशि तक आगे-पीछे करके देखें और वही रखें जिसके ग्रह आपके रिश्तेदारों और चीज़ों से मेल खाएँ।',
    source: 'AS p58',
  },
  {
    code: 'cr-guide',
    en: 'This is a guide only: the app never changes your birth chart from these answers.',
    hi: 'यह केवल मार्गदर्शन है: इन जवाबों से ऐप आपकी जन्म कुंडली नहीं बदलता।',
    source: '',
  },
  {
    code: 'cr-palm',
    en: 'The book reads these marks on the right palm for men; marks on the right side and front of the body count as good, on the back or left side as weak.',
    hi: 'किताब ये निशान पुरुष की दाईं हथेली पर देखती है; शरीर के दाएँ और सामने के निशान शुभ, पीठ या बाएँ के कमज़ोर।',
    source: 'AS p62',
  },
  {
    code: 'cr-rahu-ketu',
    en: 'With neither line, the book keeps Rahu in 12 and Ketu in 6; that default is not used as evidence here.',
    hi: 'कोई रेखा न हो तो किताब राहु को 12 और केतु को 6 में रखती है; यहाँ इसे सबूत नहीं माना गया।',
    source: 'AS p62',
  },
  {
    code: 'p7-pending',
    en: 'The detailed palm signs for each planet’s house (counts of conch, chakra and lines on the fingers) need a trained palm reader and are not asked here.',
    hi: 'हर ग्रह के खाने की बारीक हस्त निशानियाँ (उँगलियों पर शंख, चक्र और रेखाओं की गिनती) किसी जानकार हस्तरेखा विशेषज्ञ से ही देखी जा सकती हैं; यहाँ नहीं पूछी गईं।',
    source: 'AS p59–61',
  },
];
