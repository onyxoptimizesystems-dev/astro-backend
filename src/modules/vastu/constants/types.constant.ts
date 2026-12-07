export enum PlanType {
  HOUSE = 'house',
  FLAT = 'flat',
  OFFICE = 'office',
  SHOP = 'shop',
  INDUSTRIAL = 'industrial',
  SOCIETY = 'society',
  EMPTY_PLOT = 'empty_plot',
}

export const PLAN_TYPE_INFO: Record<PlanType, string> = {
  [PlanType.HOUSE]: 'House / villa — full room-by-room rules, floors handled one by one',
  [PlanType.FLAT]:
    "Flat / apartment — flat's own boundary and centre; outside structure marked 'not in your control'",
  [PlanType.OFFICE]:
    "Office — owner's cabin, cash/accounts, sitting direction, reception, pantry, server room",
  [PlanType.SHOP]: 'Shop — cash counter, owner seat, storage, entrance',
  [PlanType.INDUSTRIAL]:
    'Industrial plot — machinery, boilers/fire, raw material, finished goods, office, labour quarters, loading, ETP',
  [PlanType.SOCIETY]: 'Society / multiple plots — master layout, then each plot ranked by score',
  [PlanType.EMPTY_PLOT]: 'Empty plot — plot shape, slope, roads and entrance only',
};

export enum RoomType {
  LIVING_ROOM = 'living_room',
  MASTER_BEDROOM = 'master_bedroom',
  BEDROOM = 'bedroom',
  CHILDREN_BEDROOM = 'children_bedroom',
  GUEST_ROOM = 'guest_room',
  KITCHEN = 'kitchen',
  DINING = 'dining',
  POOJA_ROOM = 'pooja_room',
  TOILET = 'toilet',
  BATHROOM = 'bathroom',
  STUDY = 'study',
  STORE_ROOM = 'store_room',
  STAIRCASE = 'staircase',
  BALCONY = 'balcony',
  GARAGE = 'garage',
  UTILITY = 'utility',
  OPEN_AREA = 'open_area',
  // office / shop
  OWNER_CABIN = 'owner_cabin',
  CASH_ROOM = 'cash_room',
  RECEPTION = 'reception',
  PANTRY = 'pantry',
  SERVER_ROOM = 'server_room',
  // industrial
  MACHINERY = 'machinery',
  BOILER = 'boiler',
  RAW_MATERIAL = 'raw_material',
  FINISHED_GOODS = 'finished_goods',
  LABOUR_QUARTERS = 'labour_quarters',
  LOADING = 'loading',
  ETP = 'etp',
  ADMIN_OFFICE = 'admin_office',
  SECURITY_ROOM = 'security_room',
  /** A shop inside a house plot (book p.64–65). */
  SHOP = 'shop',
  OTHER = 'other',
}

/** Point features the user marks on the correction screen. */
export enum FixtureType {
  OVERHEAD_WATER_TANK = 'overhead_water_tank',
  UNDERGROUND_WATER_TANK = 'underground_water_tank',
  BOREWELL = 'borewell',
  SEPTIC_TANK = 'septic_tank',
  GENERATOR = 'generator',
  ELECTRICAL_METER = 'electrical_meter',
  CHIMNEY = 'chimney',
}

/**
 * Plot shapes from the book (p.14–15). square / rectangle / irregular are
 * detected from the drawing; the rest are declared by the user.
 * gaumukhi = काकमुखी (narrow front, wide back); shermukhi = छाजमुखी (wide front).
 */
export const PLOT_SHAPES = [
  'square',
  'rectangle',
  'irregular',
  'gaumukhi',
  'shermukhi',
  'circle',
  'hexagon',
  'octagon',
  'oval',
  'triangle',
  'chariot',
  'double_chariot',
  't_shape',
  'stepped',
  'hand_fan',
  'bow',
  'semicircle',
  'drum',
  'tabla',
] as const;
export type PlotShape = (typeof PLOT_SHAPES)[number];

/** How much a subject's score counts toward the overall score. */
export const SUBJECT_IMPORTANCE: Record<string, number> = {
  entrance: 3,
  building: 2,
  [RoomType.KITCHEN]: 2,
  [RoomType.MASTER_BEDROOM]: 2,
  [RoomType.POOJA_ROOM]: 2,
  [RoomType.TOILET]: 2,
  [RoomType.CASH_ROOM]: 2,
  [RoomType.OWNER_CABIN]: 2,
  [FixtureType.UNDERGROUND_WATER_TANK]: 1.5,
  [FixtureType.BOREWELL]: 1.5,
  [FixtureType.SEPTIC_TANK]: 1.5,
};
