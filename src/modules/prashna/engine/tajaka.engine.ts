/**
 * Tajaka connections and yogas between the querent's significator (lagna lord) and the matter's
 * significator (karyesha), PT Ch. IV st.49-61. Pure — no Nest, DB or HTTP.
 */
import { GRAHAS, GrahaCode } from '../../astrology/constants';
import { houseFrom } from '../../astrology/engine/chart.utils';
import type { Dignity } from '../../astrology/interfaces/kundali.interface';
import type { RuleSource } from '../../../shared/rule-engine/rule-engine.types';
import {
  POORNA_ORB,
  PT_BOOK,
  TAJAKA_ASPECTS,
  TAJAKA_GRAHAS,
  TAJAKA_ORBS,
  TAJAKA_SPEED_ORDER,
  TajakaAspect,
} from '../constants';
import { PrashnaChart, PrashnaGraha, TajakaYoga } from '../interfaces/prashna.interface';
import { isBenefic } from './prashna-chart.engine';

export type ConnectionKind = 'poorna' | 'ithasala' | 'easarapha';

export interface TajakaConnection {
  fast: GrahaCode;
  slow: GrahaCode;
  aspect: TajakaAspect;
  /** Degrees between them inside their signs (always ≥ 0). */
  orb: number;
  kind: ConnectionKind;
}

const src = (chapter: string, page?: number): RuleSource => ({ book: PT_BOOK, chapter, page });
const name = (c: GrahaCode) => GRAHAS[c].name;
/** Higher = faster by nature. */
const speedRank = (c: GrahaCode) => TAJAKA_SPEED_ORDER.indexOf(c);
const applying = (k: ConnectionKind | undefined) => k === 'ithasala' || k === 'poorna';

/**
 * Tajaka connection between two grahas: they must aspect by sign (1/3/4/5/7/9/10/11) and lie
 * within the mean of their orbs, measured by degrees inside the sign. The faster planet closing
 * on the slower one is Ithasala (Poorna within 1°); once it is 1° or more past, Easarapha.
 * Retrograde motion is handled by the actual relative speed, so a retrograde slower planet
 * moving back towards the faster one also applies.
 */
export function tajakaConnection(a: PrashnaGraha, b: PrashnaGraha): TajakaConnection | null {
  if (a.code === b.code) return null;
  if (!TAJAKA_GRAHAS.includes(a.code) || !TAJAKA_GRAHAS.includes(b.code)) return null;
  const [fast, slow] = speedRank(a.code) > speedRank(b.code) ? [a, b] : [b, a];
  const aspect = TAJAKA_ASPECTS[houseFrom(fast.sign, slow.sign)];
  if (!aspect) return null;
  const gap = slow.degree - fast.degree;
  const orb = (TAJAKA_ORBS[fast.code] + TAJAKA_ORBS[slow.code]) / 2;
  if (Math.abs(gap) > orb) return null;
  const closing = gap === 0 || Math.sign(gap) === Math.sign(fast.speed - slow.speed);
  const near = Math.abs(gap) <= POORNA_ORB;
  const kind: ConnectionKind = near ? 'poorna' : closing ? 'ithasala' : 'easarapha';
  return { fast: fast.code, slow: slow.code, aspect, orb: Math.round(Math.abs(gap) * 100) / 100, kind };
}

const DIGNITY_POINTS: Record<Dignity, number> = {
  exalted: 2,
  own: 2,
  friendly: 1,
  neutral: 0,
  enemy: -1,
  debilitated: -2,
};

/** Kamboola grades, best first (PT st.61). */
const KAMBOOLA_GRADES = [
  'Uttamottama',
  'Madhyottama',
  'Uttama',
  'Uttamadhama',
  'Madhyamottama',
  'Madhyama',
  'Adhama',
] as const;

/**
 * Kamboola grade from the dignity of the Moon and the two lords. PT grades by how many of
 * them have dignity; we score each one's dignity (combust counts against) and map the total
 * onto the seven grades.
 */
function kamboolaGrade(planets: PrashnaGraha[]): string {
  const total = planets.reduce((s, p) => s + DIGNITY_POINTS[p.dignity] - (p.combust ? 1 : 0), 0);
  const index = Math.min(6, Math.max(0, 5 - total));
  return KAMBOOLA_GRADES[index];
}

