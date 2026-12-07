/**
 * Kundli Milan: Ashtakoota guna matching plus Nadi, Bhakoot and Manglik checks. Pure — takes
 * each person's Moon longitude and Manglik result; all scoring comes from milan.constant.ts.
 */
import {
  BAD_TARAS,
  BHAKOOT_DOSHA_PAIRS,
  GANA_POINTS,
  GRAHAS,
  GrahaCode,
  KootaKey,
  KOOTAS,
  MAITRI_POINTS,
  MILAN_BANDS,
  MILAN_MAX,
  MILAN_NOTES,
  MilanRole,
  NAKSHATRA_SPAN,
  NAKSHATRA_TRAITS,
  NAKSHATRAS,
  PADA_SPAN,
  SIGN_LORDS,
  SIGN_TRAITS,
  SIGNS,
  TARA_NAMES,
  VARNA_RANK,
  VASHYA_POINTS,
  YONI_ORDER,
  YONI_POINTS,
} from '../constants';
import type { Koota, Milan, MilanDosha, MilanPerson } from '../interfaces/milan.interface';
import { houseFrom, signOf } from './chart.utils';

export interface MilanSide {
  profileId: string;
  name: string;
  /** Sidereal Moon longitude at birth. */
  moonLongitude: number;
  manglik: boolean;
  manglikNote: string;
}

interface Traits extends MilanPerson {
  sign: number;
  nak: number;
  lord: GrahaCode;
}

function traits(role: MilanRole, s: MilanSide): Traits {
  const sign = signOf(s.moonLongitude);
  const nak = Math.floor(s.moonLongitude / NAKSHATRA_SPAN);
  const t = NAKSHATRA_TRAITS[nak];
  const degInSign = s.moonLongitude - (sign - 1) * 30;
  const lord = SIGN_LORDS[sign - 1];
  return {
    role,
    profileId: s.profileId,
    name: s.name,
    moonSign: SIGNS[sign - 1],
    nakshatra: NAKSHATRAS[nak],
    nakshatraPada: Math.floor((s.moonLongitude % NAKSHATRA_SPAN) / PADA_SPAN) + 1,
    varna: SIGN_TRAITS[sign - 1].varna,
    vashya: SIGN_TRAITS[sign - 1].vashya[degInSign < 15 ? 0 : 1],
    yoni: t.yoni,
    gana: t.gana,
    nadi: t.nadi,
    moonSignLord: GRAHAS[lord].name,
    manglik: s.manglik,
    manglikNote: s.manglikNote,
    sign,
    nak,
    lord,
  };
}

/** Natural relation of graha `a` towards `b`. */
function relation(a: GrahaCode, b: GrahaCode): 'friend' | 'neutral' | 'enemy' {
  if (GRAHAS[a].friends.includes(b)) return 'friend';
  if (GRAHAS[a].enemies.includes(b)) return 'enemy';
  return 'neutral';
}

/** Tara number 1..9 counting from nakshatra `from` to `to` (both 0-based). */
export function taraOf(from: number, to: number): number {
  return (((to - from + 27) % 27) % 9) + 1;
}

const yoniIndex = (label: string) => YONI_ORDER.indexOf(label.split(' ')[0]);

type Scorer = (b: Traits, g: Traits) => Pick<Koota, 'points' | 'boy' | 'girl' | 'note'>;

