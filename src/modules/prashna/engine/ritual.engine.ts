/**
 * P5 extras that never change the verdict: the visitor-by-hour line (PKV p.175) and ritual mode,
 * a digital ashtamangala (PKV p.163-167) — three numbers 1–8 for the past, present and future.
 * Ashtamangala is chance by design, so the panel says so. Pure — no Nest, DB or HTTP.
 */
import {
  ASHTAMANGALA_HEAPS,
  ASHTAMANGALA_MAX,
  ASHTAMANGALA_NUMBERS,
  ELEMENT_NAMES,
  GOOD_ELEMENTS,
  HORA_VISITOR,
  KENDRAS,
  PKV_BOOK,
} from '../constants';
import type { Bilingual } from '../constants';
import { CategoryInsight, HoraVisitor, InsightItem, PrashnaChart } from '../interfaces/prashna.interface';
import { item, src } from './insights/insight.utils';
import { GRAHAS } from '../../astrology/constants';

/** Kaal hora (PKV p.175): the hour's lord hints at who may come by; stronger when it sits in an angle. */
export function horaVisitor(c: PrashnaChart): HoraVisitor {
  const who = HORA_VISITOR[c.hora];
  const strong = KENDRAS.includes(c.grahas[c.hora].house);
  const name = GRAHAS[c.hora].name;
  return {
    planet: c.hora,
    text: `You asked in the hour of ${name}. Tradition says ${who.en} may come by soon${strong ? ' — more likely, as ' + name + ' sits in an angle' : ''}.`,
    textHi: `आपने ${name} की होरा में प्रश्न किया। परंपरा के अनुसार जल्द ही ${who.hi} मिलने आ सकते हैं${strong ? ' — इसकी संभावना अधिक है, क्योंकि यह ग्रह केंद्र में है' : ''}।`,
    source: { book: PKV_BOOK, page: 175, chapter: 'Kaal hora' },
  };
}

export const isAshtamangalaNumber = (n: number) => Number.isInteger(n) && n >= 1 && n <= ASHTAMANGALA_MAX;

export type OddEven = 'odd' | 'even' | 'mixed';

/** One heap's row: heap 0..2 (left, middle, right), number 1..8 (PKV p.163-164). */
export function ashtamangalaRow(heap: number, n: number): InsightItem {
  const a = ASHTAMANGALA_NUMBERS[n - 1];
  const el = ELEMENT_NAMES[a.element];
  const good = GOOD_ELEMENTS.includes(a.element);
  return item(
    `ASHTAMANGALA-${heap + 1}`,
    ASHTAMANGALA_HEAPS[heap],
    { en: `${n} · ${GRAHAS[a.planet].name} · ${a.aaya.en}`, hi: `${n} · ${GRAHAS[a.planet].name} · ${a.aaya.hi}` },
    {
      en: `${a.planetMeaning.en[0].toUpperCase()}${a.planetMeaning.en.slice(1)}; ${a.aayaMeaning.en}. ${el.en} element — ${good ? 'favourable' : 'less favourable'}.`,
      hi: `${a.planetMeaning.hi}; ${a.aayaMeaning.hi}। ${el.hi} तत्व — ${good ? 'अनुकूल' : 'कम अनुकूल'}।`,
    },
    src('PKV', 164),
  );
}

export const oddEven = (numbers: number[]): OddEven => {
  const odd = numbers.filter((n) => n % 2 === 1).length;
  return odd === numbers.length ? 'odd' : odd === 0 ? 'even' : 'mixed';
};

const OVERALL: Record<OddEven, Bilingual> = {
  odd: { en: 'All three numbers are odd, which the tradition reads as a good sign.', hi: 'तीनों अंक विषम हैं, जिसे परंपरा शुभ संकेत मानती है।' },
  even: { en: 'All three numbers are even, which the tradition reads as a time for patience.', hi: 'तीनों अंक सम हैं, जिसे परंपरा धैर्य का समय मानती है।' },
  mixed: { en: 'The numbers are mixed, odd and even: a mixed picture.', hi: 'अंक मिले-जुले (विषम और सम) हैं: मिश्रित संकेत।' },
};

/** The panel's closing note for an odd / even / mixed cast. */
export const ashtamangalaNote = (kind: OddEven): Bilingual => ({
  en: `${OVERALL[kind].en} This is a traditional lot-casting from Kerala and chance by design — read it for reflection; it does not change the verdict.`,
  hi: `${OVERALL[kind].hi} यह केरल की पारंपरिक अष्टमंगल विधि है और स्वभाव से संयोग पर आधारित है — इसे चिंतन के लिए पढ़ें; इससे उत्तर नहीं बदलता।`,
});

export const ASHTAMANGALA_TITLE: Bilingual = { en: 'Ritual mode (ashtamangala)', hi: 'अष्टमंगल' };

/** Three numbers (left, middle, right heap) → one row each, and an overall line. */
export function ashtamangala(numbers: number[] | undefined): CategoryInsight | null {
  if (!numbers || numbers.length !== 3 || !numbers.every(isAshtamangalaNumber)) return null;
  const note = ashtamangalaNote(oddEven(numbers));
  return {
    title: ASHTAMANGALA_TITLE.en,
    titleHi: ASHTAMANGALA_TITLE.hi,
    items: numbers.map((n, i) => ashtamangalaRow(i, n)),
    note: note.en,
    noteHi: note.hi,
  };
}
