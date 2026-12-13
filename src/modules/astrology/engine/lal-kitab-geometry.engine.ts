/**
 * Lal Kitab chart geometry: who sits where, aspects, house relations and sleeping
 * houses/planets. Pure; works on a planet → house map (house 1 = Aries, signs ignored).
 */
import {
  GRAHA_ORDER,
  GrahaCode,
  LK_DRISHTI,
  LK_HOUSE_INFO,
  LK_HOUSE_RELATIONS,
  LK_HOUSES,
  LK_PLANETS,
  LK_RELATION_KINDS,
} from '../constants';
import type { LkAspect, LkHouseState, LkRelation } from '../interfaces/lal-kitab.interface';

export type LkPlacement = Record<GrahaCode, number>;

export const occupants = (p: LkPlacement, house: number): GrahaCode[] =>
  GRAHA_ORDER.filter((g) => p[g] === house);

export const together = (p: LkPlacement, a: GrahaCode, b: GrahaCode) => p[a] === p[b];

export function friendship(a: GrahaCode, b: GrahaCode): 'friend' | 'enemy' | 'equal' {
  const A = LK_PLANETS[a];
  const B = LK_PLANETS[b];
  if (A.enemies.includes(b) || B.enemies.includes(a)) return 'enemy';
  if (A.friends.includes(b) || B.friends.includes(a)) return 'friend';
  return 'equal';
}

export const isEnemy = (a: GrahaCode, b: GrahaCode) => friendship(a, b) === 'enemy';

/** Aspects (drishti) from occupied houses (AS p27–29). */
export function aspects(p: LkPlacement): LkAspect[] {
  return LK_DRISHTI.map((d) => ({
    from: d.from,
    to: d.to,
    pct: d.pct,
    planets: occupants(p, d.from),
    targets: occupants(p, d.to),
  })).filter((a) => a.planets.length > 0);
}

/**
 * Houses that keep a planet in `house` awake; it sleeps when all of them are empty (AS p26–27).
 * 2 needs 10; 9 and 10 need 2 (p27); 11 needs 3 (the p26 example of Venus). Houses with their own
 * sight need a planet where they look. 7 and 12 have no rule of their own, so the p26 verse
 * applies: with 1–6 all empty the later houses sleep.
 */
export function wakersOf(house: number): number[] {
  if (house === 2) return [10];
  if (house === 9 || house === 10) return [2];
  if (house === 11) return [3];
  const drishti = LK_DRISHTI.filter((d) => d.from === house).map((d) => d.to);
  return drishti.length ? drishti : [1, 2, 3, 4, 5, 6];
}

/** A planet in its own or pakka house is always awake (AS p26). */
export const planetSleeping = (p: LkPlacement, g: GrahaCode) =>
  !LK_PLANETS[g].own.includes(p[g]) &&
  !LK_PLANETS[g].pakka.includes(p[g]) &&
  wakersOf(p[g]).every((h) => occupants(p, h).length === 0);

export function houseStates(p: LkPlacement): LkHouseState[] {
  return LK_HOUSES.map((house) => {
    const planets = occupants(p, house);
    const aspectedBy = LK_DRISHTI.filter((d) => d.to === house).flatMap((d) =>
      occupants(p, d.from).map((planet) => ({ planet, from: d.from, pct: d.pct })),
    );
    return {
      house,
      planets,
      karak: LK_HOUSE_INFO[house].karak,
      waker: LK_HOUSE_INFO[house].waker,
      sleeping: planets.length === 0 && aspectedBy.length === 0,
      aspectedBy,
    };
  });
}

/** Relation kinds from house `a` to house `b`, per the AS p31 table. */
export const relationKinds = (a: number, b: number) =>
  LK_RELATION_KINDS.filter((k) => LK_HOUSE_RELATIONS[a][k].includes(b));

/**
 * Relations from each planet to every planet in another house, as the AS p31 table's "अ" row
 * of its house lists them (one direction per entry). Pairs with no relation are left out.
 */
export function relations(p: LkPlacement): LkRelation[] {
  const out: LkRelation[] = [];
  for (const a of GRAHA_ORDER) {
    for (const b of GRAHA_ORDER) {
      if (p[a] === p[b]) continue;
      const kinds = relationKinds(p[a], p[b]);
      if (!kinds.length) continue;
      out.push({
        from: a,
        fromHouse: p[a],
        to: b,
        toHouse: p[b],
        kinds,
        friendship: friendship(a, b),
      });
    }
  }
  return out;
}

/** Planets that aspect house `h` (drishti only). */
export const aspectersOf = (p: LkPlacement, h: number): GrahaCode[] =>
  LK_DRISHTI.filter((d) => d.to === h).flatMap((d) => occupants(p, d.from));

/** Moon chart: the Moon's house becomes house 1 (AS p39). */
export function moonChart(p: LkPlacement): LkPlacement {
  const m = p.Mo;
  return Object.fromEntries(GRAHA_ORDER.map((g) => [g, ((p[g] - m + 12) % 12) + 1])) as LkPlacement;
}
