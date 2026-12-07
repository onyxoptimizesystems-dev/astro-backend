/**
 * Response contract of the Python parser service (services/vastu-engine,
 * app/schemas/parse.py). `model` is validated as a PlanModel before use.
 */
export interface ParseReview {
  plotSource: 'plot_layer' | 'largest_closed_polyline' | 'wall_outline';
  northDetected: boolean;
  entranceDetected: boolean;
  unlabeledRoomIds: string[];
  /** header = DXF units; scale_text = "1:100" on the sheet; dimensions = from plot dimension labels. */
  unitSource: 'header' | 'scale_text' | 'dimensions' | 'guessed';
}

export interface ParseStats {
  entities: number;
  layers: string[];
  texts: number;
  candidatePolygons: number;
  sourceUnits: string;
  scaleToOutput: number;
  /** PDF only. */
  page?: number | null;
  pageCount?: number | null;
}

export interface EngineParseResult {
  model: unknown;
  confidence: number;
  warnings: string[];
  review: ParseReview;
  stats: ParseStats;
}

/** What we store on the plan (everything except the model itself). */
export interface ParseReport {
  warnings: string[];
  review: ParseReview;
  stats: ParseStats;
  parsedAt: string;
}
