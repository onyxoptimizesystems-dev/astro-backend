/**
 * KP birth-time rectification by Ruling Planets (RPs):
 *  - the RPs at the moment of judgement are the sign, star, sub and sub-sub lords of the true
 *    birth lagna (KP4 pp.1–56, 69–76; KP2 pp.173–179; KP6 PDF101–104);
 *  - scan the lagna through a window around the recorded time; keep the stretches whose star
 *    and sub lords are RPs (sign too, ideally); the sub-sub is the next RP not already used as
 *    sign, star or sub lord (KP4 pp.62–67; KP1 pp.71–74);
 *  - the lagna sub lord must show the native's birth star (Moon's star lord) or Moon sign
 *    lord, itself or through its star lord; Rahu or Ketu count for their sign lord and the
 *    planets joined with them (KP1 pp.59–63, 80–85);
 *  - a lagna whose sub lord sits in a retrograde planet's star is rejected (KP4 p.81);
 *  - war-time India (1942–45) clocks ran an hour ahead: test both readings (KP4 pp.71–73).
 * Pure — no Nest, DB or HTTP.
 */
import { GrahaCode, KP_RECTIFY, SIGN_LORDS, SIGNS } from '../constants';
import type {
  KpLords,
  KpRectification,
  KpRectifyCandidate,
  KpRectifyChecks,
  KpRectifyClock,
  KpRulingPlanets,
  KpText,
} from '../interfaces/kp.interface';
import { signOf } from './chart.utils';
import { kpLords } from './kp.engine';
import { kpLagna, positions } from './kp-ruling.engine';
import { localToUtc, zoneOffsetMinutes } from './time.utils';

export interface KpRectifyInput {
  profileId: string;
  name: string;
  /** As saved: wall clock at the birthplace, YYYY-MM-DDTHH:mm[:ss]. */
  birthDateTime: string;
  latitude: number;
  longitude: number;
  timeZone: string;
  windowMinutes: number;
  /** Ruling Planets at the moment of judgement. */
  judgement: KpRulingPlanets;
}

const NODES: GrahaCode[] = ['Ra', 'Ke'];
const SECOND_MS = 1000;
const MINUTE_MS = 60_000;
const round = (x: number) => Math.round(x * 1e6) / 1e6;

export const KP_RECTIFY_NOTES: KpText[] = [
  {
    text: 'The Ruling Planets at the moment you ask are the lords of your true birth lagna: its sign, star, sub and sub-sub.',
    textHi: 'पूछने के क्षण के शासक ग्रह ही आपके सही जन्म लग्न के स्वामी होते हैं: राशि, नक्षत्र, उप और उप-उप।',
  },
  {
    text: 'The lagna sub lord should show your birth star or Moon sign lord. A lagna whose sub lord sits in a retrograde planet’s star is left out.',
    textHi:
      'लग्न का उप-स्वामी आपके जन्म नक्षत्र या चंद्र राशि के स्वामी से जुड़ा होना चाहिए। जिस लग्न का उप-स्वामी वक्री ग्रह के नक्षत्र में हो, उसे छोड़ दिया जाता है।',
  },
  {
    text: 'The lagna sub lord changes every few minutes, so a small correction can change the reading. Check a suggested time against past events before you save it.',
    textHi:
      'लग्न का उप-स्वामी कुछ ही मिनटों में बदल जाता है, इसलिए छोटा सुधार भी फल बदल सकता है। सुझाया समय सहेजने से पहले पिछली घटनाओं से मिलाकर देखें।',
  },
];

export const KP_WAR_TIME_NOTE: KpText = {
  text: 'You were born when Indian clocks ran one hour ahead (Sep 1942 – Oct 1945). Both readings of the time are tested: as saved (war clock) and as standard IST.',
  textHi:
    'आपका जन्म उस समय हुआ जब भारत की घड़ियाँ एक घंटा आगे थीं (सितंबर 1942 – अक्टूबर 1945)। समय के दोनों अर्थ जाँचे गए हैं: सहेजा गया (युद्धकालीन घड़ी) और मानक IST।',
};