function pairYoga(c: TajakaConnection, lagnaLord: GrahaCode, karyesha: GrahaCode): TajakaYoga {
  const pair = `${name(lagnaLord)} (lagna lord) and ${name(karyesha)} (lord of the matter)`;
  const pairHi = `लग्नेश ${name(lagnaLord)} और कार्येश ${name(karyesha)}`;
  const tone = c.aspect.favourable ? '' : ' The aspect is a hard one, so expect effort or friction.';
  const toneHi = c.aspect.favourable ? '' : ' दृष्टि कठोर है, इसलिए प्रयास या रुकावट संभव है।';
  const common = {
    planets: [lagnaLord, karyesha],
    aspect: c.aspect.name,
    nature: c.aspect.nature,
    orb: c.orb,
    grade: null,
  };
  if (c.kind === 'easarapha') {
    return {
      ...common,
      code: 'EASARAPHA',
      name: 'Easarapha (separating)',
      nameHi: 'ईसराफ योग',
      effect: 'opposes',
      text: `${pair} have already separated by ${c.orb}°. The best moment for this matter may have passed.`,
      textHi: `${pairHi} ${c.orb}° से अलग हो चुके हैं। इस कार्य का सर्वोत्तम समय शायद निकल चुका है।`,
      source: src('Ch. IV st.56', 199),
    };
  }
  const poorna = c.kind === 'poorna';
  return {
    ...common,
    code: poorna ? 'POORNA_ITHASALA' : 'ITHASALA',
    name: poorna ? 'Poorna Ithasala (exact)' : 'Ithasala (applying)',
    nameHi: poorna ? 'पूर्ण इत्थशाल योग' : 'इत्थशाल योग',
    effect: 'supports',
    text:
      `${pair} are applying to each other by ${c.aspect.name}, ${c.orb}° apart. ` +
      `This favours the matter coming about.${tone}`,
    textHi: `${pairHi} ${c.orb}° की दूरी पर एक-दूसरे की ओर बढ़ रहे हैं। यह कार्य सिद्धि का संकेत देता है।${toneHi}`,
    source: src('Ch. IV st.54-55', 197),
  };
}

/** A third planet that connects with both lords (both links found). */
function transfer(
  chartGrahas: Record<GrahaCode, PrashnaGraha>,
  lagnaLord: GrahaCode,
  karyesha: GrahaCode,
  faster: boolean,
): { via: GrahaCode; a: TajakaConnection; b: TajakaConnection } | null {
  for (const via of TAJAKA_GRAHAS) {
    if (via === lagnaLord || via === karyesha) continue;
    const quicker = speedRank(via) > Math.max(speedRank(lagnaLord), speedRank(karyesha));
    const slower = speedRank(via) < Math.min(speedRank(lagnaLord), speedRank(karyesha));
    if (faster ? !quicker : !slower) continue;
    const a = tajakaConnection(chartGrahas[via], chartGrahas[lagnaLord]);
    const b = tajakaConnection(chartGrahas[via], chartGrahas[karyesha]);
    if (!a || !b) continue;
    // Nakta: the quick planet passes light on (separating from one, applying to the other, or
    // applying to both). Yamaya: both lords apply to the slower planet.
    if (faster ? applying(a.kind) || applying(b.kind) : applying(a.kind) && applying(b.kind)) {
      return { via, a, b };
    }
  }
  return null;
}

/** Durdhura: the Moon hemmed by planets (other than the Sun and the nodes) in the 2nd and 12th. */
function durdhura(c: PrashnaChart): TajakaYoga | null {
  const moon = c.grahas.Mo.sign;
  const around = (offset: number) =>
    (['Ma', 'Me', 'Ju', 'Ve', 'Sa'] as GrahaCode[]).filter(
      (g) => houseFrom(moon, c.grahas[g].sign) === offset,
    );
  const second = around(2);
  const twelfth = around(12);
  if (!second.length || !twelfth.length) return null;
  const planets = [...second, ...twelfth];
  const benefic = planets.some((g) => isBenefic(c, g));
  return {
    code: 'DURDHURA',
    name: 'Durdhura (Moon supported)',
    nameHi: 'दुरुधुरा योग',
    planets: ['Mo', ...planets],
    aspect: null,
    nature: null,
    orb: null,
    grade: null,
    effect: benefic ? 'supports' : 'neutral',
    text:
      `The Moon has ${planets.map(name).join(', ')} on both sides. ` +
      (benefic ? 'A benefic among them steadies the mind and the matter.' : 'The support is mixed.'),
    textHi: `चंद्रमा के दोनों ओर ग्रह (${planets.map(name).join(', ')}) हैं।` +
      (benefic ? ' शुभ ग्रह मन और कार्य को स्थिर करता है।' : ' सहयोग मिश्रित है।'),
    source: { book: PT_BOOK, note: 'Named in PT Ch. IV; defined as in the standard Tajaka texts' },
  };
}

