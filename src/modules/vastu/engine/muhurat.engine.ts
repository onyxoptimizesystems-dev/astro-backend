/**
 * Pure Muhurat scoring: applies one activity's rule data to a day's panchang.
 * No Nest, DB or HTTP — the rule lists live in knowledge/muhurat-rules.data.ts.
 */
import {
  AMAVASYA,
  LUNAR_MONTHS,
  NAKSHATRAS,
  PAKSHAS,
  RASHIS,
  TITHIS,
  VARAS,
  YOGAS,
} from '../constants/panchang.constant';
import type {
  MuhuratCheck,
  MuhuratCheckStatus,
  MuhuratDay,
  MuhuratPanchang,
  MuhuratVerdict,
} from '../interfaces/muhurat.interface';
import { BHOOMI_SHAYAN_COUNTS, MuhuratActivityRule } from '../knowledge/muhurat-rules.data';
import type { PanchangValues } from './panchang.engine';

/** Tunable scoring numbers. */
export const MUHURAT_SCORING = {
  base: 40,
  goodNakshatra: 25,
  goodWeekday: 15,
  bestMonth: 15,
  /** Neutral checks that still passed (tithi, sun sign …). */
  passedCheck: 1,
  /** Each failed rule takes this much off. */
  avoidPenalty: 30,
} as const;

const tithiName = (n: number) => {
  const paksha = PAKSHAS[n <= 15 ? 0 : 1];
  if (n === 30) return { en: AMAVASYA.en, hi: AMAVASYA.hi };
  const t = TITHIS[(n - 1) % 15];
  return n === 15 ? { en: t.en, hi: t.hi } : { en: `${paksha.en} ${t.en}`, hi: `${paksha.hi} ${t.hi}` };
};

export function describePanchang(p: PanchangValues): MuhuratPanchang {
  const tithi = tithiName(p.tithi);
  const month = LUNAR_MONTHS[p.lunarMonth];
  return {
    vara: VARAS[p.weekday].en,
    varaHi: VARAS[p.weekday].hi,
    tithi: tithi.en,
    tithiHi: tithi.hi,
    tithiNumber: p.tithi,
    paksha: p.tithi <= 15 ? 'shukla' : 'krishna',
    nakshatra: NAKSHATRAS[p.nakshatra - 1].en,
    nakshatraHi: NAKSHATRAS[p.nakshatra - 1].hi,
    nakshatraNumber: p.nakshatra,
    yoga: YOGAS[p.yoga - 1].en,
    yogaHi: YOGAS[p.yoga - 1].hi,
    lunarMonth: p.adhikMaas ? `Adhik ${month.en}` : month.en,
    lunarMonthHi: p.adhikMaas ? `अधिक ${month.hi}` : month.hi,
    adhikMaas: p.adhikMaas,
    sunSign: RASHIS[p.sunSign].en,
    sunSignHi: RASHIS[p.sunSign].hi,
    sunrise: p.sunrise,
    sunset: p.sunset,
    rahuKaal: p.rahuKaal,
    tithiEndsAt: p.tithiEndsAt,
    nakshatraEndsAt: p.nakshatraEndsAt,
  };
}

const check = (
  key: MuhuratCheck['key'],
  status: MuhuratCheckStatus,
  label: [string, string],
  detail: [string, string],
): MuhuratCheck => ({ key, status, label: label[0], labelHi: label[1], detail: detail[0], detailHi: detail[1] });

function weekdayCheck(p: PanchangValues, rule: MuhuratActivityRule): MuhuratCheck {
  const v = VARAS[p.weekday];
  const label: [string, string] = ['Weekday', 'वार'];
  if (rule.avoidWeekdays.includes(p.weekday)) return check('weekday', 'avoid', label, [`${v.en} is avoided for this work`, `${v.hi} इस कार्य के लिए वर्जित है`]);
  if (rule.goodWeekdays.includes(p.weekday)) return check('weekday', 'good', label, [`${v.en} is favourable`, `${v.hi} शुभ है`]);
  return check('weekday', 'neutral', label, [`${v.en} is acceptable`, `${v.hi} सामान्य है`]);
}

function tithiCheck(p: PanchangValues, rule: MuhuratActivityRule): MuhuratCheck {
  const t = tithiName(p.tithi);
  const label: [string, string] = ['Tithi', 'तिथि'];
  const until = p.tithiEndsAt ? [` (until ${p.tithiEndsAt})`, ` (${p.tithiEndsAt} तक)`] : ['', ''];
  if (rule.avoidTithis.includes(p.tithi)) {
    const why = p.tithi === 30 ? ['Amavasya', 'अमावस्या'] : ['a rikta (empty) tithi', 'रिक्ता तिथि'];
    return check('tithi', 'avoid', label, [`${t.en}${until[0]} is ${why[0]}`, `${t.hi}${until[1]} ${why[1]} है`]);
  }
  return check('tithi', 'neutral', label, [`${t.en}${until[0]} is fine`, `${t.hi}${until[1]} ठीक है`]);
}

