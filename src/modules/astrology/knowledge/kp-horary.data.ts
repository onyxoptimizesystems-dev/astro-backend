/**
 * KP horary (number 1–249) questions: for each topic the main cusp whose sub lord decides, the
 * houses that must link in, and the houses that deny it. Same shape as the natal house groups,
 * but read on a horary chart, where the retrograde test also applies (KP5 pp.20, 132, 186).
 * KP only — Tajaka Prashna never reads this. Pages: Part 1 = book pages; Part 5 = book pages;
 * Part 6 = PDF pages (see docs/kp-reading-notes.md).
 *
 * Left out on purpose (product rules): illness and recovery, longevity and death, whether a
 * missing person is alive, betting and lotteries, puberty.
 */
import { KP_HORARY } from '../constants';
import type {
  KpHoraryOptions,
  KpHoraryRelation,
  KpHouseGroup,
  KpSource,
} from '../interfaces/kp.interface';

const KP = (part: number, pages: string): KpSource => ({ book: 'Astro Secrets & KP', part, pages });

/** A horary topic is a house group with no age limit. */
const topic = (g: Omit<KpHouseGroup, 'minAge' | 'supporting'> & { supporting?: number[] }) => ({
  supporting: [],
  minAge: 0,
  ...g,
});

export const KP_HORARY_TOPICS: KpHouseGroup[] = [
  topic({
    matter: 'marriage',
    title: 'Will the marriage happen?',
    titleHi: 'क्या विवाह होगा?',
    cusp: 7,
    favourable: [2, 7, 11],
    supporting: [3, 5],
    negating: [1, 6, 10, 12],
    karaka: null,
    note: 'The 7th sub lord linked to 2, 7 or 11 promises it, even if its star lord shows 6, 8 or 12: the sub lord decides.',
    noteHi:
      'सप्तम उप-स्वामी 2, 7 या 11 से जुड़ा हो तो विवाह होगा, चाहे नक्षत्र-स्वामी 6, 8 या 12 दिखाए: उप-स्वामी निर्णायक है।',
    hints: [
      {
        house: 5,
        text: 'A 5th-house link points to a love marriage.',
        textHi: 'पंचम भाव का संबंध प्रेम विवाह की ओर संकेत करता है।',
      },
    ],
    source: KP(1, '262–265; Part 6 PDF 142–146, 214–215'),
  }),
  topic({
    matter: 'job',
    title: 'Will I get the job?',
    titleHi: 'क्या नौकरी मिलेगी?',
    cusp: 10,
    favourable: [2, 6, 10, 11],
    negating: [1, 5, 9],
    karaka: null,
    note: '2, 6, 10 and 11 give the job; 1, 5 and 9 (the 12th from them) take it away.',
    noteHi: '2, 6, 10, 11 नौकरी देते हैं; 1, 5, 9 (उनसे बारहवें) इसे रोकते हैं।',
    hints: [
      {
        house: 6,
        text: 'A 6th link points to service under someone.',
        textHi: 'षष्ठ भाव का संबंध नौकरी (सेवा) की ओर संकेत करता है।',
      },
      {
        house: 7,
        text: 'A 7th link points to own business or contract work.',
        textHi: 'सप्तम भाव का संबंध स्वयं के व्यवसाय या अनुबंध की ओर संकेत करता है।',
      },
    ],
    source: KP(5, '91–93, 191–192; Part 6 PDF 38, 238–239'),
  }),
  topic({
    matter: 'promotion',
    title: 'Will I get the promotion?',
    titleHi: 'क्या पदोन्नति होगी?',
    cusp: 11,
    favourable: [2, 6, 10, 11],
    negating: [1, 5, 9, 12],
    karaka: null,
    note: 'The 11th sub lord must be direct, not in a retrograde planet’s star, and signify 2, 6, 10 or 11.',
    noteHi: 'एकादश उप-स्वामी मार्गी हो, वक्री ग्रह के नक्षत्र में न हो, और 2, 6, 10 या 11 दर्शाए।',
    hints: [],
    source: KP(5, '186'),
  }),
  topic({
    matter: 'transfer',
    title: 'Will I be transferred?',
    titleHi: 'क्या तबादला होगा?',
    cusp: 10,
    favourable: [3, 10, 12],
    negating: [2, 4, 11],
    karaka: null,
    note: '3, 10 and 12 bring a transfer; a 9 link with them means a distant place.',
    noteHi: '3, 10, 12 तबादला देते हैं; इनके साथ 9 का संबंध दूर स्थान दर्शाता है।',
    hints: [
      {
        house: 9,
        text: 'A 9th link points to a distant posting.',
        textHi: 'नवम भाव का संबंध दूर की नियुक्ति दर्शाता है।',
      },
    ],
    source: KP(5, '37, 109; Part 6 PDF 72, 252, 305'),
  }),
  topic({
    matter: 'business',
    title: 'Will the partnership or deal work?',
    titleHi: 'क्या साझेदारी या सौदा सफल होगा?',
    cusp: 7,
    favourable: [7, 10, 11],
    supporting: [3],
    negating: [6, 12],
    karaka: null,
    note: 'The 7th sub lord linked to 7, 10 and 11 favours the deal; a link to 6 or 12 breaks it.',
    noteHi: 'सप्तम उप-स्वामी 7, 10, 11 से जुड़ा हो तो सौदा सफल; 6 या 12 से संबंध इसे तोड़ता है।',
    hints: [],
    source: KP(6, 'PDF 47, 266'),
  }),
  topic({
    matter: 'money',
    title: 'Will the money come in?',
    titleHi: 'क्या धन आएगा?',
    cusp: 11,
    favourable: [2, 6, 11],
    supporting: [10],
    negating: [5, 8, 12],
    karaka: null,
    note: 'The 11th sub lord signifying 2, 6 or 11 brings the money; 5, 8 and 12 drain it.',
    noteHi: 'एकादश उप-स्वामी 2, 6 या 11 दर्शाए तो धन आता है; 5, 8, 12 इसे घटाते हैं।',
    hints: [],
    source: KP(5, '15–17'),
  }),
  topic({
    matter: 'loan',
    title: 'Will I get the loan?',
    titleHi: 'क्या ऋण मिलेगा?',
    cusp: 6,
    favourable: [2, 6, 11],
    negating: [8, 12],
    karaka: null,
    note: 'The 6th (the lender’s loss) gives the loan; 8 and 12 mean repaying or lending instead.',
    noteHi: 'षष्ठ भाव (ऋणदाता की हानि) ऋण देता है; 8 और 12 चुकाना या उधार देना दर्शाते हैं।',
    hints: [],
    source: KP(5, '18–22, 127'),
  }),
  topic({
    matter: 'property',
    title: 'Will I buy the house or land?',
    titleHi: 'क्या घर या भूमि खरीद पाऊँगा?',
    cusp: 4,
    favourable: [4, 11, 12],
    supporting: [6, 9],
    negating: [3, 10],
    karaka: 'Ma',
    note: 'The 4th sub lord linked to 4, 11 and 12 and to Mars gives the property; for a built house, 6 and 9 help.',
    noteHi:
      'चतुर्थ उप-स्वामी 4, 11, 12 और मंगल से जुड़ा हो तो संपत्ति मिलती है; बने हुए घर के लिए 6 और 9 सहायक।',
    hints: [],
    source: KP(6, 'PDF 62–65, 260–261'),
  }),
  topic({
    matter: 'vehicle',
    title: 'Will I buy the vehicle?',
    titleHi: 'क्या वाहन खरीद पाऊँगा?',
    cusp: 4,
    favourable: [4, 11, 12],
    supporting: [9],
    negating: [3, 10],
    karaka: 'Ve',
    note: 'As for property, with Venus in place of Mars.',
    noteHi: 'संपत्ति की तरह, मंगल के स्थान पर शुक्र।',
    hints: [],
    source: KP(5, '22–24; Part 6 PDF 62–65, 132'),
  }),
  topic({
    matter: 'education',
    title: 'Will I get the admission?',
    titleHi: 'क्या प्रवेश मिलेगा?',
    cusp: 4,
    favourable: [4, 9, 11],
    negating: [3, 8, 12],
    karaka: null,
    note: '4 is study, 9 higher study, 11 success; the 11th sub lord should not be retrograde.',
    noteHi: '4 पढ़ाई, 9 उच्च शिक्षा, 11 सफलता; एकादश उप-स्वामी वक्री न हो।',
    hints: [],
    source: KP(5, '80–89; Part 6 PDF 228–229'),
  }),
  topic({
    matter: 'abroad',
    title: 'Will I go abroad?',
    titleHi: 'क्या विदेश जाऊँगा?',
    cusp: 12,
    favourable: [3, 9, 12],
    negating: [2, 4, 11],
    karaka: null,
    note: 'The 12th sub lord, not in a retrograde planet’s star, signifying 3, 9 or 12 takes you abroad.',
    noteHi: 'द्वादश उप-स्वामी, वक्री ग्रह के नक्षत्र में न हो और 3, 9 या 12 दर्शाए, तो विदेश यात्रा।',
    hints: [],
    source: KP(6, 'PDF 18–19, 79–80, 150'),
  }),
  topic({
    matter: 'child',
    title: 'Will we have a child?',
    titleHi: 'क्या संतान होगी?',
    cusp: 5,
    favourable: [2, 5, 11],
    negating: [1, 4, 10],
    karaka: null,
    note: 'The 5th sub lord linked to 2, 5 and 11, not retrograde and not in a retrograde star, promises a child.',
    noteHi: 'पंचम उप-स्वामी 2, 5, 11 से जुड़ा, मार्गी और वक्री नक्षत्र में न हो, तो संतान का योग।',
    hints: [],
    source: KP(5, '130–134; Part 6 PDF 74–77'),
  }),
  topic({
    matter: 'lawsuit',
    title: 'Will I win the case or appeal?',
    titleHi: 'क्या मुकदमा या अपील जीतूँगा?',
    cusp: 3,
    favourable: [6, 11],
    supporting: [1],
    negating: [5, 12],
    karaka: null,
    note: 'The 3rd sub lord in the star of a planet signifying 6 and 11 wins; 5 and 12 lose.',
    noteHi: 'तृतीय उप-स्वामी 6 और 11 दर्शाने वाले ग्रह के नक्षत्र में हो तो जीत; 5 और 12 हार।',
    hints: [],
    source: KP(6, 'PDF 26–27, 203–206'),
  }),
  topic({
    matter: 'lost-item',
    title: 'Will I get the lost item back?',
    titleHi: 'क्या खोई वस्तु वापस मिलेगी?',
    cusp: 11,
    favourable: [2, 6, 11],
    negating: [5, 8, 12],
    karaka: null,
    note: '2 is the article, 11 its recovery; links to 5, 8 or 12 mean it stays lost.',
    noteHi: '2 वस्तु है, 11 उसकी वापसी; 5, 8 या 12 से संबंध हो तो वस्तु नहीं मिलती।',
    hints: [],
    source: KP(6, 'PDF 163–165'),
  }),
  topic({
    matter: 'return',
    title: 'Will the person come back?',
    titleHi: 'क्या व्यक्ति लौटेगा?',
    cusp: 4,
    favourable: [2, 4, 8, 11],
    negating: [3, 9, 12],
    karaka: null,
    note: 'Leaving is 3, 9, 12 from the person’s house; return is the 12th from those (2, 8, 11) with the 4th (home).',
    noteHi: 'जाना उस व्यक्ति के भाव से 3, 9, 12 है; लौटना उनसे बारहवाँ (2, 8, 11) और चतुर्थ (घर) है।',
    hints: [],
    source: KP(6, 'PDF 87, 197, 201'),
  }),
];

