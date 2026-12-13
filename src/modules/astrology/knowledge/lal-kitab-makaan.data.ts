/**
 * Lal Kitab makaan (house / dwelling) knowledge for P6. Paraphrased and softened from
 * Arun Sanhita (AS) p64–65, p370–371 and p419–424. Harsh lines (death, widowhood, lineage
 * ending) are softened to cautions; animal gifts are held [S] and not shown.
 * The Vastu module has its own rules; nothing here reads or changes them.
 */
import type { GrahaCode } from '../constants';
import type {
  LkDoorDir,
  LkPlotShapeKind,
  LkSeatDir,
  LkText,
} from '../interfaces/lal-kitab.interface';

const t = (en: string, hi: string): LkText => ({ en, hi });

export type LkDoor = LkDoorDir;
export type LkPlotShape = LkPlotShapeKind;

/* ---------- signs of each planet's house (AS p370–371) ---------- */

export interface LkHouseSign {
  code: string;
  planet: GrahaCode;
  /** Mars has two kinds; its signs say which one. */
  marsKind?: 'nek' | 'bad';
  text: LkText;
}

export const LK_HOUSE_SIGNS: LkHouseSign[] = [
  {
    code: 'ju-corner',
    planet: 'Ju',
    text: t('Courtyard in a corner of the house', 'घर के एक कोने में आँगन'),
  },
  {
    code: 'ju-peepal',
    planet: 'Ju',
    text: t('A peepal tree or a temple nearby', 'पास में पीपल का पेड़ या मंदिर'),
  },
  { code: 'su-east', planet: 'Su', text: t('Main door facing east', 'मुख्य दरवाज़ा पूर्व की ओर') },
  {
    code: 'su-court',
    planet: 'Su',
    text: t('Courtyard in the middle of the house', 'घर के बीच में आँगन'),
  },
  {
    code: 'mo-water',
    planet: 'Mo',
    text: t(
      'A well, hand-pump or flowing water within 24 steps',
      '24 कदम के अंदर कुआँ, नल या बहता पानी',
    ),
  },
  {
    code: 've-beam',
    planet: 'Ve',
    text: t('Roof beams run north–south', 'छत की कड़ियाँ उत्तर–दक्षिण दिशा में'),
  },
  {
    code: 've-raw',
    planet: 'Ve',
    text: t('Some unpaved (kachcha) ground or wall', 'कुछ कच्ची ज़मीन या कच्ची दीवार'),
  },
  { code: 've-lime', planet: 'Ve', text: t('Walls finished in white lime', 'दीवारों पर सफ़ेद चूना') },
  {
    code: 'ma-door',
    planet: 'Ma',
    marsKind: 'nek',
    text: t('Doors on the north–south line', 'दरवाज़े उत्तर–दक्षिण की रेखा पर'),
  },
  {
    code: 'mab-south',
    planet: 'Ma',
    marsKind: 'bad',
    text: t('The only door faces south', 'दरवाज़ा केवल दक्षिण की ओर'),
  },
  {
    code: 'mab-near',
    planet: 'Ma',
    marsKind: 'bad',
    text: t(
      'Heavy tree shade, a sweet-maker’s oven or a cremation ground nearby',
      'घना पेड़ का साया, हलवाई की भट्टी या श्मशान पास में',
    ),
  },
  { code: 'me-open', planet: 'Me', text: t('Open on all sides', 'चारों ओर से खुला') },
  {
    code: 'me-trees',
    planet: 'Me',
    text: t('Broad-leaved trees around the house', 'घर के आसपास चौड़े पत्तों वाले पेड़'),
  },
  { code: 'sa-west', planet: 'Sa', text: t('Main door facing west', 'मुख्य दरवाज़ा पश्चिम की ओर') },
  {
    code: 'sa-dark',
    planet: 'Sa',
    text: t('The last room on the right is dark', 'दाईं ओर का आख़िरी कमरा अँधेरा'),
  },
  {
    code: 'sa-wood',
    planet: 'Sa',
    text: t('An old shisham or kikar wood threshold', 'शीशम या कीकर की पुरानी दहलीज़'),
  },
  {
    code: 'ra-pit',
    planet: 'Ra',
    text: t('A hidden pit on the right at the entrance', 'प्रवेश पर दाईं ओर छिपा गड्ढा'),
  },
  {
    code: 'ra-drain',
    planet: 'Ra',
    text: t('Water drains out under the threshold', 'दहलीज़ के नीचे से पानी निकलता है'),
  },
  {
    code: 'ra-roof',
    planet: 'Ra',
    text: t('The roof has been changed or rebuilt', 'छत बदली या दोबारा बनी है'),
  },
  {
    code: 'ra-smoke',
    planet: 'Ra',
    text: t('A grain-roaster’s oven or a smoky pit nearby', 'पास में भड़भूंजे की भट्टी या धुएँ वाला गड्ढा'),
  },
  {
    code: 'ke-corner',
    planet: 'Ke',
    text: t('A corner house, open on three sides', 'कोने का घर, तीन तरफ़ से खुला'),
  },
];

