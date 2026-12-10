/**
 * KP Ruling Planets (RP) at the moment of judgement, and what they point to:
 *  - the RPs are the lords of the lagna's star and sign, the Moon's star and sign, and the day
 *    (sunrise to sunrise), strongest in that order, plus the lagna's sub lord (KP2 pp.117–130;
 *    KP6 PDF71, 102, 135–137);
 *  - Rahu or Ketu joined with an RP, in an RP's sign or aspected by an RP acts for it and is
 *    stronger than it (KP2 p.128–129; KP6 PDF6–7, 136–137);
 *  - an RP in the star of a retrograde planet is rejected; a retrograde RP gives results only
 *    after it turns direct (KP2 pp.128–130; KP6 PDF31, 71, 140);
 *  - a day suits when its weekday lord, the Moon's star lord and sign lord are all RPs
 *    (KP6 PDF31, 82–83, 145, 216); the time, when the lagna's sign, star and sub lords are
 *    (KP5 pp.178–180; KP6 PDF67–69).
 * Pure — no Nest, DB or HTTP.
 */
import {
  GRAHA_ORDER,
  GrahaCode,
  KP_RULING,
  NAKSHATRA_SPAN,
  NAKSHATRAS,
  SIGN_LORDS,
  SIGNS,
  WEEKDAYS,
} from '../constants';
import type {
  KpLagnaWindow,
  KpRuler,
  KpRulerRole,
  KpRulingDay,
  KpRulingPlanets,
  KpText,
} from '../interfaces/kp.interface';
import { signOf } from './chart.utils';
import { grahaState, krishnamurtiAyanamsa, lahiriAyanamsa, norm360 } from './ephemeris.engine';
import { aspects, kpLords } from './kp.engine';
import { tropicalAscendant } from './lagna.engine';
import { sunTimes } from './panchang.engine';
import { DAY_MS, previousDate, weekdayOf, zoneDate, zoneTime } from './time.utils';

export interface KpRulingInput {
  utcMs: number;
  latitude: number;
  longitude: number;
  timeZone: string;
  place: { id: string; name: string };
}

/** Weekday lords, Sunday first. */
const DAY_LORDS: GrahaCode[] = ['Su', 'Mo', 'Ma', 'Me', 'Ju', 'Ve', 'Sa'];
const NODES: GrahaCode[] = ['Ra', 'Ke'];
const HOUR_MS = 3_600_000;
const MINUTE_MS = 60_000;
const round = (x: number) => Math.round(x * 1e6) / 1e6;

export const KP_RULING_NOTES: KpText[] = [
  {
    text: 'Ruling Planets are the lords of the moment: lagna star and sign, Moon star and sign, the day, and the lagna sub.',
    textHi:
      'शासक ग्रह इस क्षण के स्वामी हैं: लग्न का नक्षत्र और राशि, चंद्र का नक्षत्र और राशि, वार, और लग्न का उप-स्वामी।',
  },
  {
    text: 'A matter happens in the periods of its significators that are also Ruling Planets (fruitful significators).',
    textHi: 'विषय उन कारकों की दशा में होता है जो शासक ग्रह भी हैं (फलदायी कारक)।',
  },
  {
    text: 'Rahu or Ketu linked to a Ruling Planet acts for it and is stronger. A Ruling Planet in a retrograde planet’s star is left out.',
    textHi:
      'शासक ग्रह से जुड़ा राहु या केतु उसका प्रतिनिधि बनता है और अधिक बलवान होता है। वक्री ग्रह के नक्षत्र में स्थित शासक ग्रह छोड़ दिया जाता है।',
  },
];

/** Sidereal longitudes on the KP ayanamsa, with retrograde flags, at one moment. */
export function positions(ms: number) {
  const shift = lahiriAyanamsa(ms) - krishnamurtiAyanamsa(ms);
  return new Map(
    GRAHA_ORDER.map((g) => {
      const s = grahaState(g, ms);
      return [g, { longitude: norm360(s.longitude + shift), retrograde: s.speed < 0 }] as const;
    }),
  );
}

