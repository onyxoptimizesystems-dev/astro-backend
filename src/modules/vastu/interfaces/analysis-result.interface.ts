import { RuleMatch, RuleTrace } from '../../../shared/rule-engine/rule-engine.types';
import { Direction8, PadaSide, PlotShape, Zone16, ZoneCode8 } from '../constants';
import { Point } from './plan-model.interface';

export interface RoomGeometry {
  id: string;
  type: string;
  label: string;
  area: number;
  areaPctOfPlot: number;
  centroid: Point; // north-aligned frame
  bearingDeg: number;
  zone8: Direction8;
  zone16: Zone16;
  inBrahmasthan: boolean;
  brahmasthanSharePct: number;
  /** % of the room's area in each of the 8 directions + centre. */
  zoneShares: Partial<Record<ZoneCode8, number>>;
  aspectRatio: number;
  /** Types of rooms sharing a wall with this one. */
  adjacentTypes: string[];
  /** Types of rooms directly across a small gap (corridor) — "आमने-सामने". */
  facingTypes: string[];
}

export interface FixtureGeometry {
  id: string;
  type: string;
  point: Point;
  bearingDeg: number;
  zone8: Direction8;
  zone16: Zone16;
  inBrahmasthan: boolean;
}

/** A piece of furniture / fitting, placed within its own room's 3 × 3 grid. */
export interface InteriorGeometry {
  /** `${roomId}/${itemId}` — unique across the plan. */
  id: string;
  itemId: string;
  roomId: string;
  roomType: string;
  roomLabel: string;
  type: string;
  label: string;
  /** Zone of the item's centre within its room (C = centre of the room). */
  zone: ZoneCode8;
  /** Compass direction of the item's facing (see INTERIOR_FACING), if it has one. */
  facing: Direction8 | null;
  /** Compass side of the room whose wall the item stands against, if any. */
  againstWall: Direction8 | null;
  /** Types of other items in the same room within arm's reach (≈ 2 ft). */
  nearTypes: string[];
}

export interface EntranceGeometry {
  point: Point;
  bearingDeg: number;
  zone8: Direction8;
  zone16: Zone16;
  side: PadaSide;
  padaCode: string;
  padaIndex: number;
  padaDeity: string;
}

export interface CornerCut {
  corner: 'NE' | 'SE' | 'SW' | 'NW';
  missingPct: number;
}

export interface PlotGeometry {
  area: number;
  /** Brahmasthan centre (plot centroid), north-aligned frame. */
  centroid: Point;
  bbox: { minX: number; minY: number; maxX: number; maxY: number };
  aspectRatio: number;
  fillRatio: number; // plot area / bounding-box area
  shape: PlotShape;
  cuts: CornerCut[];
  brahmasthan: { minX: number; minY: number; maxX: number; maxY: number };
  /** 9×9 Vastu Purusha Mandala cell size over the bounding box. */
  mandala: { gridSize: 9; cellWidth: number; cellHeight: number };
  /** Open land between the rooms and the plot edge on each side (plan units); null if no rooms. */
  openSpace: Record<'N' | 'E' | 'S' | 'W', number> | null;
  /** How far the plot is turned from the compass (0–45°). */
  tiltDeg: number;
}

export interface VastuGeometry {
  unit: 'ft' | 'm';
  northAngleDeg: number;
  plot: PlotGeometry;
  rooms: RoomGeometry[];
  fixtures: FixtureGeometry[];
  interiors: InteriorGeometry[];
  entrance: EntranceGeometry | null;
}

export interface ResolvedRemedy {
  code: string;
  type: string;
  titleEn: string;
  titleHi: string | null;
  descriptionEn: string;
  descriptionHi: string | null;
}

export interface Finding {
  number: number;
  ruleCode: string;
  subjectId: string;
  subjectLabel: string;
  scope: string;
  severity: number;
  messageEn: string;
  messageHi: string | null;
  remedies: ResolvedRemedy[];
  source: RuleMatch['source'];
}

export type ScoreBand = 'green' | 'amber' | 'red';

export interface SubjectScore {
  subjectId: string;
  label: string;
  scope: string;
  score: number;
  band: ScoreBand;
  matchedRules: string[];
}

export interface VastuAnalysisResult {
  overallScore: number;
  grade: 'excellent' | 'good' | 'average' | 'poor';
  band: ScoreBand;
  subjectScores: SubjectScore[];
  defects: Finding[];
  strengths: Finding[];
  geometry: VastuGeometry;
  matches: RuleMatch[];
  trace: RuleTrace;
  disclaimer: string;
}