export const LK_HOUSE_SIGN_SOURCE = 'AS p370–371';

/* ---------- Saturn in the birth chart and building a house (AS p420–421) ---------- */

export const LK_SATURN_BUILDING: Record<number, LkText> = {
  1: t(
    'If Saturn is troubled, building may bring money strain; if Saturn is good and houses 7 and 10 are empty, it gives fine results.',
    'शनि मंदा हो तो मकान बनाना धन की तंगी ला सकता है; शनि उत्तम हो और खाना 7 व 10 खाली हों तो उम्दा फल।',
  ),
  2: t(
    'Let the house be built as it comes — it will be auspicious.',
    'मकान जैसा बने, बनने दें — शुभ ही होगा।',
  ),
  3: t(
    'Keeping three dogs helps the house get built and keeps want away.',
    'तीन कुत्ते पालने से मकान बनेगा और तंगी दूर रहेगी।',
  ),
  4: t(
    'The book cautions that building may weigh on the mother’s side of the family; go carefully and keep Saturn’s remedy.',
    'किताब चेताती है कि मकान बनाना माता के पक्ष पर भारी पड़ सकता है; सावधानी रखें और शनि का उपाय करें।',
  ),
  5: t(
    'A house you build yourself may weigh on the children; if you must build, first give Saturn’s things in charity, and if possible build after age 48.',
    'खुद बनाया मकान संतान पर भारी पड़ सकता है; बनाना ज़रूरी हो तो पहले शनि की चीज़ें दान करें, और हो सके तो 48 की उम्र के बाद बनाएँ।',
  ),
  6: t('Build after age 36, better after 39.', '36 की उम्र के बाद, बेहतर 39 के बाद मकान बनाएँ।'),
  7: t(
    'Many new houses come and are good; if they start to be sold, keeping the oldest house’s threshold brings things back.',
    'नए मकान बहुत मिलेंगे जो शुभ होंगे; यदि बिकने लगें तो सबसे पुराने मकान की दहलीज़ क़ायम रखें, सब वापस मिलेगा।',
  ),
  8: t(
    'The book strongly advises against starting a house; if you must, wait and take advice — Rahu and Ketu decide the result.',
    'किताब मकान शुरू करने से मना करती है; ज़रूरी हो तो रुकें और सलाह लें — फल राहु-केतु की हालत पर होगा।',
  ),
  9: t(
    'Avoid starting a house from your own earnings while a child is expected in the family; the book cautions this weighs on the father.',
    'परिवार में संतान आने वाली हो तब अपनी कमाई से मकान शुरू न करें; किताब कहती है यह पिता पर भारी होता है।',
  ),
  10: t(
    'Saturn keeps providing the means while the house is being built; once it is finished, income may weaken — keep Saturn’s remedy.',
    'मकान बनने तक शनि साधन देता रहेगा; बन जाने पर आमदनी कमज़ोर हो सकती है — शनि का उपाय रखें।',
  ),
  11: t(
    'The house usually comes after age 55; avoid living in a house with a south door.',
    'मकान आमतौर पर 55 की उम्र के बाद बनेगा; दक्षिण दरवाज़े वाले मकान में न रहें।',
  ),
  12: t(
    'Houses build themselves and are blessed; do not stop a house that is being built — let it take shape as it comes.',
    'मकान खुद-ब-खुद बनेंगे और शुभ होंगे; बनते मकान को न रोकें — जैसा बने, बनने दें।',
  ),
};