/** Lagna on the KP ayanamsa. */
export const kpLagna = (ms: number, lat: number, lon: number) =>
  norm360(tropicalAscendant(ms, lat, lon) - krishnamurtiAyanamsa(ms));
const kpMoon = (ms: number) =>
  norm360(grahaState('Mo', ms).longitude + lahiriAyanamsa(ms) - krishnamurtiAyanamsa(ms));

/** The weekday lord, counting the day from sunrise. */
export function dayLordAt(ms: number, input: KpRulingInput): { lord: GrahaCode; date: string } {
  const date = zoneDate(ms, input.timeZone);
  const rise = sunTimes(date, input).rise;
  const day = rise !== null && ms < rise ? previousDate(date) : date;
  return { lord: DAY_LORDS[weekdayOf(day)], date: day };
}

/** Rulers in strength order, before the nodes and the rejection check. */
function baseRulers(lagnaLon: number, moonLon: number, dayLord: GrahaCode) {
  const l = kpLords(lagnaLon);
  const m = kpLords(moonLon);
  const roles: [KpRulerRole, GrahaCode][] = [
    ['lagna-star', l.star],
    ['lagna-sign', l.sign],
    ['moon-star', m.star],
    ['moon-sign', m.sign],
    ['day', dayLord],
    ['lagna-sub', l.sub],
  ];
  const byGraha = new Map<GrahaCode, KpRulerRole[]>();
  for (const [role, g] of roles) byGraha.set(g, [...(byGraha.get(g) ?? []), role]);
  return [...byGraha.entries()].map(([graha, r]) => ({ graha, roles: r }));
}

/**
 * Rahu or Ketu acts for a ruler it is joined with, sits in the sign of, or is aspected by —
 * checked in that order against the rulers, strongest ruler first.
 */
function nodeLink(
  node: GrahaCode,
  rulers: GrahaCode[],
  pos: ReturnType<typeof positions>,
): KpRuler['node'] {
  const sign = signOf(pos.get(node)!.longitude);
  const signOfG = (g: GrahaCode) => signOf(pos.get(g)!.longitude);
  const planets = rulers.filter((g) => !NODES.includes(g));
  const joined = planets.find((g) => signOfG(g) === sign);
  if (joined) return { for: joined, via: 'conjunction' };
  const owner = planets.find((g) => SIGN_LORDS[sign - 1] === g);
  if (owner) return { for: owner, via: 'sign' };
  const aspecting = planets.find((g) => aspects(g, signOfG(g), sign, false));
  return aspecting ? { for: aspecting, via: 'aspect' } : null;
}

/** Ruling Planets with node stand-ins placed just before the planet they act for. */
export function rulingPlanets(
  lagnaLon: number,
  moonLon: number,
  dayLord: GrahaCode,
  pos: ReturnType<typeof positions>,
): KpRuler[] {
  const base = baseRulers(lagnaLon, moonLon, dayLord);
  const graded = (graha: GrahaCode, roles: KpRulerRole[], node: KpRuler['node']): KpRuler => {
    const starLord = kpLords(pos.get(graha)!.longitude).star;
    const isNode = NODES.includes(graha);
    return {
      graha,
      roles,
      node,
      retrograde: !isNode && pos.get(graha)!.retrograde,
      rejected: !NODES.includes(starLord) && starLord !== graha && pos.get(starLord)!.retrograde,
    };
  };
  const out: KpRuler[] = [];
  const baseGrahas = base.map((b) => b.graha);
  const links = NODES.filter((n) => !baseGrahas.includes(n)).map((n) => ({
    node: n,
    link: nodeLink(n, baseGrahas, pos),
  }));
  for (const b of base) {
    for (const { node, link } of links) if (link?.for === b.graha) out.push(graded(node, [], link));
    out.push(graded(b.graha, b.roles, null));
  }
  return out;
}

