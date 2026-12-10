/**
 * Remedies (K4). Behaviour is data:
 *   - GRAHA_REMEDIES: a full bilingual set per graha — beej mantra (Devanagari + transliteration,
 *     traditional japa count), daan (items, day), fasting day, simple practices, and a gemstone
 *     kept apart as optional with a caution;
 *   - REMEDY_LINKS: json-logic rules over each graha's facts that attach a graha's remedies to a
 *     dosha, a weak graha or a weak running dasha lord, each with its "because …" sentence;
 *   - GEMSTONE_RULE: when a gemstone may be mentioned at all (never for a 6th/8th/12th lord or a node).
 * Product rules: no fear wording, no promised results, no paid puja, no medical advice.
 * Lal Kitab remedies are not here (separate sub-module).
 */
import { BPHS_BOOK, TRADITION_SOURCE } from '../constants';
import type { BiText, GrahaCode } from '../constants';
import type { KundaliSource } from '../interfaces/yoga.interface';

const PROVISIONAL_NOTE = 'Provisional: chapter, verse and page to confirm in expert review';
const PROVISIONAL_NOTE_HI = 'अस्थायी: अध्याय, श्लोक और पृष्ठ की पुष्टि विशेषज्ञ समीक्षा में शेष';

export const REMEDY_SOURCES: Record<'mantra' | 'daan' | 'practice' | 'gemstone', KundaliSource> = {
  mantra: {
    book: TRADITION_SOURCE,
    chapter: 'Graha shanti practice: beej mantras and japa counts',
    note: PROVISIONAL_NOTE,
    noteHi: PROVISIONAL_NOTE_HI,
  },
  daan: {
    book: BPHS_BOOK,
    chapter: 'Graha shanti — remedial measures for the grahas (chapter numbers to confirm)',
    note: PROVISIONAL_NOTE,
    noteHi: PROVISIONAL_NOTE_HI,
  },
  practice: {
    book: TRADITION_SOURCE,
    chapter: 'Devotional and service practices for the grahas',
    note: PROVISIONAL_NOTE,
    noteHi: PROVISIONAL_NOTE_HI,
  },
  gemstone: {
    book: TRADITION_SOURCE,
    chapter: 'Ratna (gemstone) practice',
    note: PROVISIONAL_NOTE,
    noteHi: PROVISIONAL_NOTE_HI,
  },
};

export interface GrahaRemedySet {
  mantra: { deva: string; latin: string; count: number };
  /** What to give, and on which day. */
  daan: BiText;
  fast: BiText;
  practices: BiText[];
  gemstone: { name: BiText; how: BiText };
}