export const LK_SATURN_BUILDING_NOTE = t(
  'A house shows its effect 3 or 18 years after the foundation is laid.',
  'नींव रखने के 3 या 18 साल बाद मकान अपना असर ज़रूर देता है।',
);

/* ---------- main door (AS p423) ---------- */

export const LK_DOORS: Record<LkDoor, { rank: number; text: LkText; remedy: LkText | null }> = {
  east: {
    rank: 1,
    text: t(
      'Best: good people come and go, and every comfort follows.',
      'सबसे उत्तम: नेक लोगों का आना-जाना और हर सुख।',
    ),
    remedy: null,
  },
  west: { rank: 2, text: t('Second best.', 'दूसरे दर्जे का उत्तम।'), remedy: null },
  north: {
    rank: 3,
    text: t(
      'Good: long journeys, worship and good deeds — its effect is spiritual.',
      'नेक: लंबे सफ़र, पूजा-पाठ और नेक कामों के लिए — असर रूहानी।',
    ),
    remedy: null,
  },
  south: {
    rank: 4,
    text: t(
      'The hardest door; the book links it to illness and losses in the house.',
      'सबसे कठिन दरवाज़ा; किताब इसे बीमारी और धन हानि से जोड़ती है।',
    ),
    remedy: t(
      'Give Mercury’s things in charity at dusk, from time to time.',
      'समय-समय पर कच्ची शाम के वक़्त बुध की चीज़ें दान करें।',
    ),
  },
};

/* ---------- plot corners and shape (AS p421–422) ---------- */

export const LK_CORNERS: Record<number, { good: boolean; text: LkText }> = {
  4: {
    good: true,
    text: t('Best: four corners, each a right angle.', 'सबसे उत्तम: चार कोने, हर कोना 90° का।'),
  },
  8: {
    good: false,
    text: t(
      'Acts like Saturn in house 8: hardship and illness.',
      'शनि खाना 8 जैसा असर: कष्ट और बीमारी।',
    ),
  },
  18: {
    good: false,
    text: t(
      'Jupiter suffers: gold and silver lose their good.',
      'बृहस्पति का फल ख़राब: सोना-चाँदी का सुख घटे।',
    ),
  },
  3: {
    good: false,
    text: t(
      'Troubled Mars: worries among brothers and losses by fire.',
      'मंगल बद: भाई-बंधुओं की परेशानी और आग से नुकसान।',
    ),
  },
  13: {
    good: false,
    text: t(
      'Troubled Mars: worries among brothers and losses by fire.',
      'मंगल बद: भाई-बंधुओं की परेशानी और आग से नुकसान।',
    ),
  },
  5: {
    good: false,
    text: t('Five corners bring worries about the children.', 'पाँच कोने संतान की चिंता देते हैं।'),
  },
};

export const LK_SHAPES: Record<Exclude<LkPlotShape, 'regular'>, LkText> = {
  bulge: t(
    'The middle bulges out like a fish’s belly: the book links it to the family line thinning.',
    'बीच से मछली के पेट जैसा उठा हुआ: किताब इसे वंश घटने से जोड़ती है।',
  ),
  armless: t(
    'A plot with a side cut off is a hard shape for the household.',
    'एक भुजा कटा प्लॉट घर के लिए कठिन आकार है।',
  ),
};

/* ---------- hand-measure formula (AS p422–423) ---------- */

