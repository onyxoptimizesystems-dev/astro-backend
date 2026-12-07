/**
 * Puts one reading together. Two layers (decided with the owner):
 *  A. Tajaka connection between the lagna lord and the karyesha (PT) decides WHETHER;
 *  B. the PT success scale, PKV house strength and the matched rules decide HOW STRONGLY.
 * The rule engine runs between `analysePrashna` and `finishReading` (in the service, or in a
 * script with an in-memory rule list). Pure — no Nest, DB or HTTP.
 */
import { SIGNS } from '../../astrology/constants';
import { formatDms } from '../../astrology/engine/chart.utils';
import type { RuleMatch } from '../../../shared/rule-engine/rule-engine.types';
import { PKV_BOOK, PT_BOOK, VERDICT_SCORING as V } from '../constants';
import {
  Disclaimer,
  NatalContext,
  PrashnaCategory,
  PrashnaChart,
  PrashnaInputs,
  PrashnaReading,
  PrashnaReason,
  ReasonEffect,
  TajakaYoga,
  Verdict,
} from '../interfaces/prashna.interface';
import { VERDICT_TEXTS } from '../knowledge/prashna-texts.data';
import { aroodhaOf } from './aroodha.engine';
import { askTimeNote } from './ask-time.engine';
import { houseStrength } from './house-strength.engine';
import { categoryInsight } from './insights';
import { lordOfHouse, signFacing, signType } from './prashna-chart.engine';
import { prashnaFacts } from './prashna-facts.builder';
import { querentState, successScale } from './prashna-judgement.engine';
import { prashnaTiming } from './prashna-timing.engine';
import { tajakaConnection, tajakaYogas } from './tajaka.engine';
import { ashtamangala, horaVisitor } from './ritual.engine';
import { weekCheck } from './week-check.engine';

export type PrashnaAnalysis = ReturnType<typeof analysePrashna>;

const NO_NATAL: NatalContext = { moonSign: null, moonNakshatra: null };

/** The category's other lord pairs that are applying (Ithasala) — read only when the main pair is not linked. */
function alternateLinks(chart: PrashnaChart, category: PrashnaCategory) {
  return category.alternateLinks.filter((link) => {
    const [a, b] = link.houses.map((h) => lordOfHouse(chart, h));
    const k = tajakaConnection(chart.grahas[a], chart.grahas[b])?.kind;
    return k === 'ithasala' || k === 'poorna';
  });
}

/** Everything that needs only the chart, the category, the optional inputs and the querent's birth Moon. */
export function analysePrashna(
  chart: PrashnaChart,
  category: PrashnaCategory,
  natal: NatalContext = NO_NATAL,
  inputs: PrashnaInputs = {},
) {
  const house = category.karyaBhava;
  const lagnaLord = lordOfHouse(chart, 1);
  const karyesha = lordOfHouse(chart, house);
  const yogas = tajakaYogas(chart, lagnaLord, karyesha);
  const houseScore = houseStrength(chart, house);
  const success = successScale(chart, lagnaLord);
  const aroodha = aroodhaOf(chart, inputs.aroodhaSign);
  const facts = prashnaFacts({
    chart,
    categoryId: category.id,
    house,
    lagnaLord,
    karyesha,
    yogas,
    houseScore,
    success,
    aroodha,
    natal,
  });
  return {
    altLinks: alternateLinks(chart, category),
    aroodha,
    insight: categoryInsight(category.id, { chart, aroodha, lagnaLord, karyesha, house, natal }),
    weekCheck: weekCheck(chart, aroodha),
    ashtamangala: ashtamangala(inputs.ashtamangala),
    horaVisitor: horaVisitor(chart),
    chart,
    category,
    house,
    lagnaLord,
    karyesha,
    yogas,
    houseScore,
    success,
    querent: querentState(chart, lagnaLord),
    askTime: askTimeNote(chart),
    facts,
  };
}

const has = (yogas: TajakaYoga[], ...codes: string[]) => yogas.some((y) => codes.includes(y.code));

