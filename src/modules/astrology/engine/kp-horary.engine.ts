/**
 * KP horary by number (KP1 pp.260–265; KP6 PDF 58, 61–62, 74–75, 148–149):
 *  - the 27 stars split into 9 Vimshottari subs give 243 parts; the 6 subs that cross a sign are
 *    split again, giving 249. The querent's number picks one part and the horary lagna is set at
 *    its start;
 *  - the other cusps are worked out (Placidus) for the moment that lagna rises at the place of
 *    judgement; the grahas are taken for the moment of judgement;
 *  - the Moon should reflect the question (radicality); for another person the houses are counted
 *    from that person's house;
 *  - the main cusp's sub lord decides, as in a natal chart, with the horary retrograde test: a
 *    retrograde sub lord delays, one in a retrograde planet's star fails (KP5 pp.20, 132, 186,
 *    208, 224–225).
 * Pure — no Nest, DB or HTTP. KP only.
 */
import {
  DASHA_ORDER,
  DASHA_TOTAL_YEARS,
  GRAHA_NAMES_HI,
  GRAHAS,
  GrahaCode,
  KP_HORARY,
  NAKSHATRA_SPAN,
  SIGN_LORDS,
  SIGNS,
} from '../constants';
import type {
  KpChart,
  KpHorary,
  KpHoraryPart,
  KpHoraryRelation,
  KpHoraryVerdict,
  KpHouseGroup,
  KpText,
} from '../interfaces/kp.interface';
import { signOf } from './chart.utils';
import { krishnamurtiAyanamsa, norm180, norm360 } from './ephemeris.engine';
import { kpChartFrom, kpGrahaStates, kpLords } from './kp.engine';
import { kpPromise } from './kp-promise.engine';
import { dayLordAt, kpLagna, positions, rulingPlanets } from './kp-ruling.engine';
import { tropicalAscendant, tropicalPlacidusCusps } from './lagna.engine';
import { DAY_MS, zoneDate, zoneTime } from './time.utils';

export interface KpHoraryInput {
  number: number;
  topic: KpHouseGroup;
  relation: KpHoraryRelation;
  utcMs: number;
  latitude: number;
  longitude: number;
  timeZone: string;
  place: { id: string; name: string };
}

const EPS = 1e-9;
/** Degrees past a part's start where the horary lagna is placed (about 0.0004″). */
const INSIDE = 1e-7;
const MINUTE_MS = 60_000;
const round = (x: number) => Math.round(x * 1e6) / 1e6;
const uniq = (xs: number[]) => [...new Set(xs)].sort((a, b) => a - b);
const isNode = (g: GrahaCode) => g === 'Ra' || g === 'Ke';
const name = (g: GrahaCode) => GRAHAS[g].name;
const nameHi = (g: GrahaCode) => GRAHA_NAMES_HI[g];
const list = (hs: number[]) => (hs.length ? hs.join(', ') : '—');

let table: KpHoraryPart[] | null = null;

/** The 249 horary parts in zodiac order, number 1 at 0° Mesha. */
export function kpHoraryTable(): KpHoraryPart[] {
  if (table) return table;
  const out: KpHoraryPart[] = [];
  const push = (start: number, end: number, star: GrahaCode, sub: GrahaCode) =>
    out.push({
      number: out.length + 1,
      start: round(start),
      end: round(end),
      sign: SIGNS[signOf(start + EPS) - 1],
      lords: {
        sign: SIGN_LORDS[signOf(start + EPS) - 1],
        star,
        sub,
        subSub: kpLords(start + INSIDE).subSub,
      },
    });
  for (let nak = 0; nak < 27; nak++) {
    const star = DASHA_ORDER[nak % 9];
    const first = DASHA_ORDER.indexOf(star);
    let start = nak * NAKSHATRA_SPAN;
    for (let k = 0; k < 9; k++) {
      const sub = DASHA_ORDER[(first + k) % 9];
      const end = start + (NAKSHATRA_SPAN * GRAHAS[sub].dashaYears) / DASHA_TOTAL_YEARS;
      const boundary = (Math.floor(start / 30 + EPS) + 1) * 30;
      if (boundary - start > EPS && end - boundary > EPS) {
        push(start, boundary, star, sub);
        push(boundary, end, star, sub);
      } else push(start, end, star, sub);
      start = end;
    }
  }
  table = out;
  return out;
}

/** The part a horary number gives (1–249). */
export function horaryPart(n: number): KpHoraryPart {
  const part = kpHoraryTable()[n - 1];
  if (!part) throw new RangeError(`Horary number must be 1–${KP_HORARY.count}`);
  return part;
}

/**
 * The first moment from `fromMs` (within a day) when the tropical ascendant at the place reaches
 * `target`. The ascendant only moves forward, so look for its gap to the target turning from
 * ahead to behind. Null where that degree never rises (polar latitudes).
 */