/** Measure each room's inner length and width in the owner's own hand-length (elbow to fingertip). */
export const LK_MEASURE = {
  multiplier: 3,
  minus: 1,
  divisor: 8,
  good: [1, 3, 5, 7],
  source: 'AS p422–423',
} as const;

export const LK_MEASURE_EFFECT: Record<number, LkText> = {
  1: t(
    'Like Jupiter and Sun in house 1: a house that stands like a king among houses.',
    'बृहस्पति-सूर्य खाना 1 जैसा: मकानों में राजा समान ऊँची हैसियत।',
  ),
  2: t(
    'Like Jupiter and Venus in house 6: a hard, lean house; do the remedy of Ketu in 6 or of Jupiter and Venus in 6.',
    'बृहस्पति-शुक्र खाना 6 जैसा: कठिन, तंग मकान; केतु खाना 6 या बृहस्पति-शुक्र खाना 6 का उपाय करें।',
  ),
  3: t(
    'Like Mars and Jupiter in house 3: strong as a lion — good for a men’s sitting room, a shop or business, less so for women and children; if a family lives there, keep yellow flowers in the house.',
    'मंगल-बृहस्पति खाना 3 जैसा: शेर की तरह — बैठक, दुकान या व्यापार के लिए उत्तम, स्त्रियों-बच्चों के लिए कम; परिवार रहे तो घर में पीले फूल रखें।',
  ),
  4: t(
    'Like Moon and Saturn in house 4: hard work with little to show; do the remedy of Moon and Saturn in 4.',
    'चंद्र-शनि खाना 4 जैसा: मेहनत बहुत, फल कम; चंद्र-शनि खाना 4 का उपाय करें।',
  ),
  5: t(
    'Like Sun and Jupiter in house 5: gentle as a cow — comfort for the spouse and children.',
    'सूर्य-बृहस्पति खाना 5 जैसा: गाय समान — जीवनसाथी और बच्चों को सुख।',
  ),
  6: t(
    'Like Sun and Saturn in house 6: unsettled, like a traveller’s pillow; do the remedy of Sun and Saturn in 6.',
    'सूर्य-शनि खाना 6 जैसा: मुसाफ़िर के तकिए जैसा अस्थिर; सूर्य-शनि खाना 6 का उपाय करें।',
  ),
  7: t(
    'Like Moon and Venus in house 7: steady as an elephant — good, and fine for keeping animals.',
    'चंद्र-शुक्र खाना 7 जैसा: हाथी समान — उत्तम, पशुओं के लिए भी अच्छा।',
  ),
  8: t(
    'Like Mars and Saturn in house 8: a hard house; do the remedy of Mars and Saturn in 8.',
    'मंगल-शनि खाना 8 जैसा: कठिन मकान; मंगल-शनि खाना 8 का उपाय करें।',
  ),
};

export const LK_COW_MOUTH = t(
  'A house wide at the back and narrow at the front (cow-mouth) is also good.',
  'पीछे से चौड़ा और आगे से तंग (गऊमुखी) मकान भी अच्छा है।',
);

/* ---------- roof beams (AS p423) ---------- */

export const LK_BEAMS: Record<number, LkText> = {
  1: t('Remainder 1: a royal nature.', 'शेष 1: राजा का स्वभाव।'),
  2: t('Remainder 2: unfavourable.', 'शेष 2: अशुभ।'),
  3: t('Remainder 3: a raj yoga.', 'शेष 3: राजयोग।'),
  0: t('An exact multiple of 4: the book gives no reading.', '4 से पूरा बँटे: किताब में कोई फल नहीं।'),
};

export const LK_BEAM_DIRECTION = t(
  'Beams parallel to the entrance door are good; do not sleep with a beam across your chest.',
  'कड़ियाँ दाखिल के दरवाज़े के समानांतर हों तो अच्छा; सोते समय कड़ी छाती के ऊपर से न गुज़रे।',
);

/* ---------- household practices (AS p399, p419–424) ---------- */