/** Planets a graha speaks for: itself, and for a node its sign lord and the planets joined with it. */
function represents(g: GrahaCode, pos: ReturnType<typeof positions>): GrahaCode[] {
  if (!NODES.includes(g)) return [g];
  const sign = signOf(pos.get(g)!.longitude);
  const joined = [...pos.entries()]
    .filter(([x, p]) => !NODES.includes(x) && signOf(p.longitude) === sign)
    .map(([x]) => x);
  return [g, SIGN_LORDS[sign - 1], ...joined];
}

/** How the lagna lords at one moment agree with the Ruling Planets and the birth star. */
export function rectifyChecks(lords: KpLords, ms: number, set: GrahaCode[]): KpRectifyChecks {
  const pos = positions(ms);
  const moon = kpLords(pos.get('Mo')!.longitude);
  const subStar = kpLords(pos.get(lords.sub)!.longitude).star;
  const shows = [...represents(lords.sub, pos), ...represents(subStar, pos)];
  return {
    sign: set.includes(lords.sign),
    star: set.includes(lords.star),
    sub: set.includes(lords.sub),
    subSub: set.includes(lords.subSub),
    birthStar: shows.includes(moon.star) || shows.includes(moon.sign),
    retrograde: !NODES.includes(subStar) && subStar !== lords.sub && pos.get(subStar)!.retrograde,
  };
}

/** Sign, star and sub RPs count 1 each; the sub-sub RP and the birth-star link 0.5 each. */
export const rectifyScore = (c: KpRectifyChecks) =>
  c.retrograde
    ? 0
    : Number(c.sign) +
      Number(c.star) +
      Number(c.sub) +
      0.5 * Number(c.subSub) +
      0.5 * Number(c.birthStar);

/** A stretch is offered only when its star and sub lords are RPs and it is not rejected. */
const usable = (c: KpRectifyChecks) => c.star && c.sub && !c.retrograde;

/** Whether the birth fell in a war-time clock period, and the standard offset if so. */
export function warTimeOffset(birthDateTime: string, timeZone: string): number | null {
  const date = birthDateTime.slice(0, 10);
  const w = KP_RECTIFY.warTime.find(
    (r) => (r.zones as readonly string[]).includes(timeZone) && date >= r.from && date <= r.to,
  );
  return w ? w.standardOffsetMinutes : null;
}

const wall = (ms: number, offsetMinutes: number) =>
  new Date(ms + offsetMinutes * MINUTE_MS).toISOString().slice(0, 19);

interface Stretch {
  from: number;
  to: number;
  lords: KpLords;
  subSubs: { from: number; to: number; lord: GrahaCode }[];
}

/** Lagna stretches (same sign, star and sub lord) across [from, to], with their sub-subs. */
function stretches(from: number, to: number, lat: number, lon: number): Stretch[] {
  const out: Stretch[] = [];
  const step = KP_RECTIFY.stepSeconds * SECOND_MS;
  for (let t = from; t <= to; t += step) {
    const l = kpLords(kpLagna(t, lat, lon));
    let s = out[out.length - 1];
    if (!s || s.lords.sign !== l.sign || s.lords.star !== l.star || s.lords.sub !== l.sub) {
      s = { from: t, to: t, lords: l, subSubs: [] };
      out.push(s);
    }
    s.to = t + step;
    const ss = s.subSubs[s.subSubs.length - 1];
    if (ss && ss.lord === l.subSub) ss.to = t + step;
    else s.subSubs.push({ from: t, to: t + step, lord: l.subSub });
  }
  return out;
}