export const GRAHA_REMEDIES: Record<GrahaCode, GrahaRemedySet> = {
  Su: {
    mantra: {
      deva: 'ॐ ह्रां ह्रीं ह्रौं सः सूर्याय नमः',
      latin: 'Om Hrām Hrīm Hraum Saḥ Sūryāya Namaḥ',
      count: 7000,
    },
    daan: {
      en: 'Give wheat, jaggery or a red cloth on a Sunday.',
      hi: 'रविवार को गेहूँ, गुड़ या लाल वस्त्र का दान करें।',
    },
    fast: {
      en: 'A simple fast or one meal on Sundays.',
      hi: 'रविवार को साधारण व्रत या एक समय भोजन।',
    },
    practices: [
      {
        en: 'Offer water to the rising Sun (Surya arghya).',
        hi: 'उगते सूर्य को जल अर्पित करें (सूर्य अर्घ्य)।',
      },
      { en: 'Respect your father and elders.', hi: 'पिता और बड़ों का सम्मान करें।' },
    ],
    gemstone: {
      name: { en: 'Ruby (Manik)', hi: 'माणिक्य' },
      how: {
        en: 'Ring finger, in gold or copper, on a Sunday morning.',
        hi: 'अनामिका में, सोने या ताँबे में, रविवार सुबह।',
      },
    },
  },
  Mo: {
    mantra: {
      deva: 'ॐ श्रां श्रीं श्रौं सः चन्द्रमसे नमः',
      latin: 'Om Shrām Shrīm Shraum Saḥ Chandramase Namaḥ',
      count: 11000,
    },
    daan: {
      en: 'Give rice, milk or a white cloth on a Monday.',
      hi: 'सोमवार को चावल, दूध या सफ़ेद वस्त्र का दान करें।',
    },
    fast: { en: 'A light fast on Mondays.', hi: 'सोमवार को हल्का व्रत।' },
    practices: [
      { en: 'Worship Shiva on Mondays.', hi: 'सोमवार को शिव पूजा करें।' },
      {
        en: 'Respect your mother; keep a calm evening routine.',
        hi: 'माता का सम्मान करें; शाम की दिनचर्या शांत रखें।',
      },
    ],
    gemstone: {
      name: { en: 'Pearl (Moti)', hi: 'मोती' },
      how: {
        en: 'Little finger, in silver, on a Monday evening.',
        hi: 'कनिष्ठिका में, चाँदी में, सोमवार संध्या।',
      },
    },
  },
  Ma: {
    mantra: {
      deva: 'ॐ क्रां क्रीं क्रौं सः भौमाय नमः',
      latin: 'Om Krām Krīm Kraum Saḥ Bhaumāya Namaḥ',
      count: 10000,
    },
    daan: {
      en: 'Give red lentils (masoor), jaggery or a red cloth on a Tuesday.',
      hi: 'मंगलवार को मसूर दाल, गुड़ या लाल वस्त्र का दान करें।',
    },
    fast: { en: 'A simple fast on Tuesdays.', hi: 'मंगलवार को साधारण व्रत।' },
    practices: [
      { en: 'Recite the Hanuman Chalisa on Tuesdays.', hi: 'मंगलवार को हनुमान चालीसा का पाठ करें।' },
      {
        en: 'Put energy into regular exercise; help your siblings.',
        hi: 'ऊर्जा नियमित व्यायाम में लगाएँ; भाई-बहनों की सहायता करें।',
      },
    ],
    gemstone: {
      name: { en: 'Red coral (Moonga)', hi: 'मूँगा' },
      how: {
        en: 'Ring finger, in copper or gold, on a Tuesday morning.',
        hi: 'अनामिका में, ताँबे या सोने में, मंगलवार सुबह।',
      },
    },
  },
  Me: {
    mantra: {
      deva: 'ॐ ब्रां ब्रीं ब्रौं सः बुधाय नमः',
      latin: 'Om Brām Brīm Braum Saḥ Budhāya Namaḥ',
      count: 9000,
    },
    daan: {
      en: 'Give green moong, green vegetables or a green cloth on a Wednesday.',
      hi: 'बुधवार को हरी मूँग, हरी सब्ज़ी या हरा वस्त्र दान करें।',
    },
    fast: { en: 'A light fast on Wednesdays.', hi: 'बुधवार को हल्का व्रत।' },
    practices: [
      {
        en: 'Recite the Vishnu Sahasranama or worship Ganesha on Wednesdays.',
        hi: 'बुधवार को विष्णु सहस्रनाम का पाठ या गणेश पूजा करें।',
      },
      {
        en: 'Feed green fodder to cows; keep up reading and learning.',
        hi: 'गायों को हरा चारा दें; पढ़ना और सीखना जारी रखें।',
      },
    ],
    gemstone: {
      name: { en: 'Emerald (Panna)', hi: 'पन्ना' },
      how: {
        en: 'Little finger, in gold, on a Wednesday morning.',
        hi: 'कनिष्ठिका में, सोने में, बुधवार सुबह।',
      },
    },
  },
  Ju: {
    mantra: {
      deva: 'ॐ ग्रां ग्रीं ग्रौं सः गुरवे नमः',
      latin: 'Om Grām Grīm Graum Saḥ Gurave Namaḥ',
      count: 19000,
    },
    daan: {
      en: 'Give chana dal, turmeric, bananas or a yellow cloth on a Thursday.',
      hi: 'गुरुवार को चने की दाल, हल्दी, केले या पीला वस्त्र दान करें।',
    },
    fast: { en: 'A simple fast on Thursdays.', hi: 'गुरुवार को साधारण व्रत।' },
    practices: [
      {
        en: 'Respect teachers and elders; worship Vishnu on Thursdays.',
        hi: 'गुरु और बड़ों का सम्मान करें; गुरुवार को विष्णु पूजा करें।',
      },
      {
        en: 'Share knowledge: teach, or give books to students.',
        hi: 'ज्ञान बाँटें: पढ़ाएँ, या विद्यार्थियों को पुस्तकें दें।',
      },
    ],
    gemstone: {
      name: { en: 'Yellow sapphire (Pukhraj)', hi: 'पुखराज' },
      how: {
        en: 'Index finger, in gold, on a Thursday morning.',
        hi: 'तर्जनी में, सोने में, गुरुवार सुबह।',
      },
    },
  },
  Ve: {
    mantra: {
      deva: 'ॐ द्रां द्रीं द्रौं सः शुक्राय नमः',
      latin: 'Om Drām Drīm Draum Saḥ Shukrāya Namaḥ',
      count: 16000,
    },
    daan: {
      en: 'Give rice, curd, white sweets or a white cloth on a Friday.',
      hi: 'शुक्रवार को चावल, दही, सफ़ेद मिठाई या सफ़ेद वस्त्र दान करें।',
    },
    fast: { en: 'A light fast on Fridays.', hi: 'शुक्रवार को हल्का व्रत।' },
    practices: [
      { en: 'Worship Lakshmi on Fridays.', hi: 'शुक्रवार को लक्ष्मी पूजा करें।' },
      {
        en: 'Respect women; keep your home clean and pleasant; enjoy music or art.',
        hi: 'महिलाओं का सम्मान करें; घर स्वच्छ और सुंदर रखें; संगीत या कला का आनंद लें।',
      },
    ],
    gemstone: {
      name: { en: 'Diamond (Heera) or white sapphire', hi: 'हीरा या सफ़ेद पुखराज' },
      how: {
        en: 'Middle or ring finger, in silver or platinum, on a Friday morning.',
        hi: 'मध्यमा या अनामिका में, चाँदी या प्लैटिनम में, शुक्रवार सुबह।',
      },
    },
  },
  Sa: {
    mantra: {
      deva: 'ॐ प्रां प्रीं प्रौं सः शनैश्चराय नमः',
      latin: 'Om Prām Prīm Praum Saḥ Shanaishcharāya Namaḥ',
      count: 23000,
    },
    daan: {
      en: 'Give black sesame, mustard oil, black urad or warm clothes on a Saturday.',
      hi: 'शनिवार को काले तिल, सरसों का तेल, काली उड़द या गर्म वस्त्र दान करें।',
    },
    fast: { en: 'A simple fast on Saturdays.', hi: 'शनिवार को साधारण व्रत।' },
    practices: [
      {
        en: 'Serve the elderly and working people; be fair and patient with them.',
        hi: 'वृद्धों और श्रमिकों की सेवा करें; उनके प्रति न्यायपूर्ण और धैर्यवान रहें।',
      },
      {
        en: 'Light a sesame-oil lamp on Saturday evenings and recite the Hanuman Chalisa.',
        hi: 'शनिवार संध्या तिल के तेल का दीपक जलाएँ और हनुमान चालीसा पढ़ें।',
      },
    ],
    gemstone: {
      name: { en: 'Blue sapphire (Neelam)', hi: 'नीलम' },
      how: {
        en: 'Middle finger, in silver, on a Saturday — only after a trial period checked by an astrologer.',
        hi: 'मध्यमा में, चाँदी में, शनिवार — केवल ज्योतिषी द्वारा परखे गए परीक्षण-काल के बाद।',
      },
    },
  },
  Ra: {
    mantra: {
      deva: 'ॐ भ्रां भ्रीं भ्रौं सः राहवे नमः',
      latin: 'Om Bhrām Bhrīm Bhraum Saḥ Rāhave Namaḥ',
      count: 18000,
    },
    daan: {
      en: 'Give a blanket, black sesame or urad on a Saturday.',
      hi: 'शनिवार को कंबल, काले तिल या उड़द का दान करें।',
    },
    fast: { en: 'A simple fast on Saturdays.', hi: 'शनिवार को साधारण व्रत।' },
    practices: [
      { en: 'Worship Durga; recite the Durga Chalisa.', hi: 'दुर्गा पूजा करें; दुर्गा चालीसा का पाठ करें।' },
      {
        en: 'Keep to honesty and a clean, steady routine; avoid intoxicants.',
        hi: 'ईमानदारी और स्वच्छ, स्थिर दिनचर्या रखें; नशे से दूर रहें।',
      },
    ],
    gemstone: {
      name: { en: 'Hessonite (Gomed)', hi: 'गोमेद' },
      how: { en: 'Middle finger, in silver, on a Saturday.', hi: 'मध्यमा में, चाँदी में, शनिवार।' },
    },
  },
  Ke: {
    mantra: {
      deva: 'ॐ स्रां स्रीं स्रौं सः केतवे नमः',
      latin: 'Om Srām Srīm Sraum Saḥ Ketave Namaḥ',
      count: 17000,
    },
    daan: {
      en: 'Give a multicoloured blanket or sesame on a Tuesday or Saturday.',
      hi: 'मंगलवार या शनिवार को रंग-बिरंगा कंबल या तिल दान करें।',
    },
    fast: { en: 'A simple fast on Tuesdays.', hi: 'मंगलवार को साधारण व्रत।' },
    practices: [
      { en: 'Worship Ganesha before new work.', hi: 'नए काम से पहले गणेश पूजा करें।' },
      {
        en: 'Feed stray dogs; give to spiritual or charitable causes.',
        hi: 'आवारा कुत्तों को भोजन दें; आध्यात्मिक या परोपकारी कार्यों में दान करें।',
      },
    ],
    gemstone: {
      name: { en: "Cat's eye (Lehsunia)", hi: 'लहसुनिया' },
      how: {
        en: 'Middle or little finger, in silver, on a Tuesday.',
        hi: 'मध्यमा या कनिष्ठिका में, चाँदी में, मंगलवार।',
      },
    },
  },
};

