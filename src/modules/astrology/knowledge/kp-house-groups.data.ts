/**
 * KP house groups per life matter: the main cusp whose sub lord decides the promise, the houses
 * that must link in for the matter to happen, and the houses that deny it. KP only — Lal Kitab
 * and Vedic rules never read this table. Page numbers are book pages of "Astro Secrets &
 * Krishnamurti Padhdhati" Part 1 (see docs/kp-reading-notes.md). Longevity is left out on purpose.
 */
import type { KpHouseGroup } from '../interfaces/kp.interface';

const KP1 = (pages: string) => ({ book: 'Astro Secrets & KP', part: 1, pages });

export const KP_HOUSE_GROUPS: KpHouseGroup[] = [
  {
    matter: 'marriage',
    title: 'Marriage',
    titleHi: 'विवाह',
    cusp: 7,
    favourable: [2, 7, 11],
    supporting: [3],
    negating: [6, 10, 12],
    karaka: null,
    minAge: 18,
    note: '2 family, 7 the bond, 11 lasting fulfilment; 3 helps the talks. 6, 10 and 12 without 2 or 7 deny it.',
    noteHi: '2 परिवार, 7 विवाह-बंधन, 11 स्थायी पूर्ति; 3 बातचीत में सहायक। 2 या 7 के बिना 6, 10, 12 बाधक।',
    hints: [
      {
        house: 5,
        text: 'A 5th-house link points to a love marriage.',
        textHi: 'पंचम भाव का संबंध प्रेम विवाह की ओर संकेत करता है।',
      },
    ],
    source: KP1('164–170, 179–180'),
  },
  {
    matter: 'children',
    title: 'Children',
    titleHi: 'संतान',
    cusp: 5,
    favourable: [2, 5, 11],
    supporting: [],
    negating: [4, 6, 10, 12],
    karaka: null,
    minAge: 20,
    note: 'The 5th sub lord linked to 2, 5 and 11 and not to 4 or 10 promises a child.',
    noteHi: 'पंचम उप-स्वामी 2, 5, 11 से जुड़ा हो और 4 या 10 से नहीं, तो संतान का योग।',
    hints: [],
    source: KP1('147–152'),
  },
  {
    matter: 'job',
    title: 'Job and profession',
    titleHi: 'नौकरी और व्यवसाय',
    cusp: 10,
    favourable: [2, 6, 10, 11],
    supporting: [],
    negating: [5, 8, 12],
    karaka: null,
    minAge: 16,
    note: 'A 6th link points to a paid job, a 7th link to own business. 5, 8 and 12 bring losses in work.',
    noteHi: '6 से संबंध नौकरी, 7 से स्वयं का व्यवसाय दर्शाता है। 5, 8, 12 काम में हानि देते हैं।',
    hints: [
      {
        house: 6,
        text: 'A 6th-house link points to a paid job (service).',
        textHi: 'षष्ठ भाव का संबंध नौकरी की ओर संकेत करता है।',
      },
      {
        house: 7,
        text: 'A 7th-house link points to own business or partnership.',
        textHi: 'सप्तम भाव का संबंध स्वयं के व्यवसाय या साझेदारी की ओर संकेत करता है।',
      },
    ],
    source: KP1('192–194'),
  },
  {
    matter: 'property',
    title: 'House and land',
    titleHi: 'मकान और भूमि',
    cusp: 4,
    favourable: [4, 11, 12],
    supporting: [6, 9],
    negating: [3, 10],
    karaka: 'Ma',
    minAge: 18,
    note: '4, 11 and 12 with a Mars link to build or buy land; 3 with 10 means no purchase.',
    noteHi: 'मंगल के संबंध के साथ 4, 11, 12 से मकान या भूमि; 3 और 10 साथ हों तो खरीद नहीं।',
    hints: [],
    source: KP1('142–143, 191–192'),
  },
  {
    matter: 'foreign',
    title: 'Foreign travel',
    titleHi: 'विदेश यात्रा',
    cusp: 12,
    favourable: [3, 9, 12],
    supporting: [],
    negating: [11],
    karaka: null,
    minAge: 16,
    note: 'The 12th sub lord on 3, 9 and 12 means settling abroad; only the lagna sub lord on them means a short trip.',
    noteHi: 'द्वादश उप-स्वामी 3, 9, 12 पर हो तो विदेश में बसना; केवल लग्न उप-स्वामी हो तो छोटी यात्रा।',
    hints: [],
    source: KP1('112, 201–203, 208–209'),
  },
  {
    matter: 'wealth',
    title: 'Wealth and gains',
    titleHi: 'धन और लाभ',
    cusp: 2,
    favourable: [2, 6, 11],
    supporting: [10],
    negating: [5, 8, 12],
    karaka: null,
    minAge: 16,
    note: '2, 6, 10 and 11 without 5 or 8 bring steady money; only 5, 8 and 12 bring losses.',
    noteHi: '5 या 8 के बिना 2, 6, 10, 11 से स्थिर धन; केवल 5, 8, 12 से हानि।',
    hints: [],
    source: KP1('119–121, 131'),
  },
];