/** Whose question: houses are counted from the house that stands for that person (KP6 PDF 58, 86, 208, 227). */
const REL = KP(6, 'PDF 58, 86, 208, 227');

export const KP_HORARY_RELATIONS: KpHoraryRelation[] = [
  { key: 'self', title: 'Myself', titleHi: 'स्वयं', house: 1, source: REL },
  {
    key: 'younger-sibling',
    title: 'Younger sibling',
    titleHi: 'छोटे भाई-बहन',
    house: 3,
    source: REL,
  },
  { key: 'mother', title: 'Mother', titleHi: 'माता', house: 4, source: REL },
  { key: 'child', title: 'Child', titleHi: 'संतान', house: 5, source: REL },
  { key: 'spouse', title: 'Spouse or partner', titleHi: 'जीवनसाथी या साथी', house: 7, source: REL },
  { key: 'father', title: 'Father', titleHi: 'पिता', house: 9, source: REL },
  {
    key: 'elder-sibling',
    title: 'Elder sibling or friend',
    titleHi: 'बड़े भाई-बहन या मित्र',
    house: 11,
    source: REL,
  },
];

/** What the app's horary screen offers; bundled by the export script. */
export const kpHoraryOptions = (): KpHoraryOptions => ({
  count: KP_HORARY.count,
  topics: KP_HORARY_TOPICS.map(({ matter, title, titleHi, note, noteHi }) => ({
    matter,
    title,
    titleHi,
    note,
    noteHi,
  })),
  relations: KP_HORARY_RELATIONS,
});