/** Mantra instructions shared by every graha. {count} = traditional japa total. */
export const MANTRA_HOW: BiText = {
  en: 'Traditionally {count} repetitions over about 40 days; 108 a day (one mala) is a simple daily practice.',
  hi: 'परंपरा में लगभग 40 दिनों में {count} जप; प्रतिदिन 108 (एक माला) सरल दैनिक साधना है।',
};

/** When a gemstone may be mentioned. Anything else gets the matching `not…` sentence instead. */
export const GEMSTONE_RULE = {
  /** Lords of these houses may be strengthened with a stone… */
  allowedLordOf: [1, 5, 9],
  /** …but never a lord of these, even if it also rules a trikona. */
  neverLordOf: [6, 8, 12],
  neverGrahas: ['Ra', 'Ke'] as GrahaCode[],
  /** A stone strengthens a graha: only for a weak graha or weak dasha lord, never to calm a dosha. */
  onlyForKinds: ['weak', 'dasha'] as ('dosha' | 'weak' | 'dasha')[],
  caution: {
    en: 'Optional. Consult a qualified astrologer before wearing any gemstone; never wear one for a malefic or badly placed lord without checking the full chart.',
    hi: 'वैकल्पिक। कोई भी रत्न पहनने से पहले योग्य ज्योतिषी से परामर्श करें; पूरी कुंडली जाँचे बिना किसी पाप या कमज़ोर स्थित स्वामी का रत्न कभी न पहनें।',
  },
  notDusthanaLord: {
    en: 'No gemstone suggested: {graha} rules house {houses} (6th, 8th or 12th).',
    hi: 'रत्न का सुझाव नहीं: {grahaHi} भाव {houses} (षष्ठ, अष्टम या द्वादश) के स्वामी हैं।',
  },
  notNode: {
    en: 'No gemstone suggested for {graha}: nodes need a full consultation first.',
    hi: '{grahaHi} के लिए रत्न का सुझाव नहीं: छाया ग्रहों के लिए पहले पूरा परामर्श आवश्यक है।',
  },
  notForDosha: {
    en: 'No gemstone suggested: a gemstone strengthens {graha}, while this remedy is to calm a dosha; the mantra and daan suit better.',
    hi: 'रत्न का सुझाव नहीं: रत्न {grahaHi} को बल देता है, जबकि यह उपाय दोष शांत करने के लिए है; मंत्र और दान अधिक उपयुक्त हैं।',
  },
  notTrikonaLord: {
    en: 'No gemstone suggested: {graha} does not rule the 1st, 5th or 9th house; the mantra and daan are enough.',
    hi: 'रत्न का सुझाव नहीं: {grahaHi} प्रथम, पंचम या नवम भाव के स्वामी नहीं हैं; मंत्र और दान पर्याप्त हैं।',
  },
};