function nakshatraCheck(p: PanchangValues, rule: MuhuratActivityRule): MuhuratCheck {
  const n = NAKSHATRAS[p.nakshatra - 1];
  const label: [string, string] = ['Nakshatra', 'नक्षत्र'];
  const next = (p.nakshatra % 27) + 1;
  if (rule.goodNakshatras.includes(p.nakshatra)) {
    // Only say "until" when the window really closes (the next star is not favourable too).
    const closes = p.nakshatraEndsAt && !rule.goodNakshatras.includes(next);
    const until = closes ? [` until ${p.nakshatraEndsAt}`, ` ${p.nakshatraEndsAt} तक`] : ['', ''];
    return check('nakshatra', 'good', label, [`${n.en} is favourable${until[0]}`, `${n.hi}${until[1]} शुभ है`]);
  }
  // A favourable nakshatra that begins during daylight still gives a window.
  if (p.nakshatraEndsAt && rule.goodNakshatras.includes(next)) {
    const nn = NAKSHATRAS[next - 1];
    return check('nakshatra', 'good', label, [
      `${nn.en} begins at ${p.nakshatraEndsAt} — favourable after that`,
      `${nn.hi} ${p.nakshatraEndsAt} से — उसके बाद शुभ`,
    ]);
  }
  return check('nakshatra', 'neutral', label, [`${n.en} is not among the preferred stars`, `${n.hi} पसंदीदा नक्षत्रों में नहीं है`]);
}

function sunSignCheck(p: PanchangValues, rule: MuhuratActivityRule): MuhuratCheck | null {
  if (!rule.avoidSunSigns.length) return null;
  const s = RASHIS[p.sunSign];
  const label: [string, string] = ['Sun sign', 'सूर्य राशि'];
  if (rule.avoidSunSigns.includes(p.sunSign)) {
    return check('sunSign', 'avoid', label, [`Sun in ${s.en} — do not start new construction`, `सूर्य ${s.hi} में — नया निर्माण शुरू न करें`]);
  }
  return check('sunSign', 'neutral', label, [`Sun in ${s.en} is fine`, `सूर्य ${s.hi} में — ठीक`]);
}

function monthCheck(p: PanchangValues, rule: MuhuratActivityRule): MuhuratCheck | null {
  if (!rule.months) return null;
  const m = LUNAR_MONTHS[p.lunarMonth];
  const label: [string, string] = ['Month', 'मास'];
  if (rule.months.best.includes(p.lunarMonth)) return check('month', 'good', label, [`${m.en} is one of the best months`, `${m.hi} उत्तम मास है`]);
  if (rule.months.average.includes(p.lunarMonth)) return check('month', 'neutral', label, [`${m.en} is an average month`, `${m.hi} मध्यम मास है`]);
  return check('month', 'avoid', label, [`${m.en} is not a month for this work`, `${m.hi} इस कार्य का मास नहीं है`]);
}

function adhikCheck(p: PanchangValues, rule: MuhuratActivityRule): MuhuratCheck | null {
  if (!rule.avoidAdhikMaas || !p.adhikMaas) return null;
  return check('adhikMaas', 'avoid', ['Adhik maas', 'अधिक मास'], ['Adhik (extra) month — auspicious work is postponed', 'अधिक मास — शुभ कार्य टाले जाते हैं']);
}

/** Position of the Moon's nakshatra counted from the Sun's (1 = same nakshatra). */
export const bhoomiShayanCount = (p: PanchangValues) => ((p.nakshatra - p.sunNakshatra + 27) % 27) + 1;

function bhoomiShayanCheck(p: PanchangValues, rule: MuhuratActivityRule): MuhuratCheck | null {
  if (!rule.bhoomiShayan) return null;
  const count = bhoomiShayanCount(p);
  const label: [string, string] = ['Bhoomi shayan', 'भूमि शयन'];
  if (BHOOMI_SHAYAN_COUNTS.includes(count)) {
    return check('bhoomiShayan', 'avoid', label, [
      `Moon is ${count} nakshatras from the Sun — the earth is asleep, do not dig`,
      `चंद्र सूर्य नक्षत्र से ${count}वां — भूमि शयन, खुदाई न करें`,
    ]);
  }
  return check('bhoomiShayan', 'neutral', label, ['The earth is awake — digging is fine', 'भूमि जाग्रत है — खुदाई ठीक है']);
}

function verdictOf(checks: MuhuratCheck[], rule: MuhuratActivityRule): MuhuratVerdict {
  if (checks.some((c) => c.status === 'avoid')) return 'avoid';
  const good = (key: MuhuratCheck['key']) => checks.some((c) => c.key === key && c.status === 'good');
  const monthOk = !rule.months || good('month');
  if (good('nakshatra') && good('weekday') && monthOk) return 'excellent';
  if (good('nakshatra')) return 'good';
  return 'fair';
}

function scoreOf(checks: MuhuratCheck[]): number {
  const S = MUHURAT_SCORING;
  let score = S.base;
  for (const c of checks) {
    if (c.status === 'avoid') score -= S.avoidPenalty;
    else if (c.status === 'neutral') score += S.passedCheck;
    else if (c.key === 'nakshatra') score += S.goodNakshatra;
    else if (c.key === 'weekday') score += S.goodWeekday;
    else if (c.key === 'month') score += S.bestMonth;
  }
  return Math.max(0, Math.min(100, score));
}

/** Score one day for one activity. */
export function evaluateMuhurat(p: PanchangValues, rule: MuhuratActivityRule): MuhuratDay {
  const checks = [
    weekdayCheck(p, rule),
    tithiCheck(p, rule),
    nakshatraCheck(p, rule),
    monthCheck(p, rule),
    adhikCheck(p, rule),
    sunSignCheck(p, rule),
    bhoomiShayanCheck(p, rule),
  ].filter((c): c is MuhuratCheck => c !== null);
  return {
    date: p.date,
    verdict: verdictOf(checks, rule),
    score: scoreOf(checks),
    panchang: describePanchang(p),
    checks,
  };
}
