/**
 * KP timing: the dasa › bhukti › antara periods in which a promised matter can happen, confirmed
 * by the Sun's transit. Rules (KP only):
 *  - all three period lords must signify the matter's favourable houses; the dasa lord is supreme —
 *    without it a bhukti cannot finally give the result (KP5 pp.118–123);
 *  - a lord retrograde in transit at the start gives results after it turns direct (KP5 pp.230–232);
 *  - the day is narrowed by the Sun transiting a sign and star whose lords signify the matter
 *    (KP1 pp.127–130, 293).
 * Uses the Moon on the KP ayanamsa for the dasa balance. Pure — no Nest, DB or HTTP.
 */
import { GRAHA_NAMES_HI, GRAHAS, GrahaCode, KP_TIMELINE } from '../constants';
import type {
  KpChart,
  KpHouseGroup,
  KpPlanetSignificator,
  KpPromiseStatus,
  KpText,
  KpTimeline,
  KpTimingSignificator,
  KpTimingWindow,
} from '../interfaces/kp.interface';
import { mahaSpans, Span, subPeriods } from './dasha.engine';
import { grahaState, krishnamurtiAyanamsa, lahiriAyanamsa, norm360 } from './ephemeris.engine';
import { kpLords } from './kp.engine';
import { DAY_MS, zoneDate } from './time.utils';

export interface KpTimelineInput {
  chart: KpChart;
  group: KpHouseGroup;
  status: KpPromiseStatus;
  birthMs: number;
  nowMs: number;
  timeZone: string;
}

const LEVELS = ['a', 'b', 'c', 'd'] as const;
const YEAR_MS = 365.25 * DAY_MS;
const NEVER_RETRO: GrahaCode[] = ['Su', 'Mo', 'Ra', 'Ke'];
const uniqSorted = (xs: number[]) => [...new Set(xs)].sort((a, b) => a - b);
const name = (g: GrahaCode) => GRAHAS[g].name;
const nameHi = (g: GrahaCode) => GRAHA_NAMES_HI[g];

export const KP_TIMELINE_NOTES: KpText[] = [
  {
    text: 'A window opens when the dasa, bhukti and antara lords all signify the matter; the dasa lord decides first.',
    textHi:
      'जब दशा, भुक्ति और अंतर के स्वामी तीनों इस विषय के भाव दर्शाते हैं, तब समय बनता है; दशा स्वामी प्रमुख है।',
  },
  {
    text: 'The Sun date narrows the month: the Sun is then in a sign and star whose lords signify the matter.',
    textHi:
      'सूर्य की तिथि महीना बताती है: तब सूर्य ऐसी राशि और नक्षत्र में होता है जिनके स्वामी इस विषय को दर्शाते हैं।',
  },
  {
    text: 'These are windows of opportunity, not fixed dates; effort and circumstances still matter.',
    textHi: 'ये अवसर की अवधियाँ हैं, निश्चित तिथियाँ नहीं; प्रयास और परिस्थितियाँ भी महत्वपूर्ण हैं।',
  },
];

/** Significators of the matter's favourable houses, strongest level first. */
export function timingSignificators(
  planets: KpPlanetSignificator[],
  favourable: number[],
): KpTimingSignificator[] {
  return planets
    .map((p) => {
      const level = LEVELS.find((l) => p[l].some((h) => favourable.includes(h)));
      const houses = uniqSorted(LEVELS.flatMap((l) => p[l]).filter((h) => favourable.includes(h)));
      return level ? { graha: p.graha, houses, level } : null;
    })
    .filter((x): x is KpTimingSignificator => x !== null)
    .sort(
      (x, y) =>
        LEVELS.indexOf(x.level) - LEVELS.indexOf(y.level) || y.houses.length - x.houses.length,
    );
}

/** KP sidereal Sun at a moment. */
const kpSun = (ms: number) =>
  norm360(grahaState('Su', ms).longitude + lahiriAyanamsa(ms) - krishnamurtiAyanamsa(ms));