/** A graha is weak (for the dasha-lord links) when this holds on its facts. */
export const WEAK_WHEN: Record<string, unknown> = {
  or: [
    { and: [{ '!=': [{ var: 'shadbala' }, null] }, { '<': [{ var: 'shadbala' }, 1] }] },
    { and: [{ '==': [{ var: 'dignity' }, 'debilitated'] }, { '!': { var: 'neechaBhanga' } }] },
    { and: [{ var: 'combust' }, { '!=': [{ var: 'code' }, 'Su'] }] },
  ],
};

/** Statuses that count as a dosha being active for remedies. */
const ACTIVE = ['present', 'mild', 'reduced'];
const doshaOn = (code: string) => ({ in: [{ var: `doshas.${code}` }, ACTIVE] });

export interface RemedyLink {
  code: string;
  kind: 'dosha' | 'weak' | 'dasha';
  /** json-logic over one graha's remedy facts (see engine/remedy.engine.ts). */
  when: Record<string, unknown>;
  because: BiText;
  /** Extra practices that belong to this reason (e.g. a dosha), with their own source. */
  practices?: BiText[];
}

export const REMEDY_LINKS: RemedyLink[] = [
  {
    code: 'manglik',
    kind: 'dosha',
    when: { and: [{ '==': [{ var: 'code' }, 'Ma'] }, doshaOn('manglik')] },
    because: {
      en: 'because Manglik dosha shows in the chart ({status}).',
      hi: 'क्योंकि कुंडली में मांगलिक दोष है ({statusHi})।',
    },
    practices: [
      {
        en: 'For Manglik: recite the Hanuman Chalisa on Tuesdays; before marriage, compare both charts with an astrologer.',
        hi: 'मांगलिक के लिए: मंगलवार को हनुमान चालीसा पढ़ें; विवाह से पहले दोनों कुंडलियों का मिलान ज्योतिषी से कराएँ।',
      },
    ],
  },
  {
    code: 'kaal-sarp',
    kind: 'dosha',
    when: { and: [{ in: [{ var: 'code' }, ['Ra', 'Ke']] }, doshaOn('kaal-sarp')] },
    because: {
      en: 'because all grahas sit on one side of Rahu and Ketu (Kaal Sarp, {status}).',
      hi: 'क्योंकि सभी ग्रह राहु-केतु के एक ओर हैं (काल सर्प, {statusHi})।',
    },
    practices: [
      {
        en: 'For Kaal Sarp: worship Shiva and chant "Om Namah Shivaya" on Mondays.',
        hi: 'काल सर्प के लिए: सोमवार को शिव पूजा करें और "ॐ नमः शिवाय" का जप करें।',
      },
    ],
  },
  {
    code: 'sade-sati',
    kind: 'dosha',
    when: { and: [{ '==': [{ var: 'code' }, 'Sa'] }, doshaOn('sade-sati')] },
    because: {
      en: 'because Saturn is now passing a sensitive point from your Moon sign (Sade Sati or Dhaiya).',
      hi: 'क्योंकि शनि अभी आपकी चन्द्र राशि से संवेदनशील स्थान पर गोचर कर रहे हैं (साढ़े साती या ढैया)।',
    },
    practices: [
      {
        en: 'During this Saturn period: keep steady routines, serve the elderly, and light a sesame-oil lamp on Saturdays.',
        hi: 'इस शनि काल में: दिनचर्या स्थिर रखें, वृद्धों की सेवा करें, और शनिवार को तिल के तेल का दीपक जलाएँ।',
      },
    ],
  },
  {
    code: 'guru-chandal',
    kind: 'dosha',
    when: { and: [{ in: [{ var: 'code' }, ['Ju', 'Ra']] }, doshaOn('guru-chandal')] },
    because: {
      en: 'because Jupiter and Rahu sit together (Guru Chandal).',
      hi: 'क्योंकि गुरु और राहु एक साथ हैं (गुरु चांडाल)।',
    },
    practices: [
      {
        en: 'For Guru Chandal: respect teachers and traditions; recite the Vishnu Sahasranama on Thursdays.',
        hi: 'गुरु चांडाल के लिए: गुरुजनों और परंपराओं का सम्मान करें; गुरुवार को विष्णु सहस्रनाम पढ़ें।',
      },
    ],
  },
  {
    code: 'grahan',
    kind: 'dosha',
    when: { and: [{ var: 'inGrahan' }, doshaOn('grahan')] },
    because: {
      en: 'because the Sun or Moon sits with Rahu or Ketu (Grahan).',
      hi: 'क्योंकि सूर्य या चन्द्र राहु या केतु के साथ हैं (ग्रहण)।',
    },
    practices: [
      {
        en: 'For Grahan: offer water to the rising Sun (Sun) or worship Shiva on Mondays (Moon).',
        hi: 'ग्रहण के लिए: उगते सूर्य को जल दें (सूर्य) या सोमवार को शिव पूजा करें (चन्द्र)।',
      },
    ],
  },
  {
    code: 'low-shadbala',
    kind: 'weak',
    when: { and: [{ '!=': [{ var: 'shadbala' }, null] }, { '<': [{ var: 'shadbala' }, 1] }] },
    because: {
      en: 'because {graha} has less Shad Bala than required ({shadbala}×).',
      hi: 'क्योंकि {grahaHi} का षड्बल आवश्यक से कम है ({shadbala} गुना)।',
    },
  },
  {
    code: 'debilitated',
    kind: 'weak',
    when: {
      and: [{ '==': [{ var: 'dignity' }, 'debilitated'] }, { '!': { var: 'neechaBhanga' } }],
    },
    because: {
      en: 'because {graha} is debilitated without cancellation.',
      hi: 'क्योंकि {grahaHi} नीच के हैं और नीच भंग नहीं है।',
    },
  },
  {
    code: 'combust',
    kind: 'weak',
    when: { and: [{ var: 'combust' }, { '!=': [{ var: 'code' }, 'Su'] }] },
    because: {
      en: 'because {graha} is combust (very close to the Sun).',
      hi: 'क्योंकि {grahaHi} अस्त हैं (सूर्य के बहुत निकट)।',
    },
  },
  {
    code: 'weak-maha-lord',
    kind: 'dasha',
    when: { and: [{ var: 'isMaha' }, { var: 'weak' }] },
    because: {
      en: 'because {graha} runs the current mahadasha and is weak in the chart.',
      hi: 'क्योंकि {grahaHi} की महादशा चल रही है और वे कुंडली में निर्बल हैं।',
    },
  },
  {
    code: 'weak-antar-lord',
    kind: 'dasha',
    when: { and: [{ var: 'isAntar' }, { '!': { var: 'isMaha' } }, { var: 'weak' }] },
    because: {
      en: 'because {graha} runs the current antardasha and is weak in the chart.',
      hi: 'क्योंकि {grahaHi} की अन्तर्दशा चल रही है और वे कुंडली में निर्बल हैं।',
    },
  },
];