/** Layer A: does the chart connect the querent with the matter? */
function connectionVerdict(a: PrashnaAnalysis): { verdict: Verdict; linked: boolean } {
  const { yogas, chart: c } = a;
  if (a.lagnaLord === a.karyesha) {
    return { verdict: a.success.percent >= 75 ? 'yes' : 'mixed', linked: true };
  }
  if (has(yogas, 'ITHASALA', 'POORNA_ITHASALA')) {
    const slowed =
      c.grahas[a.lagnaLord].retrograde || c.grahas[a.karyesha].retrograde || c.grahas[a.lagnaLord].combust;
    return { verdict: slowed ? 'delayed' : 'yes', linked: true };
  }
  if (has(yogas, 'NAKTA', 'YAMAYA')) return { verdict: 'delayed', linked: true };
  if (a.altLinks.length) return { verdict: 'delayed', linked: true };
  return { verdict: 'no', linked: false };
}

const RULE_EFFECT: Record<RuleMatch['effect'], ReasonEffect> = {
  shubh: 'supports',
  dosha: 'opposes',
  neutral: 'neutral',
};

/** Says where the lagna came from when the user gave a number or a letter (P4). */
export function lagnaSourceReason(c: Pick<PrashnaChart, 'lagnaSource' | 'lagnaInput'>): PrashnaReason | null {
  if (c.lagnaSource === 'number') {
    return {
      ruleCode: 'PRASHNA-LAGNA-NUMBER',
      text: `The lagna comes from the number ${c.lagnaInput} you picked (1–108 method); the planets are as they stand now.`,
      textHi: `लग्न आपके चुने अंक ${c.lagnaInput} से लिया गया है (1–108 विधि); ग्रह अभी की स्थिति में हैं।`,
      effect: 'neutral',
      source: { book: PKV_BOOK, page: 107, chapter: 'Uttara Kalamrita method' },
    };
  }
  if (c.lagnaSource === 'letter') {
    return {
      ruleCode: 'PRASHNA-LAGNA-LETTER',
      text: `The lagna comes from the first letter "${c.lagnaInput}" of your question; the planets are as they stand now.`,
      textHi: `लग्न आपके प्रश्न के पहले अक्षर "${c.lagnaInput}" से लिया गया है; ग्रह अभी की स्थिति में हैं।`,
      effect: 'neutral',
      source: { book: PT_BOOK, chapter: 'Ch. IV st.21-24', note: 'Page to confirm in expert review' },
    };
  }
  return null;
}

function reasons(a: PrashnaAnalysis, matches: RuleMatch[], linked: boolean): PrashnaReason[] {
  const lagnaReason = lagnaSourceReason(a.chart);
  const out: PrashnaReason[] = lagnaReason ? [lagnaReason] : [];
  out.push(...a.yogas.map((y) => ({
    ruleCode: `PRASHNA-TAJAKA-${y.code}`,
    text: y.text,
    textHi: y.textHi,
    effect: y.effect,
    source: y.source,
  })));
  for (const link of a.altLinks) {
    out.push({
      ruleCode: `PRASHNA-ALT-LINK-${link.houses.join('-')}`,
      text: link.text,
      textHi: link.textHi,
      effect: 'supports',
      source: link.source,
    });
  }
  if (!linked) {
    out.push({
      ruleCode: 'PRASHNA-TAJAKA-NO-LINK',
      text: 'The lagna lord and the lord of the matter form no Tajaka connection, directly or through another planet.',
      textHi: 'लग्नेश और कार्येश के बीच न सीधा, न किसी अन्य ग्रह के माध्यम से ताजिक संबंध बनता है।',
      effect: 'opposes',
      source: { book: PT_BOOK, page: 20, chapter: 'Ch. I st.13' },
    });
  }
  out.push({
    ruleCode: `PRASHNA-SUCCESS-${a.success.percent}`,
    text: a.success.text,
    textHi: a.success.textHi,
    effect: a.success.percent >= 75 ? 'supports' : a.success.percent <= 25 ? 'opposes' : 'neutral',
    source: a.success.source,
  });
  const hs = a.houseScore;
  out.push({
    ruleCode: 'PRASHNA-HOUSE-STRENGTH',
    text: `The ${a.house}th house scores ${hs.score}/100 (${hs.label}).`,
    textHi: `${a.house}वें भाव का बल ${hs.score}/100 है।`,
    effect: hs.label === 'strong' ? 'supports' : hs.label === 'weak' ? 'opposes' : 'neutral',
    source: hs.source,
  });
  for (const m of matches) {
    out.push({
      ruleCode: m.ruleCode,
      text: m.resultEn,
      textHi: m.resultHi ?? null,
      effect: RULE_EFFECT[m.effect],
      source: m.source,
    });
  }
  return out;
}