export function kpRectify(input: KpRectifyInput): KpRectification {
  const { judgement, latitude: lat, longitude: lon, timeZone } = input;
  const set = judgement.set;
  const recordedMs = localToUtc(input.birthDateTime, timeZone);
  const recordedWallMs = Date.parse(
    `${wall(recordedMs, zoneOffsetMinutes(recordedMs, timeZone))}Z`,
  );
  const war = warTimeOffset(input.birthDateTime, timeZone);
  const clocks: { clock: KpRectifyClock; centre: number; offset: (ms: number) => number }[] = [
    { clock: 'recorded', centre: recordedMs, offset: (ms) => zoneOffsetMinutes(ms, timeZone) },
  ];
  if (war !== null)
    clocks.push({
      clock: 'war-standard',
      centre: recordedWallMs - war * MINUTE_MS,
      offset: () => war,
    });

  const half = input.windowMinutes * MINUTE_MS;
  const candidates: KpRectifyCandidate[] = [];
  for (const c of clocks) {
    for (const s of stretches(c.centre - half, c.centre + half, lat, lon)) {
      // Sub-sub: an RP not already used as sign, star or sub lord first, then any RP.
      const used = [s.lords.sign, s.lords.star, s.lords.sub];
      const rank = (g: GrahaCode) =>
        !set.includes(g) ? 2 * set.length : set.indexOf(g) + (used.includes(g) ? set.length : 0);
      const best = [...s.subSubs].sort((a, b) => rank(a.lord) - rank(b.lord))[0];
      const pick = rank(best.lord) < 2 * set.length ? best : { from: s.from, to: s.to };
      const ms = Math.round((pick.from + pick.to) / 2 / SECOND_MS) * SECOND_MS;
      const lagna = kpLagna(ms, lat, lon);
      const lords = kpLords(lagna);
      const checks = rectifyChecks(lords, ms, set);
      const score = rectifyScore(checks);
      if (!usable(checks)) continue;
      const shown = wall(ms, c.offset(ms));
      candidates.push({
        clock: c.clock,
        start: wall(s.from, c.offset(s.from)),
        end: wall(s.to, c.offset(s.to)),
        suggested: shown,
        profileTime: wall(ms, zoneOffsetMinutes(ms, timeZone)),
        offsetMinutes: Math.round((Date.parse(`${shown}Z`) - recordedWallMs) / MINUTE_MS),
        includesRecorded: c.clock === 'recorded' && s.from <= recordedMs && recordedMs < s.to,
        lords,
        lagnaLongitude: round(lagna),
        lagnaSign: SIGNS[signOf(lagna) - 1],
        checks,
        score,
      });
    }
  }
  candidates.sort(
    (a, b) => b.score - a.score || Math.abs(a.offsetMinutes) - Math.abs(b.offsetMinutes),
  );
  const top = candidates.slice(0, KP_RECTIFY.maxCandidates);

  const lagna = kpLagna(recordedMs, lat, lon);
  const lords = kpLords(lagna);
  const checks = rectifyChecks(lords, recordedMs, set);
  const score = rectifyScore(checks);
  return {
    profileId: input.profileId,
    name: input.name,
    recorded: {
      time: wall(recordedMs, zoneOffsetMinutes(recordedMs, timeZone)),
      lagnaLongitude: round(lagna),
      lagnaSign: SIGNS[signOf(lagna) - 1],
      lords,
      checks,
      score,
      verdict: top.some((c) => c.score > score) ? 'doubtful' : 'fits',
    },
    judgement: {
      at: judgement.at,
      timeZone: judgement.timeZone,
      place: judgement.place,
      weekday: judgement.weekday,
      rulers: judgement.rulers,
      set,
    },
    windowMinutes: input.windowMinutes,
    warTime: war !== null ? KP_WAR_TIME_NOTE : null,
    candidates: top,
    notes: KP_RECTIFY_NOTES,
    source: {
      book: 'Astro Secrets & KP',
      part: 4,
      pages: '1–56, 62–76, 81; Part 1 pp.59–66, 80–85; Part 2 pp.173–179',
    },
  };
}
