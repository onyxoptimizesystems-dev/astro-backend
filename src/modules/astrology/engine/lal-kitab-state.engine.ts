/**
 * Lal Kitab planet states and chart-level grammar facts: pakka/uchch/neech, tone, kayam,
 * grahphal vs rashiphal, Mars nek/bad, masnui, sathi, binmukabil, special effects, scapegoats.
 * Pure; works on a planet → house map.
 */
import {
  GRAHA_ORDER,
  GrahaCode,
  LK_MASNUI,
  LK_PLANET_NAMES,
  LK_PLANETS,
  LK_SCAPEGOAT,
  LK_SPECIAL_EFFECTS,
} from '../constants';
import type { LkMasnui, LkNote, LkPlanet } from '../interfaces/lal-kitab.interface';
import {
  aspectersOf,
  isEnemy,
  LkPlacement,
  occupants,
  planetSleeping,
  together,
} from './lal-kitab-geometry.engine';

const n = (g: GrahaCode) => LK_PLANET_NAMES[g];
const note = (code: string, en: string, hi: string, source: string): LkNote => ({
  code,
  en,
  hi,
  source,
});

/** Special effects that apply in this chart (AS p54). */
export function specialEffects(p: LkPlacement) {
  return LK_SPECIAL_EFFECTS.filter(
    (e) => p[e.planet] === e.house && !(e.unless && p[e.unless.planet] === e.unless.house),
  );
}

export function masnui(p: LkPlacement): LkMasnui[] {
  return LK_MASNUI.filter((m) => together(p, m.of[0], m.of[1])).map((m) => ({
    of: m.of,
    house: p[m.of[0]],
    acts: m.acts,
    en: m.noteEn,
    hi: m.noteHi,
  }));
}

/** Mars good (nek) or bad (AS p6, p161; LKE p17). */
export function marsKind(p: LkPlacement): { kind: 'nek' | 'bad'; reasons: LkNote[] } {
  const reasons: LkNote[] = [];
  if (p.Ma === 4 || p.Ma === 8)
    reasons.push(note('mars-house', `Mars in house ${p.Ma}`, `मंगल खाना ${p.Ma} में`, 'AS p55, p161'));
  if (together(p, 'Su', 'Sa'))
    reasons.push(
      note('mars-su-sa', 'Sun and Saturn together make Mars bad', 'सूर्य+शनि साथ — मंगल बद', 'AS p6'),
    );
  if (reasons.length) return { kind: 'bad', reasons };
  if (together(p, 'Su', 'Me'))
    reasons.push(
      note('mars-su-me', 'Sun and Mercury together make Mars good', 'सूर्य+बुध साथ — मंगल नेक', 'AS p6'),
    );
  return { kind: 'nek', reasons };
}

/** Per-planet state, tone and reasons. */
export function planetStates(p: LkPlacement): LkPlanet[] {
  const effects = specialEffects(p);
  const mars = marsKind(p);
  return GRAHA_ORDER.map((g) => {
    const info = LK_PLANETS[g];
    const house = p[g];
    const withs = occupants(p, house).filter((o) => o !== g);
    const pakka = info.pakka.includes(house);
    const uchch = info.uchch.includes(house);
    const neech = info.neech.includes(house);
    const goodHouse = info.good.includes(house);
    const enemyWith = withs.filter((o) => isEnemy(g, o));
    const enemyAspect = aspectersOf(p, house).filter((o) => o !== g && isEnemy(g, o));
    const enemyInPakka = info.pakka
      .filter((h) => h !== house)
      .flatMap((h) => occupants(p, h).filter((o) => isEnemy(g, o)));
    const exaltedBy = effects
      .filter((e) => e.target === g && e.effect === 'exalts')
      .map((e) => e.planet);
    const ruinedBy = effects
      .filter((e) => e.target === g && e.effect === 'ruins')
      .map((e) => e.planet);

    const reasons: LkNote[] = [];
    const nm = n(g);
    if (pakka)
      reasons.push(
        note(
          'pakka',
          `${nm.en} in its pakka ghar ${house}`,
          `${nm.hi} पक्के घर ${house} में`,
          'AS p6, p14',
        ),
      );
    if (uchch)
      reasons.push(
        note('uchch', `${nm.en} exalted in ${house}`, `${nm.hi} खाना ${house} में उच्च`, 'AS p14'),
      );
    if (neech)
      reasons.push(
        note('neech', `${nm.en} debilitated in ${house}`, `${nm.hi} खाना ${house} में नीच`, 'AS p14'),
      );
    if (!uchch && !neech)
      reasons.push(
        goodHouse
          ? note(
              'good-house',
              `House ${house} is usually good for ${nm.en}`,
              `खाना ${house} ${nm.hi} के लिए आम तौर पर अच्छा`,
              'AS p55',
            )
          : note(
              'bad-house',
              `House ${house} is usually weak for ${nm.en}`,
              `खाना ${house} ${nm.hi} के लिए आम तौर पर मंदा`,
              'AS p55',
            ),
      );
    for (const e of enemyWith)
      reasons.push(
        note(
          'enemy-with',
          `Shares the house with enemy ${n(e).en}`,
          `शत्रु ${n(e).hi} साथ बैठा`,
          'AS p7; LKE p2',
        ),
      );
    for (const e of [...new Set(enemyInPakka)])
      reasons.push(
        note(
          'enemy-in-pakka',
          `Enemy ${n(e).en} sits in its pakka ghar`,
          `इसके पक्के घर में शत्रु ${n(e).hi}`,
          'LKE p3',
        ),
      );
    for (const e of exaltedBy)
      reasons.push(
        note(
          'exalted-by',
          `${n(e).en} in ${p[e]} makes it act exalted`,
          `${n(e).hi} खाना ${p[e]} में — उच्च फल`,
          'AS p54',
        ),
      );
    for (const e of ruinedBy)
      reasons.push(
        note(
          'ruined-by',
          `${n(e).en} in ${p[e]} spoils it`,
          `${n(e).hi} खाना ${p[e]} में — मंदा`,
          'AS p54',
        ),
      );
    if (g === 'Ma')
      reasons.push(
        mars.kind === 'nek'
          ? note('mars-nek', 'Mars acts as Mars-good (nek)', 'मंगल नेक', 'AS p6')
          : note('mars-bad', 'Mars acts as Mars-bad', 'मंगल बद', 'AS p6'),
      );

    let score = 0;
    if (uchch || exaltedBy.length) score += 2;
    if (pakka) score += 1;
    if (!uchch && !neech) score += goodHouse ? 1 : -1;
    if (neech) score -= 2;
    score -= enemyWith.length + new Set(enemyInPakka).size + ruinedBy.length * 2;
    if (g === 'Ma' && mars.kind === 'bad') score -= 1;
    const tone = score >= 1 ? 'good' : score <= -1 ? 'bad' : 'mixed';

    return {
      code: g,
      house,
      with: withs,
      pakka,
      uchch,
      neech,
      goodHouse,
      grahphal: (pakka || uchch || neech) && withs.length === 0,
      kayam: enemyWith.length === 0 && enemyAspect.length === 0,
      sleeping: planetSleeping(p, g),
      enemyInPakka: [...new Set(enemyInPakka)],
      exaltedBy,
      ruinedBy,
      tone,
      reasons,
      age: info.age,
      wakeEn: info.wakeEn,
      wakeHi: info.wakeHi,
    };
  });
}

