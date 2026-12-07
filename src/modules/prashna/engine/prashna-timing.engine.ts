/**
 * When might it happen. Each classical method gives one estimate (days from the question); a
 * window is shown only when estimates agree. Methods (one function each — add one to TIMING_METHODS):
 *  - PT: degrees left to the exact Ithasala × the lagna-type unit (p.xiv-xv; examples VI, VII, XII);
 *  - Krishneeya (in PT): nakshatras from the lagna to the karyesha × the lagna-type unit;
 *  - PKV T3 (p.221, 245): the Moon reaching the sign the karyesha occupies (only when they apply);
 *  - PKV T1 (p.243-245): the karyesha's time unit × the navamsa it has reached
 *    (disputes: the unit of its navamsa lord × the lagna's navamsa number);
 *  - PKV T4 (p.157, 161-162): the karyesha's period in the 360-day prashna dasha;
 *  - PKV T5 (p.176): the Moon in its Nth navamsa → about N months.
 * Checked against the book's dated outcomes (scripts/prashna-book-examples.ts): requiring the PT
 * estimate in the agreeing set missed VI and IX, where two PKV methods hit the real date, so any
 * agreeing group is accepted — the most methods first, then the tightest.
 * Pure — no Nest, DB or HTTP.
 */
import { DASHA_ORDER, GrahaCode, NAKSHATRA_SPAN, NAVAMSA_SPAN, SIGN_LORDS } from '../../astrology/constants';
import { navamsaOf } from '../../astrology/engine/chart.utils';
import { DAY_MS, zoneDate } from '../../astrology/engine/time.utils';
import { DAYS_PER_MONTH, PLANET_TIME_UNIT_DAYS, PRASHNA_DASHA_DAYS, TIMING } from '../constants';
import { PrashnaChart, PrashnaTiming, TajakaYoga } from '../interfaces/prashna.interface';
import { daysUntilMoonIn } from './moon-transit.engine';
import { signType } from './prashna-chart.engine';

export interface TimingContext {
  chart: PrashnaChart;
  yogas: TajakaYoga[];
  karyesha: GrahaCode;
  categoryId: string;
}

export interface TimingEstimate {
  code: 'PT' | 'KRISHNEEYA' | 'MOON_TRANSIT' | 'TIME_UNIT' | 'PRASHNA_DASHA' | 'MOON_NAVAMSA';
  method: string;
  days: number;
}

type TimingMethod = (t: TimingContext) => TimingEstimate | null;

const nakshatraOf = (lon: number) => Math.floor(lon / NAKSHATRA_SPAN);
/** 1..9: which navamsa of its sign a point has reached. */
const navamsaNumber = (degreeInSign: number) => Math.min(9, Math.floor(degreeInSign / NAVAMSA_SPAN) + 1);
const applyingLink = (yogas: TajakaYoga[]) =>
  yogas.find((y) => (y.code === 'ITHASALA' || y.code === 'POORNA_ITHASALA') && y.orb !== null);

const ptDegrees: TimingMethod = ({ chart, yogas }) => {
  const link = applyingLink(yogas);
  if (!link) return null;
  return {
    code: 'PT',
    method: 'Degrees to the exact aspect (Prasna Tantra)',
    days: Math.max(1, link.orb!) * TIMING.daysPerDegree[signType(chart.ascSign)],
  };
};

const krishneeya: TimingMethod = ({ chart: c, karyesha }) => {
  const nakshatras = (nakshatraOf(c.grahas[karyesha].longitude) - nakshatraOf(c.ascendant) + 27) % 27 || 27;
  return {
    code: 'KRISHNEEYA',
    method: 'Nakshatras from the lagna to the lord of the matter (Krishneeya, in Prasna Tantra)',
    days: nakshatras * TIMING.daysPerNakshatra[signType(c.ascSign)],
  };
};

const moonTransit: TimingMethod = ({ chart: c, yogas, karyesha }) => {
  if (!applyingLink(yogas)) return null;
  const days = daysUntilMoonIn(c.utcMs, c.grahas[karyesha].sign);
  if (days === null) return null;
  return {
    code: 'MOON_TRANSIT',
    method: 'The Moon reaching the sign of the lord of the matter (Prashna Kundali Vichar)',
    days: Math.max(1, days),
  };
};

