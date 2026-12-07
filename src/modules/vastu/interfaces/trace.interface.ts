import { Point } from './plan-model.interface';

export interface PixelRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** Response of the Python service's POST /v1/rectify. */
export interface EngineRectifyResult {
  outputKey: string;
  width: number;
  height: number;
  plotRect: PixelRect;
  unitsPerPixel: number;
  sourceWidth: number;
  sourceHeight: number;
}

export type TraceNorth =
  | { source: 'drawing'; northAngleDeg: number }
  | { source: 'compass'; headingDeg: number; declinationDeg?: number };

/** What the user traced, in pixels of the corrected image (kept so the app can re-open it). */
export interface TraceInput {
  rooms: { id: string; type: string; label?: string; polygon: Point[] }[];
  fixtures: { id: string; type: string; point: Point }[];
  entrance: { point: Point; label?: string } | null;
  plotBoundary: Point[] | null;
  north: TraceNorth;
  plotDetails: Record<string, unknown>;
}

/** Stored on vastu_plans.trace_setup once the photo has been straightened. */
export interface TraceSetup {
  unit: 'ft' | 'm';
  plotWidth: number;
  plotDepth: number;
  /** Corners as tapped, in the app's image coordinate space. */
  corners: Point[];
  tappedImageSize: { width: number; height: number };
  sourceImageSize: { width: number; height: number };
  rectifiedKey: string;
  rectifiedSize: { width: number; height: number };
  plotRect: PixelRect;
  unitsPerPixel: number;
  rectifiedAt: string;
  lastTrace: TraceInput | null;
  /** Last AI suggestion for this corrected image (cached to avoid paying twice). */
  suggestions?: StoredSuggestions | null;
}

type Confidence = 'high' | 'medium' | 'low';

/** Response of the Python service's POST /v1/suggest-rooms (pixels of the corrected image). */
export interface EngineSuggestResult {
  rooms: {
    id: string;
    type: string;
    label: string | null;
    polygon: Point[];
    confidence: Confidence;
  }[];
  fixtures: { id: string; type: string; point: Point; confidence: Confidence }[];
  entrance: { point: Point; confidence: Confidence } | null;
  northAngleDeg: number | null;
  notes: string[];
  warnings: string[];
  usage: { model: string; inputTokens: number; outputTokens: number };
}

export interface StoredSuggestions extends EngineSuggestResult {
  createdAt: string;
  /** The rectifiedAt these suggestions were made for. */
  forRectifiedAt: string;
}
