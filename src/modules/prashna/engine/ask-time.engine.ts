/**
 * "Weak moment to ask" (varjit kaal, PKV p.108-109, 154-156). Shown as a soft banner only —
 * it never changes the verdict. Pure — no Nest, DB or HTTP.
 */
import { MakeTime, SearchGlobalSolarEclipse, SearchLunarEclipse } from 'astronomy-engine';
import { norm180 } from '../../astrology/engine/ephemeris.engine';
import { zoneTime } from '../../astrology/engine/time.utils';
import { ASK_TIME, GANDANTA_JUNCTIONS, PKV_BOOK } from '../constants';
import { AskTimeNote, PrashnaChart } from '../interfaces/prashna.interface';
import { ASK_TIME_TEXTS } from '../knowledge/prashna-texts.data';

const HOUR_MS = 3_600_000;

function eclipseNear(utcMs: number): boolean {
  const window = ASK_TIME.eclipseHours * HOUR_MS;
  const start = MakeTime(new Date(utcMs - window));
  const lunar = SearchLunarEclipse(start);
  const solar = SearchGlobalSolarEclipse(start);
  return [lunar.peak, solar.peak].some((p) => Math.abs(p.date.getTime() - utcMs) <= window);
}

/** Codes of every classical reason this moment is a weak one to ask. */
export function weakMomentCodes(c: PrashnaChart): string[] {
  const p = c.panchang;
  const moon = c.grahas.Mo.longitude;
  const inPaksha = ((p.tithiNumber - 1) % 15) + 1;
  const [hh, mm] = zoneTime(c.utcMs, c.timeZone).split(':').map(Number);
  const minutes = hh * 60 + mm;
  const sunDeg = c.grahas.Su.degree;

  const checks: [string, boolean][] = [
    ['GULIKA_IN_LAGNA', c.gulika?.sign === c.ascSign],
    ['MOON_8TH', c.grahas.Mo.house === 8],
    ['BHADRA', p.karana === ASK_TIME.bhadraKarana],
    ['RIKTA_TITHI', (ASK_TIME.riktaTithis as readonly number[]).includes(inPaksha)],
    ['GANDANTA', GANDANTA_JUNCTIONS.some((j) => Math.abs(norm180(moon - j)) <= ASK_TIME.gandantaOrb)],
    ['BAD_YOGA', (ASK_TIME.badYogas as readonly string[]).includes(p.yoga)],
    ['SANKRANTI', sunDeg < ASK_TIME.sankrantiOrb || sunDeg > 30 - ASK_TIME.sankrantiOrb],
    ['MIDNIGHT', Math.min(minutes, 1440 - minutes) <= ASK_TIME.midnightMinutes],
    ['ECLIPSE', eclipseNear(c.utcMs)],
  ];
  return checks.filter(([, hit]) => hit).map(([code]) => code);
}

export function askTimeNote(c: PrashnaChart): AskTimeNote | null {
  const codes = weakMomentCodes(c);
  if (!codes.length) return null;
  return {
    codes,
    text: ASK_TIME_TEXTS.banner.text,
    textHi: ASK_TIME_TEXTS.banner.textHi,
    items: codes.map((code) => ({ code, ...ASK_TIME_TEXTS.items[code] })),
    source: { book: PKV_BOOK, page: 108, note: 'Varjit kaal, pp. 108-109 and 154-156' },
  };
}