export const LK_MAKAAN_PRACTICES: { text: LkText; source: string }[] = [
  {
    text: t(
      'Sleep with your head to the east; feet to the south or east is not good.',
      'सिर पूर्व की ओर रखकर सोएँ; पैर दक्षिण या पूर्व की ओर अच्छे नहीं।',
    ),
    source: 'AS p423',
  },
  {
    text: t(
      'Fire (kitchen) in the south or south-east; water and worship in the north-east; wealth in the south or south-west; guests in the north-west.',
      'आग (रसोई) दक्षिण या दक्षिण-पूर्व में; पानी और पूजा उत्तर-पूर्व में; धन दक्षिण या दक्षिण-पश्चिम में; मेहमान उत्तर-पश्चिम में।',
    ),
    source: 'AS p423–424',
  },
  {
    text: t(
      'Do not keep an iron safe in the north-east (Moon’s corner).',
      'उत्तर-पूर्व (चंद्र का कोना) में लोहे की तिजोरी न रखें।',
    ),
    source: 'AS p424',
  },
  {
    text: t(
      'Keep the last room on the right dark; no skylight there. Build the new roof before removing the old one.',
      'दाईं ओर का आख़िरी कमरा अँधेरा रखें; उसमें रोशनदान नहीं। पुरानी छत हटाने से पहले नई छत बनाएँ।',
    ),
    source: 'AS p399',
  },
  {
    text: t(
      'Never leave hidden pits empty; keep almonds, dried dates, a coconut or a sweet in them.',
      'छिपे गड्ढे खाली न छोड़ें; उनमें बादाम, छुहारे, नारियल या मिठाई रखें।',
    ),
    source: 'AS p399',
  },
  {
    text: t('Keep a little unpaved (kachcha) ground in the house.', 'घर में थोड़ी कच्ची ज़मीन रखें।'),
    source: 'AS p399',
  },
  {
    text: t(
      'No full idol temple at home; pictures are fine.',
      'घर में मूर्तियों वाला पूरा मंदिर न रखें; तस्वीरें ठीक हैं।',
    ),
    source: 'AS p399',
  },
  {
    text: t(
      'A peepal near the house: serve it and water its roots. A well nearby: pour in a little milk with respect.',
      'घर के पास पीपल हो तो उसकी सेवा करें और जड़ों में पानी डालें। पास में कुआँ हो तो श्रद्धा से थोड़ा दूध डालें।',
    ),
    source: 'AS p424',
  },
  {
    text: t(
      'A kikar tree at home: water it before sunrise every Saturday for 40 days.',
      'घर में कीकर का पेड़ हो तो 40 दिन हर शनिवार सूरज निकलने से पहले पानी डालें।',
    ),
    source: 'AS p424',
  },
  {
    text: t(
      'Before laying the foundation, bury a vessel of Moon’s things (milk, rice, silver) in a water-ringed spot of the plot for 40–43 days; if bad signs come, dig it out and float it in flowing water.',
      'नींव से पहले प्लॉट में पानी का घेरा बनाकर चंद्र की चीज़ों (दूध, चावल, चाँदी) से भरा बर्तन 40–43 दिन दबाएँ; मंदे संकेत आएँ तो निकालकर बहते पानी में बहा दें।',
    ),
    source: 'AS p420',
  },
  {
    text: t(
      'A house built entirely in Pushya nakshatra is the best; give charity when it is finished.',
      'पूरा का पूरा पुष्य नक्षत्र में बना मकान अति उत्तम; पूरा होने पर ख़ैरात करें।',
    ),
    source: 'AS p420',
  },
  {
    text: t(
      'Wind entering straight from a road, or a house at the end of a dead-end lane, is not good for the children.',
      'सड़क से सीधी आती हवा, या बंद गली का आख़िरी मकान, बच्चों के लिए अच्छा नहीं।',
    ),
    source: 'AS p423–424',
  },
];

/* ---------- chart → house (AS p64–65, p419) ---------- */