/**
 * Planets that have swapped houses (sathi, AS p12): each sits in the other's own-sign or pakka
 * house, or in its exalted or debilitated one. The last two do not count when both planets are
 * already in a home of their own (Sun 1 with Saturn 7): nothing has been swapped there.
 */
export function sathi(p: LkPlacement): [GrahaCode, GrahaCode][] {
  const home = (g: GrahaCode, h: number) =>
    LK_PLANETS[g].own.includes(h) || LK_PLANETS[g].pakka.includes(h);
  const sign = (g: GrahaCode, h: number) =>
    home(g, h) || LK_PLANETS[g].uchch.includes(h) || LK_PLANETS[g].neech.includes(h);
  const settled = (g: GrahaCode) => home(g, p[g]) || LK_PLANETS[g].uchch.includes(p[g]);
  const out: [GrahaCode, GrahaCode][] = [];
  GRAHA_ORDER.forEach((a, i) =>
    GRAHA_ORDER.slice(i + 1).forEach((b) => {
      if (p[a] === p[b]) return;
      const homes = home(b, p[a]) && home(a, p[b]);
      const signs = sign(b, p[a]) && sign(a, p[b]) && !(settled(a) && settled(b));
      if (homes || signs) out.push([a, b]);
    }),
  );
  return out;
}

/** Friends set against each other: a planet hostile to both shares a house with one (AS p12). */
export function binmukabil(p: LkPlacement) {
  const out: { pair: [GrahaCode, GrahaCode]; enemy: GrahaCode }[] = [];
  GRAHA_ORDER.forEach((a, i) =>
    GRAHA_ORDER.slice(i + 1).forEach((b) => {
      if (p[a] === p[b] || isEnemy(a, b) || !LK_PLANETS[a].friends.includes(b)) return;
      for (const c of GRAHA_ORDER) {
        if (c === a || c === b || !isEnemy(c, a) || !isEnemy(c, b)) continue;
        if (p[c] === p[a] || p[c] === p[b]) out.push({ pair: [a, b], enemy: c });
      }
    }),
  );
  return out;
}

/** Enemy pairs in different houses: the earlier house acts on the later (AS p32). */
export function earlierLater(p: LkPlacement) {
  const out: { earlier: GrahaCode; later: GrahaCode; earlierHouse: number; laterHouse: number }[] =
    [];
  GRAHA_ORDER.forEach((a, i) =>
    GRAHA_ORDER.slice(i + 1).forEach((b) => {
      if (p[a] === p[b] || !isEnemy(a, b)) return;
      const [e, l] = p[a] < p[b] ? [a, b] : [b, a];
      out.push({ earlier: e, later: l, earlierHouse: p[e], laterHouse: p[l] });
    }),
  );
  return out;
}

/** Who feels the harm of each troubled planet (AS p12); shown as "look after", never as harm. */
export const scapegoats = (planets: LkPlanet[]) =>
  planets
    .filter((x) => x.tone === 'bad')
    .map((x) => ({ planet: x.code, passesTo: LK_SCAPEGOAT[x.code] }));
