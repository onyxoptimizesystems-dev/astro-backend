import {
  BuildingDetails,
  Direction8,
  FixtureType,
  InteriorItemType,
  PlotCorner,
  PlotShape,
  RoomType,
  SiteDetails,
  ZoneCode8,
} from '../constants';

/**
 * The confirmed vector model of one floor plan.
 *
 * Coordinates are Cartesian in the drawing's own frame (x → right, y → up),
 * in `unit`. The parser (Python service) or the user's correction screen
 * produces this; the geometry engine only ever reads it.
 */
export interface Point {
  x: number;
  y: number;
}

/** One piece of furniture / fitting inside a room, as an axis-aligned rectangle. */
export interface InteriorItem {
  id: string;
  type: InteriorItemType;
  label?: string;
  /** Bottom-left corner + size, drawing coordinates (same frame as the room). */
  rect: { x: number; y: number; w: number; h: number };
  /**
   * Rotation on the drawing, 0–359° clockwise from up, around the rect's centre
   * (`rect` is the unrotated size). The item's front points this way; for items
   * in INTERIOR_FACING that is its Vastu facing. null = not set (drawn unrotated).
   */
  facingDeg?: number | null;
}

export interface PlanRoom {
  id: string;
  type: RoomType;
  label?: string;
  polygon: Point[];
  /** Furniture and fittings placed inside this room (optional). */
  interior?: { items: InteriorItem[] };
}

export interface PlanFixture {
  id: string;
  type: FixtureType;
  point: Point;
}

export interface PlanEntrance {
  point: Point;
  label?: string;
}

export interface PlotDetails {
  roadSides?: Direction8[];
  /** Lowest side (kept for older plans; merged into lowSides). */
  slopeTowards?: Direction8 | null;
  /** Sides / corners of the land that are higher ('C' = the middle is raised). Book p.18–25. */
  highSides?: ZoneCode8[];
  /** Sides / corners of the land that are lower. */
  lowSides?: Direction8[];
  /** User-declared shape overrides auto-detection (book p.14–15). */
  declaredShape?: PlotShape | null;
  /** Corners that stick out beyond the rectangle (book p.15–16). */
  extendedCorners?: PlotCorner[];
  /** Corners that are cut, when the drawing is a plain rectangle. */
  cutCorners?: PlotCorner[];
  site?: SiteDetails;
  building?: BuildingDetails;
}

export interface PlanModel {
  unit: 'ft' | 'm';
  /** Angle of true north, in degrees clockwise from the drawing's +Y axis. */
  northAngleDeg: number;
  plot: { boundary: Point[] };
  rooms: PlanRoom[];
  fixtures: PlanFixture[];
  entrance: PlanEntrance | null;
  plotDetails: PlotDetails;
}