export const LK_ROOM_NOTE = t(
  'Entering by the main door, planets in houses 1–9 sit on the right side and those in 10–12 on the left. Keep a planet’s things in its own part of the house; keep a troubled planet’s things out of it.',
  'मुख्य दरवाज़े से दाखिल होते समय खाना 1–9 के ग्रह दाईं ओर और 10–12 के बाईं ओर बैठते हैं। ग्रह की चीज़ें उसके हिस्से में रखें; मंदे ग्रह की चीज़ें उस हिस्से में न रखें।',
);

/**
 * Fixed seats of the planets in a home (AS p65 diagrams, repeated on p424), in plan order with
 * north at the top. Checked against the book's own examples: Moon = house 4 = north-east
 * (p424), house 9 = centre and house 5 = east wall (p65).
 */
export const LK_SEATS: {
  dir: LkSeatDir;
  place: LkText;
  ruler: GrahaCode;
  houses: number[];
  suits: LkText | null;
  /** Things the book's room rule allows here even though a hostile planet rules them. */
  allows?: { text: LkText; of: GrahaCode[] };
}[] = [
  {
    dir: 'nw',
    place: t('North-west', 'उत्तर-पश्चिम'),
    ruler: 'Ju',
    houses: [2],
    // The p65 diagram also marks worship here; the owner chose the p423 text (north-east only).
    suits: t('Guests', 'मेहमान'),
  },
  { dir: 'n', place: t('North', 'उत्तर'), ruler: 'Ke', houses: [6], suits: null },
  {
    dir: 'ne',
    place: t('North-east', 'उत्तर-पूर्व'),
    ruler: 'Mo',
    houses: [4],
    suits: t('Water, worship, milk, peace', 'पानी, पूजा-पाठ, दूध, शांति'),
  },
  { dir: 'w', place: t('West', 'पश्चिम'), ruler: 'Sa', houses: [10, 11], suits: null },
  {
    dir: 'c',
    place: t('Centre', 'बीच'),
    ruler: 'Me',
    houses: [9],
    suits: t('Open space', 'खुली जगह'),
  },
  { dir: 'e', place: t('East', 'पूर्व'), ruler: 'Su', houses: [1, 5], suits: null },
  {
    dir: 'sw',
    place: t('South-west', 'दक्षिण-पश्चिम'),
    ruler: 'Ve',
    houses: [7],
    suits: t('Wealth', 'धन'),
    // Owner's decision, 12 Dec 2026: the book names wealth for this corner (AS p424), so gold
    // (Jupiter) and silver (Moon) are allowed despite the enemy rule.
    allows: { text: t('gold and silver', 'सोना-चाँदी'), of: ['Ju', 'Mo'] },
  },
  { dir: 's', place: t('South', 'दक्षिण'), ruler: 'Ma', houses: [3, 8], suits: null },
  {
    dir: 'se',
    place: t('South-east', 'दक्षिण-पूर्व'),
    ruler: 'Ra',
    houses: [12],
    suits: t('Fire', 'आग'),
  },
];

/**
 * Each house's courtyard (sehan) and the planet that judges it (AS p65 table, read column by
 * column). House 9 is judged by troubled Mars, house 12 by Mercury and Rahu together.
 */
export const LK_COURTYARDS: Record<number, { courtyard: number; judges: GrahaCode[] }> = {
  1: { courtyard: 7, judges: ['Ma'] },
  2: { courtyard: 8, judges: ['Mo'] },
  3: { courtyard: 11, judges: ['Su'] },
  4: { courtyard: 10, judges: ['Me'] },
  5: { courtyard: 9, judges: ['Mo'] },
  6: { courtyard: 12, judges: ['Ju'] },
  7: { courtyard: 1, judges: ['Ke'] },
  8: { courtyard: 2, judges: ['Ve'] },
  9: { courtyard: 5, judges: ['Ma'] },
  10: { courtyard: 4, judges: ['Su'] },
  11: { courtyard: 3, judges: ['Sa'] },
  12: { courtyard: 6, judges: ['Me', 'Ra'] },
};