const SCORERS: Record<KootaKey, Scorer> = {
  varna: (b, g) => {
    const ok = VARNA_RANK[b.varna] >= VARNA_RANK[g.varna];
    return {
      points: ok ? 1 : 0,
      boy: b.varna,
      girl: g.varna,
      note: ok
        ? "The boy's varna is equal to or above the girl's."
        : "The girl's varna is above the boy's.",
    };
  },
  vashya: (b, g) => {
    const points = VASHYA_POINTS[b.vashya][g.vashya];
    return {
      points,
      boy: b.vashya,
      girl: g.vashya,
      note: b.vashya === g.vashya ? 'Same vashya group.' : `${b.vashya} with ${g.vashya}.`,
    };
  },
  tara: (b, g) => {
    const toBoy = taraOf(g.nak, b.nak);
    const toGirl = taraOf(b.nak, g.nak);
    const good = [toBoy, toGirl].filter((t) => !BAD_TARAS.includes(t)).length;
    return {
      points: good * 1.5,
      boy: TARA_NAMES[toBoy - 1],
      girl: TARA_NAMES[toGirl - 1],
      note:
        good === 2
          ? 'Both taras are favourable.'
          : good === 1
            ? 'One tara is favourable, the other is not.'
            : 'Both taras fall on unfavourable counts.',
    };
  },
  yoni: (b, g) => {
    const points = YONI_POINTS[yoniIndex(b.yoni)][yoniIndex(g.yoni)];
    const word = ['sworn enemies', 'unfriendly', 'neutral', 'friendly', 'the same'][points];
    return { points, boy: b.yoni, girl: g.yoni, note: `The yonis are ${word}.` };
  },
  grahaMaitri: (b, g) => {
    if (b.lord === g.lord) {
      return {
        points: 5,
        boy: b.moonSignLord,
        girl: g.moonSignLord,
        note: 'Both Moon signs have the same lord.',
      };
    }
    const views = [relation(b.lord, g.lord), relation(g.lord, b.lord)].sort();
    return {
      points: MAITRI_POINTS[views.join('+')],
      boy: b.moonSignLord,
      girl: g.moonSignLord,
      note: `${b.moonSignLord} and ${g.moonSignLord} are ${views[0] === views[1] ? `mutual ${views[0]}s` : `${views[0]} and ${views[1]} to each other`}.`,
    };
  },
  gana: (b, g) => ({
    points: GANA_POINTS[b.gana][g.gana],
    boy: b.gana,
    girl: g.gana,
    note: b.gana === g.gana ? 'Same gana.' : `${b.gana} boy with ${g.gana} girl.`,
  }),
  bhakoot: (b, g) => {
    const pair = `${houseFrom(g.sign, b.sign)}/${houseFrom(b.sign, g.sign)}`;
    const dosha = BHAKOOT_DOSHA_PAIRS.includes(pair);
    return {
      points: dosha ? 0 : 7,
      boy: b.moonSign,
      girl: g.moonSign,
      note: dosha
        ? `The Moon signs are ${pair} from each other — Bhakoot dosha.`
        : `The Moon signs are ${pair} from each other.`,
    };
  },
  nadi: (b, g) => {
    const same = b.nadi === g.nadi;
    return {
      points: same ? 0 : 8,
      boy: b.nadi,
      girl: g.nadi,
      note: same ? 'Same nadi — Nadi dosha.' : 'Different nadis.',
    };
  },
};

function doshas(b: Traits, g: Traits, kootas: Koota[]): MilanDosha[] {
  const score = (k: KootaKey) => kootas.find((x) => x.key === k)!.points;

  const nadiPresent = score('nadi') === 0;
  const nadiCancel =
    b.nak === g.nak && b.nakshatraPada !== g.nakshatraPada
      ? 'same nakshatra in different padas'
      : b.sign === g.sign && b.nak !== g.nak
        ? 'same Moon sign with different nakshatras'
        : b.nak === g.nak && b.sign !== g.sign
          ? 'same nakshatra in different Moon signs'
          : null;

  const bhakootPresent = score('bhakoot') === 0;
  const lordsFriendly =
    b.lord === g.lord ||
    (relation(b.lord, g.lord) === 'friend' && relation(g.lord, b.lord) === 'friend');

  const manglikMatch = b.manglik === g.manglik;
  return [
    {
      name: 'Nadi dosha',
      present: nadiPresent,
      cancelled: nadiPresent && !!nadiCancel,
      note: !nadiPresent
        ? 'Different nadis — no Nadi dosha.'
        : nadiCancel
          ? `Both are ${b.nadi} nadi, but it is traditionally cancelled: ${nadiCancel}.`
          : `Both are ${b.nadi} nadi. Traditionally the most serious koota to fail.`,
    },
    {
      name: 'Bhakoot dosha',
      present: bhakootPresent,
      cancelled: bhakootPresent && lordsFriendly,
      note: !bhakootPresent
        ? 'The Moon signs sit well from each other — no Bhakoot dosha.'
        : lordsFriendly
          ? `Present, but the Moon-sign lords (${b.moonSignLord}, ${g.moonSignLord}) are ${b.lord === g.lord ? 'the same' : 'mutual friends'}, which traditionally cancels it.`
          : 'The Moon signs fall 2/12, 5/9 or 6/8 from each other.',
    },
    {
      name: 'Manglik match',
      present: !manglikMatch,
      cancelled: false,
      note: manglikMatch
        ? b.manglik
          ? 'Both are Manglik, which traditionally balances out.'
          : 'Neither is Manglik.'
        : `${b.manglik ? b.name : g.name} is Manglik and the other is not; traditionally both should match.`,
    },
  ];
}

export function kundliMilan(boySide: MilanSide, girlSide: MilanSide): Milan {
  const b = traits('boy', boySide);
  const g = traits('girl', girlSide);
  const kootas: Koota[] = KOOTAS.map((k) => ({
    key: k.key,
    name: k.name,
    meaning: k.meaning,
    max: k.max,
    ...SCORERS[k.key](b, g),
  }));
  const total = kootas.reduce((sum, k) => sum + k.points, 0);
  const { band, label, text } = MILAN_BANDS.find((x) => total >= x.from)!;
  const person = ({ sign, nak, lord, ...p }: Traits): MilanPerson => p;
  return {
    boy: person(b),
    girl: person(g),
    kootas,
    total,
    max: MILAN_MAX,
    verdict: { band, label, text },
    doshas: doshas(b, g, kootas),
    notes: MILAN_NOTES,
  };
}