const timeUnit: TimingMethod = ({ chart: c, karyesha, categoryId }) => {
  const k = c.grahas[karyesha];
  if (categoryId === 'court') {
    const unit = PLANET_TIME_UNIT_DAYS[SIGN_LORDS[navamsaOf(k.longitude) - 1]];
    if (!unit) return null;
    return {
      code: 'TIME_UNIT',
      method: "The planet's unit of time × the lagna's navamsa (Prashna Kundali Vichar, for disputes)",
      days: unit * navamsaNumber(c.ascendant % 30),
    };
  }
  const unit = PLANET_TIME_UNIT_DAYS[karyesha];
  if (!unit) return null;
  return {
    code: 'TIME_UNIT',
    method: "The lord of the matter's unit of time × the navamsa it has reached (Prashna Kundali Vichar)",
    days: unit * navamsaNumber(k.degree),
  };
};

/** Start and end (days from now) of a graha's period in the 360-day prashna dasha. */
export function prashnaDashaPeriod(c: PrashnaChart, lord: GrahaCode): { start: number; end: number } {
  const moon = c.grahas.Mo.longitude;
  const first = DASHA_ORDER[nakshatraOf(moon) % 9];
  const elapsed = (moon % NAKSHATRA_SPAN) / NAKSHATRA_SPAN;
  let t = (1 - elapsed) * PRASHNA_DASHA_DAYS[first];
  if (lord === first) return { start: 0, end: t };
  const i = DASHA_ORDER.indexOf(first);
  for (let k = 1; k < 9; k++) {
    const g = DASHA_ORDER[(i + k) % 9];
    if (g === lord) return { start: t, end: t + PRASHNA_DASHA_DAYS[g] };
    t += PRASHNA_DASHA_DAYS[g];
  }
  return { start: 0, end: t };
}

const prashnaDasha: TimingMethod = ({ chart, karyesha }) => {
  const p = prashnaDashaPeriod(chart, karyesha);
  return {
    code: 'PRASHNA_DASHA',
    method: "The lord of the matter's period in the prashna dasha (Prashna Kundali Vichar)",
    days: Math.max(1, (p.start + p.end) / 2),
  };
};

const moonNavamsa: TimingMethod = ({ chart: c }) => ({
  code: 'MOON_NAVAMSA',
  method: "The Moon's navamsa count — N navamsas, about N months (Prashna Kundali Vichar)",
  days: navamsaNumber(c.grahas.Mo.degree) * DAYS_PER_MONTH,
});

export const TIMING_METHODS: TimingMethod[] = [ptDegrees, krishneeya, moonTransit, timeUnit, prashnaDasha, moonNavamsa];

export function timingEstimates(t: TimingContext): TimingEstimate[] {
  return TIMING_METHODS.map((m) => m(t)).filter((e): e is TimingEstimate => e !== null);
}

const spread = (g: TimingEstimate[]) => g[g.length - 1].days / g[0].days;

/**
 * The largest group of agreeing estimates (ties: the tighter): three or more within
 * TIMING.agreementRatio, or a pair within TIMING.pairRatio.
 */
export function agreeingGroup(est: TimingEstimate[]): TimingEstimate[] | null {
  const sorted = [...est].sort((a, b) => a.days - b.days);
  let best: TimingEstimate[] | null = null;
  for (let i = 0; i < sorted.length; i++) {
    for (let j = i + 1; j < sorted.length; j++) {
      const group = sorted.slice(i, j + 1);
      if (spread(group) > TIMING.agreementRatio) break;
      if (group.length === 2 && spread(group) > TIMING.pairRatio) continue;
      if (!best || group.length > best.length || (group.length === best.length && spread(group) < spread(best))) {
        best = group;
      }
    }
  }
  return best;
}

export function prashnaTiming(t: TimingContext): PrashnaTiming | null {
  const group = agreeingGroup(timingEstimates(t));
  if (!group) return null;
  const c = t.chart;
  const lo = group[0].days;
  const hi = group[group.length - 1].days;
  const from = zoneDate(c.utcMs + Math.round(lo * (1 - TIMING.windowPadding)) * DAY_MS, c.timeZone);
  const to = zoneDate(c.utcMs + Math.max(1, Math.round(hi * (1 + TIMING.windowPadding))) * DAY_MS, c.timeZone);
  const n = group.length;
  const count = n === 2 ? 'Two' : n === 3 ? 'Three' : String(n);
  const countHi = n === 2 ? 'दो' : n === 3 ? 'तीन' : String(n);
  return {
    from,
    to,
    methods: group.map((e) => e.method),
    text: `${count} classical timing methods point to roughly ${from} to ${to}. Treat this as an estimate, not a date.`,
    textHi: `${countHi} शास्त्रीय विधियाँ लगभग ${from} से ${to} के बीच का संकेत देती हैं। इसे अनुमान मानें, निश्चित तिथि नहीं।`,
  };
}
