export const DIRECTIONS_8 = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'] as const;
export type Direction8 = (typeof DIRECTIONS_8)[number];

/** 8 directions + centre. `C` = Brahmasthan. */
export type ZoneCode8 = Direction8 | 'C';

export const ZONES_16 = [
  'N',
  'NNE',
  'NE',
  'ENE',
  'E',
  'ESE',
  'SE',
  'SSE',
  'S',
  'SSW',
  'SW',
  'WSW',
  'W',
  'WNW',
  'NW',
  'NNW',
] as const;
export type Zone16 = (typeof ZONES_16)[number];

export interface DirectionInfo {
  code: ZoneCode8;
  nameEn: string;
  nameHi: string;
  sanskrit: string;
  /** Centre bearing in degrees clockwise from true north (null for centre). */
  bearingDeg: number | null;
  deity: string;
  planet: string | null;
  /** Pancha-bhoota element — traditionally assigned to the corners and centre. */
  element: 'water' | 'fire' | 'earth' | 'air' | 'space' | null;
}

export const DIRECTIONS: readonly DirectionInfo[] = [
  {
    code: 'N',
    nameEn: 'North',
    nameHi: 'उत्तर',
    sanskrit: 'Uttara',
    bearingDeg: 0,
    deity: 'Kubera',
    planet: 'Mercury',
    element: null,
  },
  {
    code: 'NE',
    nameEn: 'North-East',
    nameHi: 'ईशान',
    sanskrit: 'Ishanya',
    bearingDeg: 45,
    deity: 'Ishana (Shiva)',
    planet: 'Jupiter',
    element: 'water',
  },
  {
    code: 'E',
    nameEn: 'East',
    nameHi: 'पूर्व',
    sanskrit: 'Purva',
    bearingDeg: 90,
    deity: 'Indra',
    planet: 'Sun',
    element: null,
  },
  {
    code: 'SE',
    nameEn: 'South-East',
    nameHi: 'आग्नेय',
    sanskrit: 'Agneya',
    bearingDeg: 135,
    deity: 'Agni',
    planet: 'Venus',
    element: 'fire',
  },
  {
    code: 'S',
    nameEn: 'South',
    nameHi: 'दक्षिण',
    sanskrit: 'Dakshina',
    bearingDeg: 180,
    deity: 'Yama',
    planet: 'Mars',
    element: null,
  },
  {
    code: 'SW',
    nameEn: 'South-West',
    nameHi: 'नैऋत्य',
    sanskrit: 'Nairutya',
    bearingDeg: 225,
    deity: 'Nirriti',
    planet: 'Rahu',
    element: 'earth',
  },
  {
    code: 'W',
    nameEn: 'West',
    nameHi: 'पश्चिम',
    sanskrit: 'Paschima',
    bearingDeg: 270,
    deity: 'Varuna',
    planet: 'Saturn',
    element: null,
  },
  {
    code: 'NW',
    nameEn: 'North-West',
    nameHi: 'वायव्य',
    sanskrit: 'Vayavya',
    bearingDeg: 315,
    deity: 'Vayu',
    planet: 'Moon',
    element: 'air',
  },
  {
    code: 'C',
    nameEn: 'Centre (Brahmasthan)',
    nameHi: 'ब्रह्मस्थान',
    sanskrit: 'Brahmasthana',
    bearingDeg: null,
    deity: 'Brahma',
    planet: null,
    element: 'space',
  },
];

export interface ZoneInfo {
  code: Zone16;
  parent: Direction8;
  startDeg: number;
  endDeg: number;
}

/** 16 zones of 22.5° each, N centred on 0°. */
export const ZONES: readonly ZoneInfo[] = ZONES_16.map((code, i) => {
  const center = i * 22.5;
  const parentIndex = Math.round(center / 45) % 8;
  return {
    code,
    parent: DIRECTIONS_8[parentIndex],
    startDeg: (center - 11.25 + 360) % 360,
    endDeg: (center + 11.25) % 360,
  };
});