/** First day in [s, e) when the Sun's sign lord and star lord both signify the matter. */
function sunDay(s: number, e: number, sig: Set<GrahaCode>): number | null {
  for (let t = s; t < e; t += KP_TIMELINE.sunStepDays * DAY_MS) {
    const l = kpLords(kpSun(t));
    if (sig.has(l.sign) && sig.has(l.star)) return t;
  }
  return null;
}

export function kpTimeline(input: KpTimelineInput): KpTimeline {
  const { chart, group, status, birthMs, nowMs, timeZone } = input;
  const day = (ms: number) => zoneDate(ms, timeZone);
  const sig = new Map(chart.planetSignificators.map((p) => [p.graha, p]));
  const houses = (g: GrahaCode) => uniqSorted(LEVELS.flatMap((l) => sig.get(g)![l]));
  const fav = (g: GrahaCode) => houses(g).filter((h) => group.favourable.includes(h));
  const neg = (g: GrahaCode) => houses(g).filter((h) => group.negating.includes(h));
  const significators = timingSignificators(chart.planetSignificators, group.favourable);
  const sigSet = new Set(significators.map((s) => s.graha));

  const moon = chart.planets.find((p) => p.code === 'Mo')!.longitude;
  const from = Math.max(nowMs, birthMs + group.minAge * YEAR_MS);
  const to = nowMs + KP_TIMELINE.horizonYears * YEAR_MS;

  const antaras: { d: Span; b: Span; a: Span }[] = [];
  for (const d of mahaSpans(moon, birthMs))
    for (const b of subPeriods(d.lord, d.s, d.e))
      for (const a of subPeriods(b.lord, b.s, b.e)) antaras.push({ d, b, a });

  const running = antaras.find(({ a }) => nowMs >= a.s && nowMs < a.e);
  const active = (x: { d: Span; b: Span; a: Span }) =>
    [x.d.lord, x.b.lord, x.a.lord].every((g) => fav(g).length > 0);

  const windows: KpTimingWindow[] =
    status === 'not-promised'
      ? []
      : antaras
          .filter(({ a }) => a.e > from && a.s < to)
          .filter(active)
          .slice(0, KP_TIMELINE.maxWindows)
          .map(({ d, b, a }) => {
            const lords = [d.lord, b.lord, a.lord];
            const covers = uniqSorted(lords.flatMap(fav));
            const strong =
              group.favourable.every((h) => covers.includes(h)) &&
              lords.every((g) => !neg(g).length);
            const s = Math.max(a.s, from);
            const sun = sunDay(s, a.e, sigSet);
            const retrograde = [b.lord, a.lord].filter(
              (g, i, all) =>
                !NEVER_RETRO.includes(g) && all.indexOf(g) === i && grahaState(g, s).speed < 0,
            );
            return {
              dasa: d.lord,
              bhukti: b.lord,
              antara: a.lord,
              start: day(s),
              end: day(a.e),
              covers,
              strength: strong ? 'strong' : 'partial',
              sunDate: sun === null ? null : day(sun),
              retrograde,
              text: `${name(d.lord)} dasa › ${name(b.lord)} bhukti › ${name(a.lord)} antara: houses ${covers.join(', ')} active.`,
              textHi: `${nameHi(d.lord)} दशा › ${nameHi(b.lord)} भुक्ति › ${nameHi(a.lord)} अंतर: भाव ${covers.join(', ')} सक्रिय।`,
            };
          });

  return {
    profileId: chart.profileId,
    name: chart.name,
    matter: group.matter,
    title: group.title,
    titleHi: group.titleHi,
    status,
    significators,
    now: running
      ? {
          dasa: running.d.lord,
          bhukti: running.b.lord,
          antara: running.a.lord,
          active: active(running),
          end: day(running.a.e),
        }
      : null,
    windows,
    notes: KP_TIMELINE_NOTES,
    source: {
      book: 'Astro Secrets & KP',
      part: 5,
      pages: '118–123, 230–232; Part 1 pp.127–130, 293',
    },
  };
}
