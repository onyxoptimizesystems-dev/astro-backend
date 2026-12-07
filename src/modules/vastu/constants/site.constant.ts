/**
 * Answers the user gives about the land and the building that cannot be read
 * from the drawing (Saral Vastu Shastra, ch. 1–3, 5–6). Every list here is
 * also the option list the app shows.
 */

/** भूमि का रंग (p.11, 17). */
export const SOIL_COLOURS = ['white', 'red', 'green', 'black'] as const;
export type SoilColour = (typeof SOIL_COLOURS)[number];

/** Pit refilled with its own soil (p.12). */
export const PIT_REFILL = ['less', 'equal', 'more'] as const;
export type PitRefill = (typeof PIT_REFILL)[number];

/** Pit filled with water at sunset, checked next morning (p.13, 17). */
export const WATER_PIT = ['remains', 'dry', 'cracked'] as const;
export type WaterPit = (typeof WATER_PIT)[number];

/** Things found while digging the foundation (p.13). */
export const BAD_FINDS = [
  'termites',
  'husk',
  'snake_eggs',
  'cowries',
  'torn_cloth',
  'charcoal',
  'potsherds',
  'iron',
  'bones',
  'skull',
  'hair',
] as const;
export const GOOD_FINDS = [
  'cow_horn',
  'conch',
  'shell',
  'tortoise',
  'stone',
  'brick',
  'coins',
  'copper',
] as const;
export const EXCAVATION_FINDS = [...BAD_FINDS, ...GOOD_FINDS] as const;
export type ExcavationFind = (typeof EXCAVATION_FINDS)[number];

/** What is around the plot (p.7, 13, 71, 72, 77, 78, 81). */
export const SURROUNDINGS = [
  'cremation_ground',
  'garbage_front',
  'dirty_water',
  'high_ground_front',
  'door_vedh',
  'tall_building_vedh',
  'pits_thorns_termites',
] as const;
export type Surrounding = (typeof SURROUNDINGS)[number];

export const CARDINALS = ['N', 'E', 'S', 'W'] as const;
export type Cardinal = (typeof CARDINALS)[number];

/** Way the stairs climb (p.40). */
export const STAIR_CLIMBS = ['E_TO_W', 'N_TO_S', 'W_TO_E', 'S_TO_N'] as const;
export type StairClimb = (typeof STAIR_CLIMBS)[number];

/** Which way the stairs turn while climbing (p.40, 42). */
export const STAIR_TURNS = ['clockwise', 'anticlockwise', 'straight'] as const;
export type StairTurn = (typeof STAIR_TURNS)[number];

/** What is built under the stairs (p.33, 42). */
export const UNDER_STAIRS = [
  'nothing',
  'store',
  'bathroom',
  'toilet',
  'pooja',
  'bedroom',
  'living',
] as const;
export type UnderStairs = (typeof UNDER_STAIRS)[number];

export const PLOT_CORNERS = ['NE', 'SE', 'SW', 'NW'] as const;
export type PlotCorner = (typeof PLOT_CORNERS)[number];

export interface SiteDetails {
  soilColour?: SoilColour | null;
  pitRefill?: PitRefill | null;
  waterPit?: WaterPit | null;
  finds?: ExcavationFind[];
  surroundings?: Surrounding[];
}

export interface StairDetails {
  climb?: StairClimb | null;
  turn?: StairTurn | null;
  steps?: number | null;
  under?: UnderStairs | null;
  spiral?: boolean | null;
  visibleFromEntrance?: boolean | null;
  overMainDoor?: boolean | null;
  pillarBelow?: boolean | null;
}

export interface BuildingDetails {
  /** Outer walls that have a door to the outside (main door included). */
  doorSides?: Cardinal[];
  doorCount?: number | null;
  windowCount?: number | null;
  /** Many or large windows on the south-west (p.4). */
  bigWindowsSouthWest?: boolean | null;
  stairs?: StairDetails;
  /** Shops: which end shutters of the front are kept open / shut (p.64, 67). */
  shuttersOpen?: Direction8Like[];
  shuttersClosed?: Direction8Like[];
}

type Direction8Like = 'N' | 'NE' | 'E' | 'SE' | 'S' | 'SW' | 'W' | 'NW';