/** All Tajaka yogas the two significators (and the Moon) form in this chart. */
export function tajakaYogas(c: PrashnaChart, lagnaLord: GrahaCode, karyesha: GrahaCode): TajakaYoga[] {
  const yogas: TajakaYoga[] = [];
  const g = c.grahas;

  if (lagnaLord !== karyesha) {
    const link = tajakaConnection(g[lagnaLord], g[karyesha]);
    if (link) yogas.push(pairYoga(link, lagnaLord, karyesha));

    if (link && applying(link.kind) && lagnaLord !== 'Mo' && karyesha !== 'Mo') {
      const withL = tajakaConnection(g.Mo, g[lagnaLord]);
      const withK = tajakaConnection(g.Mo, g[karyesha]);
      const moonLink = applying(withL?.kind) ? withL : applying(withK?.kind) ? withK : null;
      if (moonLink) {
        const grade = kamboolaGrade([g.Mo, g[lagnaLord], g[karyesha]]);
        const weak = grade === 'Madhyama' || grade === 'Adhama';
        yogas.push({
          code: 'KAMBOOLA',
          name: 'Kamboola (Moon joins in)',
          nameHi: 'कम्बूल योग',
          planets: [lagnaLord, karyesha, 'Mo'],
          aspect: moonLink.aspect.name,
          nature: moonLink.aspect.nature,
          orb: moonLink.orb,
          grade,
          effect: 'supports',
          text:
            `The Moon also applies to ${name(moonLink.slow === 'Mo' ? moonLink.fast : moonLink.slow)}, ` +
            `strengthening the link (grade ${grade}).` +
            (weak ? ' The planets are not well placed, so the help is modest.' : ''),
          textHi: `चंद्रमा भी इस संबंध से जुड़ रहा है, जिससे योग मज़बूत होता है (श्रेणी ${grade})।`,
          source: src('Ch. IV st.61', 202),
        });
      }
    }

    if (!link) {
      const nakta = transfer(g, lagnaLord, karyesha, true);
      if (nakta) {
        yogas.push({
          code: 'NAKTA',
          name: 'Nakta (light passed on)',
          nameHi: 'नक्त योग',
          planets: [lagnaLord, karyesha, nakta.via],
          aspect: null,
          nature: null,
          orb: null,
          grade: null,
          effect: 'supports',
          text:
            `${name(lagnaLord)} and ${name(karyesha)} do not meet directly, but the quicker ` +
            `${name(nakta.via)} links them. The matter may come through a go-between, with some delay.`,
          textHi: `लग्नेश और कार्येश सीधे नहीं मिलते, पर तेज़ ग्रह ${name(nakta.via)} उन्हें जोड़ता है। ` +
            'कार्य किसी मध्यस्थ के माध्यम से, कुछ देर से हो सकता है।',
          source: src('Ch. IV st.57', 200),
        });
      }
      const yamaya = transfer(g, lagnaLord, karyesha, false);
      if (yamaya) {
        yogas.push({
          code: 'YAMAYA',
          name: 'Yamaya (an elder helps)',
          nameHi: 'यमया योग',
          planets: [lagnaLord, karyesha, yamaya.via],
          aspect: null,
          nature: null,
          orb: null,
          grade: null,
          effect: 'supports',
          text:
            `${name(lagnaLord)} and ${name(karyesha)} both apply to the slower ${name(yamaya.via)}. ` +
            'Help from a senior person or authority may bring the matter about, with some delay.',
          textHi: `लग्नेश और कार्येश दोनों धीमे ग्रह ${name(yamaya.via)} से जुड़ते हैं। ` +
            'किसी वरिष्ठ व्यक्ति की सहायता से, कुछ देर से कार्य हो सकता है।',
          source: src('Ch. IV st.60', 201),
        });
      }
    }
  }

  const d = durdhura(c);
  if (d) yogas.push(d);
  return yogas;
}