/** Shown when no reason links any graha: a light general practice. */
export const GENERAL_PRACTICE: BiText[] = [
  {
    en: 'No specific remedy is indicated. A daily prayer or meditation, kindness and steady effort are always good support.',
    hi: 'कोई विशेष उपाय संकेतित नहीं है। प्रतिदिन प्रार्थना या ध्यान, दया और निरंतर प्रयास सदा सहायक हैं।',
  },
];

export const REMEDY_DISCLAIMER: BiText = {
  en: 'Remedies are traditional spiritual practices, offered as optional support. They do not replace medical, legal or financial advice, and no result is guaranteed. No paid puja is needed: sincere personal practice is enough.',
  hi: 'उपाय पारंपरिक आध्यात्मिक साधनाएँ हैं, जो वैकल्पिक सहायता के रूप में दिए गए हैं। ये चिकित्सा, कानूनी या आर्थिक सलाह का स्थान नहीं लेते, और किसी परिणाम की गारंटी नहीं है। किसी सशुल्क पूजा की आवश्यकता नहीं: सच्ची व्यक्तिगत साधना पर्याप्त है।',
};

/** Status words for the {status}/{statusHi} placeholders. */
export const REMEDY_STATUS_WORDS: Record<string, BiText> = {
  present: { en: 'present', hi: 'उपस्थित' },
  mild: { en: 'mild', hi: 'हल्का' },
  reduced: { en: 'reduced', hi: 'कम' },
  absent: { en: 'absent', hi: 'नहीं' },
};
