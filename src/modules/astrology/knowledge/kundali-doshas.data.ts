/**
 * Dosha texts and rules for the Janam Kundali (K1). Manglik, Kaal Sarp, Guru Chandal and Grahan
 * come from later almanac practice rather than a classical verse, so they cite the tradition and
 * say so. Sade Sati follows the gochara (transit) chapter of Phaladeepika.
 * Wording is softened: a dosha is a tendency to work with, never a verdict.
 */
import type { RulesLogic } from 'json-logic-js';
import {
  PHALADEEPIKA_BOOK,
  SOURCE_TO_CONFIRM,
  SOURCE_TO_CONFIRM_HI,
  TRADITION_SOURCE,
} from '../constants';
import type { Dosha } from '../interfaces/kundali.interface';
import type { KundaliSource } from '../interfaces/yoga.interface';

const v = (name: string) => ({ var: name });
const oneOf = (name: string, values: unknown[]) => ({ in: [v(name), values] }) as RulesLogic;

const tradition = (note: string, noteHi: string): KundaliSource => ({
  book: TRADITION_SOURCE,
  note,
  noteHi,
});

export interface DoshaText {
  name: string;
  nameHi: string;
  source: KundaliSource;
}

export const DOSHA_TEXTS: Record<Dosha['code'], DoshaText> = {
  manglik: {
    name: 'Manglik',
    nameHi: 'मांगलिक',
    source: tradition(
      'Kuja dosha as used in marriage matching; not a single classical verse',
      'विवाह मिलान में प्रचलित कुज दोष; कोई एक शास्त्रीय श्लोक नहीं',
    ),
  },
  'kaal-sarp': {
    name: 'Kaal Sarp',
    nameHi: 'कालसर्प',
    source: tradition(
      'A modern almanac yoga; classical texts do not name it',
      'आधुनिक पंचांग परंपरा; शास्त्रीय ग्रंथों में इसका नाम नहीं है',
    ),
  },
  'sade-sati': {
    name: 'Sade Sati',
    nameHi: 'साढ़ेसाती',
    source: {
      book: PHALADEEPIKA_BOOK,
      chapter: 'Ch. 26, Gochara (transits)',
      note: SOURCE_TO_CONFIRM,
      noteHi: SOURCE_TO_CONFIRM_HI,
    },
  },
  'guru-chandal': {
    name: 'Guru Chandal',
    nameHi: 'गुरु चाण्डाल',
    source: tradition(
      'Jupiter with Rahu, as named in almanacs',
      'गुरु और राहु की युति, पंचांग परंपरा अनुसार',
    ),
  },
  grahan: {
    name: 'Grahan',
    nameHi: 'ग्रहण',
    source: tradition(
      'Sun or Moon with Rahu or Ketu, as named in almanacs',
      'सूर्य या चन्द्र की राहु/केतु से युति, पंचांग परंपरा अनुसार',
    ),
  },
};

/** Commonly accepted factors that reduce Manglik dosha (json-logic over the kundali facts). */
export const MANGLIK_REDUCTIONS: {
  code: string;
  condition: RulesLogic;
  text: string;
  textHi: string;
}[] = [
  {
    code: 'MARS-OWN-EXALTED',
    condition: oneOf('g.Ma.dignity', ['own', 'exalted']),
    text: 'Mars is in its own or exaltation sign.',
    textHi: 'मंगल स्वराशि या उच्च राशि में है।',
  },
  {
    code: 'JUPITER-ON-MARS',
    condition: oneOf('g.Ma.houseFromJupiter', [1, 5, 7, 9]),
    text: 'Jupiter is with Mars or aspects it.',
    textHi: 'गुरु मंगल के साथ है या उसे देखता है।',
  },
];

/** Kaal Sarp names by Rahu's house from the lagna (1..12). */
export const KAAL_SARP_TYPES: { name: string; nameHi: string }[] = [
  { name: 'Anant', nameHi: 'अनन्त' },
  { name: 'Kulik', nameHi: 'कुलिक' },
  { name: 'Vasuki', nameHi: 'वासुकि' },
  { name: 'Shankhpal', nameHi: 'शंखपाल' },
  { name: 'Padma', nameHi: 'पद्म' },
  { name: 'Mahapadma', nameHi: 'महापद्म' },
  { name: 'Takshak', nameHi: 'तक्षक' },
  { name: 'Karkotak', nameHi: 'कर्कोटक' },
  { name: 'Shankhachud', nameHi: 'शंखचूड़' },
  { name: 'Ghatak', nameHi: 'घातक' },
  { name: 'Vishdhar', nameHi: 'विषधर' },
  { name: 'Sheshnag', nameHi: 'शेषनाग' },
];

/** Sade Sati phase names by Saturn's house from the Moon. */
export const SADE_SATI_PHASES: Record<number, { en: string; hi: string }> = {
  12: { en: 'rising (first) phase', hi: 'आरोही (प्रथम) चरण' },
  1: { en: 'peak (second) phase', hi: 'शिखर (द्वितीय) चरण' },
  2: { en: 'setting (third) phase', hi: 'अवरोही (तृतीय) चरण' },
  4: { en: 'Dhaiya (Kantaka Shani, 4th)', hi: 'ढैया (कंटक शनि, चतुर्थ)' },
  8: { en: 'Dhaiya (Ashtama Shani, 8th)', hi: 'ढैया (अष्टम शनि)' },
};

/** Saturn houses from the Moon that make each kind of period. */
export const SATURN_PERIOD_HOUSES = {
  'sade-sati': [12, 1, 2],
  dhaiya: [4, 8],
} as const;

/** Shown with any dosha that is present (English, Hindi). */
export const DOSHA_ADVICE = {
  text: 'Doshas show tendencies to work with, not fixed outcomes; many charts have one. Discuss remedies with a qualified astrologer.',
  textHi:
    'दोष प्रवृत्तियाँ दर्शाते हैं, निश्चित परिणाम नहीं; अनेक कुंडलियों में कोई न कोई दोष होता है। उपाय के लिए योग्य ज्योतिषी से परामर्श करें।',
};