/** Layer B: 0..100 chart support, then the final verdict. */
function support(a: PrashnaAnalysis, matches: RuleMatch[], verdict: Verdict, linked: boolean): number {
  const rulePoints = matches.reduce(
    (s, m) => s + (m.effect === 'shubh' ? 1 : m.effect === 'dosha' ? -1 : 0) * m.weight * V.rulePoint,
    0,
  );
  let value =
    V.successWeight * a.success.percent +
    V.houseWeight * a.houseScore.score +
    Math.max(-V.ruleCap, Math.min(V.ruleCap, rulePoints));
  if (has(a.yogas, 'KAMBOOLA')) value += V.kamboolaBonus;
  if (verdict === 'delayed') value -= V.delayPenalty;
  if (!linked) value *= V.noLinkFactor;
  return Math.round(Math.max(0, Math.min(100, value)));
}

export function finishReading(
  a: PrashnaAnalysis,
  matches: RuleMatch[],
  disclaimers: (timing: boolean) => Disclaimer[],
): PrashnaReading {
  const c = a.chart;
  const base = connectionVerdict(a);
  const confidence = support(a, matches, base.verdict, base.linked);
  let verdict = base.verdict;
  if ((verdict === 'yes' || verdict === 'delayed') && confidence < V.weakSupport) verdict = 'mixed';
  if (verdict === 'no' && confidence >= V.strongSupport) verdict = 'mixed';
  if (verdict === 'no' && a.category.neverNo) verdict = 'mixed';

  const timing =
    verdict === 'yes' || verdict === 'delayed'
      ? prashnaTiming({ chart: c, yogas: a.yogas, karyesha: a.karyesha, categoryId: a.category.id })
      : null;
  const main = a.yogas.find((y) => y.code !== 'DURDHURA');
  const lead = VERDICT_TEXTS[verdict];
  const houseLine = `The ${a.house}th house is ${a.houseScore.label} (${a.houseScore.score}/100).`;
  const houseLineHi = `${a.house}वाँ भाव ${a.houseScore.score}/100 बल रखता है।`;
  const alt = a.altLinks[0];
  const why =
    main ??
    (alt ? { text: alt.text, textHi: alt.textHi } : null) ??
    (base.linked ? null : reasons(a, [], false).find((r) => r.ruleCode === 'PRASHNA-TAJAKA-NO-LINK'));
  const moon = c.positions.find((p) => p.code === 'Mo')!;

  return {
    verdict,
    confidence,
    summary: [lead.text, why?.text, houseLine].filter(Boolean).join(' '),
    summaryHi: [lead.textHi, why?.textHi, houseLineHi].filter(Boolean).join(' '),
    significators: { lagnaLord: a.lagnaLord, karyesha: a.karyesha, house: a.house },
    chart: {
      lagna: SIGNS[c.ascSign - 1],
      moonSign: SIGNS[c.grahas.Mo.sign - 1],
      moonNakshatra: moon.nakshatra,
      hora: c.hora,
      ascendantDegree: formatDms(c.ascendant % 30),
      d1: c.d1,
      d9: c.d9,
      planets: c.positions,
      panchang: {
        vara: c.panchang.vara,
        tithi: c.panchang.tithi,
        nakshatra: c.panchang.nakshatra,
        yoga: c.panchang.yoga,
        karana: c.panchang.karana,
        paksha: c.panchang.paksha,
      },
      gulikaSign: c.gulika?.sign ?? null,
      signType: signType(c.ascSign),
      lagnaFacing: signFacing(c.grahas.Su.sign, c.ascSign),
      lagnaSource: c.lagnaSource,
      lagnaInput: c.lagnaInput,
    },
    yogas: a.yogas,
    houseScore: a.houseScore,
    successScale: a.success,
    querentState: a.querent,
    askTimeNote: a.askTime,
    timing,
    aroodha: a.aroodha,
    insight: a.insight,
    weekCheck: a.weekCheck,
    ashtamangala: a.ashtamangala,
    horaVisitor: a.horaVisitor,
    reasons: reasons(a, matches, base.linked),
    disclaimers: disclaimers(timing !== null),
  };
}