export function risingMoment(
  target: number,
  fromMs: number,
  lat: number,
  lon: number,
): number | null {
  const gap = (t: number) => norm180(target - tropicalAscendant(t, lat, lon));
  const step = KP_HORARY.riseStepMinutes * MINUTE_MS;
  let prev = gap(fromMs);
  for (let t = fromMs + step; t <= fromMs + DAY_MS + step; t += step) {
    const cur = gap(t);
    if (prev > 0 && cur <= 0 && prev - cur < 90) {
      let lo = t - step;
      let hi = t;
      for (let i = 0; i < KP_HORARY.riseBisections; i++) {
        const mid = (lo + hi) / 2;
        if (gap(mid) > 0) lo = mid;
        else hi = mid;
      }
      return hi;
    }
    prev = cur;
  }
  return null;
}

/** Counts house `h` from the person's house: the 7th from the 7th is the 1st. */
const rotate = (h: number, from: number) => ((h - 1 + from - 1) % 12) + 1;

/** The topic's houses counted from the person's house. */
function rotated(topic: KpHouseGroup, from: number): KpHouseGroup {
  const r = (hs: number[]) => hs.map((h) => rotate(h, from));
  return {
    ...topic,
    cusp: rotate(topic.cusp, from),
    favourable: r(topic.favourable),
    supporting: r(topic.supporting),
    negating: r(topic.negating),
    hints: topic.hints.map((h) => ({ ...h, house: rotate(h.house, from) })),
  };
}

/** Houses the Moon and its star lord signify among the question's houses. */
function radicality(chart: KpChart, houses: number[]): KpHorary['radical'] {
  const moon = chart.fourFold.find((f) => f.graha === 'Mo')!;
  const links = moon.chain.filter((c) => c.level === 'planet' || c.level === 'star');
  const lords = [...new Set(links.map((c) => c.graha))];
  const hit = uniq(links.flatMap((c) => c.houses).filter((h) => houses.includes(h)));
  const ok = hit.length > 0;
  const via = lords.map(name).join(' and ');
  const viaHi = lords.map(nameHi).join(' और ');
  return {
    ok,
    lords,
    houses: hit,
    text: ok
      ? `The Moon reflects the question: ${via} signify houses ${list(hit)}.`
      : `The Moon does not reflect the question (${via} signify none of houses ${list(houses)}). Ask again later with a fresh number.`,
    textHi: ok
      ? `चंद्र प्रश्न को दर्शाता है: ${viaHi} भाव ${list(hit)} दर्शाते हैं।`
      : `चंद्र प्रश्न को नहीं दर्शाता (${viaHi} भाव ${list(houses)} में से कोई नहीं दर्शाते)। कुछ समय बाद नई संख्या से फिर पूछें।`,
  };
}

const SUMMARY: Record<KpHoraryVerdict, KpText> = {
  yes: {
    text: 'Yes — the chart promises it.',
    textHi: 'हाँ — कुंडली इसका वादा करती है।',
  },
  delayed: {
    text: 'Yes, but with delay or obstacles.',
    textHi: 'हाँ, पर देरी या बाधाओं के साथ।',
  },
  no: {
    text: 'Not at this time — the chart does not support it.',
    textHi: 'अभी नहीं — कुंडली इसका समर्थन नहीं करती।',
  },
  unclear: {
    text: 'The chart is not fit to judge this question now.',
    textHi: 'अभी यह कुंडली इस प्रश्न के लिए उपयुक्त नहीं है।',
  },
};

export const KP_HORARY_NOTES: KpText[] = [
  {
    text: 'Your number fixes the lagna; the other cusps are worked out for where you are, and the planets for this moment.',
    textHi: 'आपकी संख्या लग्न तय करती है; बाकी भाव आपके स्थान के लिए और ग्रह इस क्षण के लिए गिने जाते हैं।',
  },
  {
    text: 'Think of one question, then give the first number from 1 to 249 that comes to mind. Ask each question once.',
    textHi: 'एक प्रश्न सोचें, फिर 1 से 249 तक जो संख्या पहले मन में आए वह दें। हर प्रश्न एक ही बार पूछें।',
  },
  {
    text: 'In horary a retrograde cusp sub lord delays the matter until it turns direct; one in a retrograde planet’s star makes it fall through.',
    textHi:
      'प्रश्न कुंडली में वक्री उप-स्वामी कार्य को मार्गी होने तक टालता है; वक्री ग्रह के नक्षत्र में स्थित उप-स्वामी कार्य को विफल करता है।',
  },
  {
    text: 'Timing comes from the fruitful significators: the Moon for days, the Sun for months, Jupiter for years.',
    textHi: 'समय फलदायी कारकों से: दिनों के लिए चंद्र, महीनों के लिए सूर्य, वर्षों के लिए गुरु।',
  },
];

