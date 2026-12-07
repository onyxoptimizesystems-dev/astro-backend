/**
 * Shodashvarga — the 16 Parashari divisional charts (BPHS ch. 6–7). Each rule is data, so the
 * engine has no per-chart branches.
 *
 * A "counted" varga splits each sign into `division` equal parts. Part p (0-based) falls in
 * `first + p × step`, where `first` depends on the planet's sign — by its parity, modality or
 * element — and is either counted from that sign (`rel`, 0 = the same sign) or a fixed sign
 * (`abs`, 1 = Mesha). A "ranged" varga (Hora, Trimsamsa) maps degree ranges to fixed signs.
 */

export type SignGroup =
  'odd' | 'even' | 'movable' | 'fixed' | 'dual' | 'fire' | 'earth' | 'air' | 'water';

export type VargaStart = { rel: number } | { abs: number };

export interface CountedVarga {
  kind: 'counted';
  division: number;
  /** Signs advanced per part; 1 unless stated. */
  step?: number;
  /** Which property of the planet's sign picks the first sign; 'all' = every sign alike. */
  by: 'all' | 'parity' | 'modality' | 'element';
  first: Partial<Record<SignGroup | 'all', VargaStart>>;
}

export interface RangedVarga {
  kind: 'ranged';
  /** [upper bound of the degree range, sign] in order, for odd and even signs. */
  odd: [number, number][];
  even: [number, number][];
}

export interface VargaInfo {
  code: string;
  name: string;
  /** What the chart is read for. */
  signifies: string;
  rule: CountedVarga | RangedVarga;
}

export const VARGAS: VargaInfo[] = [
  {
    code: 'D1',
    name: 'Rashi',
    signifies: 'Body and the whole life',
    rule: { kind: 'counted', division: 1, by: 'all', first: { all: { rel: 0 } } },
  },
  {
    code: 'D2',
    name: 'Hora',
    signifies: 'Wealth',
    rule: {
      kind: 'ranged',
      odd: [
        [15, 5],
        [30, 4],
      ],
      even: [
        [15, 4],
        [30, 5],
      ],
    },
  },
  {
    code: 'D3',
    name: 'Drekkana',
    signifies: 'Siblings and courage',
    rule: { kind: 'counted', division: 3, step: 4, by: 'all', first: { all: { rel: 0 } } },
  },
  {
    code: 'D4',
    name: 'Chaturthamsa',
    signifies: 'Home, property and fortune',
    rule: { kind: 'counted', division: 4, step: 3, by: 'all', first: { all: { rel: 0 } } },
  },
  {
    code: 'D7',
    name: 'Saptamsa',
    signifies: 'Children',
    rule: {
      kind: 'counted',
      division: 7,
      by: 'parity',
      first: { odd: { rel: 0 }, even: { rel: 6 } },
    },
  },
  {
    code: 'D9',
    name: 'Navamsa',
    signifies: 'Spouse, dharma and inner strength',
    rule: {
      kind: 'counted',
      division: 9,
      by: 'element',
      first: { fire: { abs: 1 }, earth: { abs: 10 }, air: { abs: 7 }, water: { abs: 4 } },
    },
  },
  {
    code: 'D10',
    name: 'Dasamsa',
    signifies: 'Career and status',
    rule: {
      kind: 'counted',
      division: 10,
      by: 'parity',
      first: { odd: { rel: 0 }, even: { rel: 8 } },
    },
  },
  {
    code: 'D12',
    name: 'Dwadasamsa',
    signifies: 'Parents',
    rule: { kind: 'counted', division: 12, by: 'all', first: { all: { rel: 0 } } },
  },
  {
    code: 'D16',
    name: 'Shodasamsa',
    signifies: 'Vehicles and comforts',
    rule: {
      kind: 'counted',
      division: 16,
      by: 'modality',
      first: { movable: { abs: 1 }, fixed: { abs: 5 }, dual: { abs: 9 } },
    },
  },
  {
    code: 'D20',
    name: 'Vimsamsa',
    signifies: 'Spiritual practice',
    rule: {
      kind: 'counted',
      division: 20,
      by: 'modality',
      first: { movable: { abs: 1 }, fixed: { abs: 9 }, dual: { abs: 5 } },
    },
  },
  {
    code: 'D24',
    name: 'Chaturvimsamsa',
    signifies: 'Learning and education',
    rule: {
      kind: 'counted',
      division: 24,
      by: 'parity',
      first: { odd: { abs: 5 }, even: { abs: 4 } },
    },
  },
  {
    code: 'D27',
    name: 'Bhamsa',
    signifies: 'Strengths and weaknesses',
    rule: {
      kind: 'counted',
      division: 27,
      by: 'element',
      first: { fire: { abs: 1 }, earth: { abs: 4 }, air: { abs: 7 }, water: { abs: 10 } },
    },
  },
  {
    code: 'D30',
    name: 'Trimsamsa',
    signifies: 'Misfortunes and health troubles',
    rule: {
      kind: 'ranged',
      // Mars, Saturn, Jupiter, Mercury, Venus in odd signs; reversed in even signs.
      odd: [
        [5, 1],
        [10, 11],
        [18, 9],
        [25, 3],
        [30, 7],
      ],
      even: [
        [5, 2],
        [12, 6],
        [20, 12],
        [25, 10],
        [30, 8],
      ],
    },
  },
  {
    code: 'D40',
    name: 'Khavedamsa',
    signifies: 'Maternal legacy and auspicious effects',
    rule: {
      kind: 'counted',
      division: 40,
      by: 'parity',
      first: { odd: { abs: 1 }, even: { abs: 7 } },
    },
  },
  {
    code: 'D45',
    name: 'Akshavedamsa',
    signifies: 'Paternal legacy and character',
    rule: {
      kind: 'counted',
      division: 45,
      by: 'modality',
      first: { movable: { abs: 1 }, fixed: { abs: 5 }, dual: { abs: 9 } },
    },
  },
  {
    code: 'D60',
    name: 'Shashtiamsa',
    signifies: 'Past karma; read with every chart',
    rule: { kind: 'counted', division: 60, by: 'all', first: { all: { rel: 0 } } },
  },
];

/** Sign groups by sign number − 1 (Mesha first). */
export const SIGN_MODALITY = ['movable', 'fixed', 'dual'] as const;
export const SIGN_ELEMENT = ['fire', 'earth', 'air', 'water'] as const;