/** Days ahead (from today) whose weekday lord, Moon star lord and sign lord are all in `set`. */
function rulingDays(set: GrahaCode[], input: KpRulingInput): KpRulingDay[] {
  const out: KpRulingDay[] = [];
  const today = zoneDate(input.utcMs, input.timeZone);
  for (let i = 0; i < KP_RULING.dayHorizon && out.length < KP_RULING.maxDays; i++) {
    const date = zoneDate(Date.parse(`${today}T12:00:00Z`) + i * DAY_MS, 'UTC');
    const dayLord = DAY_LORDS[weekdayOf(date)];
    if (!set.includes(dayLord)) continue;
    const rise = sunTimes(date, input).rise ?? Date.parse(`${date}T00:00:00Z`);
    for (let t = rise; t < rise + DAY_MS; t += KP_RULING.moonStepHours * HOUR_MS) {
      if (t < input.utcMs - KP_RULING.moonStepHours * HOUR_MS) continue;
      const m = kpLords(kpMoon(t));
      if (set.includes(m.star) && set.includes(m.sign)) {
        out.push({
          date,
          dayLord,
          moonStar: m.star,
          moonSign: m.sign,
          from: zoneTime(Math.max(t, input.utcMs), input.timeZone),
        });
        break;
      }
    }
  }
  return out;
}

/** Times in the next day when the lagna's sign, star and sub lords are all in `set`. */
function lagnaWindows(set: GrahaCode[], input: KpRulingInput): KpLagnaWindow[] {
  const local = (ms: number) => `${zoneDate(ms, input.timeZone)}T${zoneTime(ms, input.timeZone)}`;
  const out: KpLagnaWindow[] = [];
  let open: { start: number; sign: GrahaCode; star: GrahaCode; sub: GrahaCode } | null = null;
  const end = input.utcMs + KP_RULING.lagnaHorizonHours * HOUR_MS;
  for (let t = input.utcMs; t <= end; t += KP_RULING.lagnaStepMinutes * MINUTE_MS) {
    const l = kpLords(kpLagna(t, input.latitude, input.longitude));
    const fits = set.includes(l.sign) && set.includes(l.star) && set.includes(l.sub);
    const same = open && open.sign === l.sign && open.star === l.star && open.sub === l.sub;
    if (open && (!fits || !same)) {
      out.push({
        start: local(open.start),
        end: local(t),
        sign: open.sign,
        star: open.star,
        sub: open.sub,
      });
      open = null;
      if (out.length >= KP_RULING.maxLagnaWindows) break;
    }
    if (fits && !open) open = { start: t, sign: l.sign, star: l.star, sub: l.sub };
  }
  if (open && out.length < KP_RULING.maxLagnaWindows)
    out.push({
      start: local(open.start),
      end: local(end),
      sign: open.sign,
      star: open.star,
      sub: open.sub,
    });
  return out;
}

export function kpRulingPlanets(input: KpRulingInput): KpRulingPlanets {
  const { utcMs } = input;
  const pos = positions(utcMs);
  const lagnaLon = kpLagna(utcMs, input.latitude, input.longitude);
  const moonLon = pos.get('Mo')!.longitude;
  const day = dayLordAt(utcMs, input);
  const rulers = rulingPlanets(lagnaLon, moonLon, day.lord, pos);
  const set = rulers.filter((r) => !r.rejected).map((r) => r.graha);
  return {
    at: `${zoneDate(utcMs, input.timeZone)}T${zoneTime(utcMs, input.timeZone)}`,
    timeZone: input.timeZone,
    place: input.place,
    weekday: WEEKDAYS[weekdayOf(day.date)].english,
    lagna: {
      longitude: round(lagnaLon),
      sign: SIGNS[signOf(lagnaLon) - 1],
      lords: kpLords(lagnaLon),
    },
    moon: {
      longitude: round(moonLon),
      sign: SIGNS[signOf(moonLon) - 1],
      nakshatra: NAKSHATRAS[Math.floor(moonLon / NAKSHATRA_SPAN)],
      lords: kpLords(moonLon),
    },
    rulers,
    set,
    days: rulingDays(set, input),
    lagnaWindows: lagnaWindows(set, input),
    notes: KP_RULING_NOTES,
    source: {
      book: 'Astro Secrets & KP',
      part: 2,
      pages: '117–130; Part 6 PDF pp.31, 67–71, 135–140',
    },
  };
}