function verdictOf(
  radical: boolean,
  retro: KpHorary['retrograde'],
  status: KpHorary['promise']['status'],
): KpHoraryVerdict {
  if (!radical) return 'unclear';
  if (retro.star || status === 'not-promised') return 'no';
  if (retro.csl || status === 'mixed') return 'delayed';
  return 'yes';
}

/** A horary chart, or null when the number's lagna never rises at that latitude. */
export function kpHorary(input: KpHoraryInput): KpHorary | null {
  const { utcMs, latitude: lat, longitude: lon } = input;
  const part = horaryPart(input.number);
  const ayanamsa = krishnamurtiAyanamsa(utcMs);
  const rise = risingMoment(norm360(part.start + ayanamsa), utcMs, lat, lon);
  if (rise === null) return null;
  const cusps = tropicalPlacidusCusps(rise, lat, lon).map((c) => norm360(c - ayanamsa));
  // A hair past the edge, so rounding cannot drop the lagna into the previous sub.
  cusps[0] = part.start + INSIDE;
  const states = kpGrahaStates(utcMs);
  const chart = kpChartFrom(
    { profileId: '', name: `Horary ${input.number}` },
    ayanamsa,
    cusps,
    states,
  );

  const group = rotated(input.topic, input.relation.house);
  const promise = kpPromise(chart, group);
  const retroOf = (g: GrahaCode) => !isNode(g) && states.find((s) => s.code === g)!.retrograde;
  const retrograde = { csl: retroOf(promise.cuspSubLord), star: retroOf(promise.starLord) };
  const radical = radicality(chart, uniq([group.cusp, ...group.favourable, ...group.supporting]));
  const verdict = verdictOf(radical.ok, retrograde, promise.status);

  const pos = positions(utcMs);
  const rulingInput = { ...input, place: input.place };
  const rulers = rulingPlanets(
    kpLagna(utcMs, lat, lon),
    pos.get('Mo')!.longitude,
    dayLordAt(utcMs, rulingInput).lord,
    pos,
  );
  const set = rulers.filter((r) => !r.rejected).map((r) => r.graha);
  const signifying = new Set(
    chart.houseSignificators
      .filter((h) => group.favourable.includes(h.house))
      .flatMap((h) => [...h.a, ...h.b, ...h.c, ...h.d]),
  );
  const fruitful = set.filter((g) => signifying.has(g));

  const reasons: KpText[] = [];
  if (input.relation.house !== 1)
    reasons.push({
      text: `Asked for ${input.relation.title.toLowerCase()}: houses are counted from the ${input.relation.house}th, so the main cusp is ${group.cusp}.`,
      textHi: `${input.relation.titleHi} के लिए प्रश्न: भाव ${input.relation.house} से गिने गए, इसलिए मुख्य भाव ${group.cusp} है।`,
    });
  reasons.push({ text: radical.text, textHi: radical.textHi });
  const csl = promise.cuspSubLord;
  if (retrograde.star)
    reasons.push({
      text: `The sub lord ${name(csl)} is in the star of a retrograde planet (${name(promise.starLord)}): the matter falls through.`,
      textHi: `उप-स्वामी ${nameHi(csl)} वक्री ग्रह (${nameHi(promise.starLord)}) के नक्षत्र में है: कार्य विफल होता है।`,
    });
  else if (retrograde.csl)
    reasons.push({
      text: `The sub lord ${name(csl)} is retrograde: expect delay until it turns direct.`,
      textHi: `उप-स्वामी ${nameHi(csl)} वक्री है: मार्गी होने तक देरी।`,
    });
  reasons.push(...promise.reasons, ...promise.hints);
  if (fruitful.length)
    reasons.push({
      text: `Fruitful significators (also Ruling Planets): ${fruitful.map(name).join(', ')}.`,
      textHi: `फलदायी कारक (शासक ग्रह भी): ${fruitful.map(nameHi).join(', ')}।`,
    });

  return {
    number: input.number,
    topic: { matter: input.topic.matter, title: input.topic.title, titleHi: input.topic.titleHi },
    relation: {
      key: input.relation.key,
      title: input.relation.title,
      titleHi: input.relation.titleHi,
      house: input.relation.house,
    },
    at: `${zoneDate(utcMs, input.timeZone)}T${zoneTime(utcMs, input.timeZone)}`,
    timeZone: input.timeZone,
    place: input.place,
    lagna: part,
    chart,
    cusp: group.cusp,
    favourable: group.favourable,
    negating: group.negating,
    radical,
    promise,
    retrograde,
    verdict,
    summary: SUMMARY[verdict].text,
    summaryHi: SUMMARY[verdict].textHi,
    reasons,
    rulers,
    set,
    fruitful,
    notes: KP_HORARY_NOTES,
    source: {
      book: 'Astro Secrets & KP',
      part: 1,
      pages:
        '260–265, 290; Part 5 pp.20, 132, 186, 208, 224–225; Part 6 PDF 58, 61–62, 74–75, 148–149',
    },
  };
}
