import { Point } from '../interfaces/plan-model.interface';

export interface BBox {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
}

const toRad = (deg: number) => (deg * Math.PI) / 180;
export const normalizeDeg = (deg: number) => ((deg % 360) + 360) % 360;
export const round = (n: number, dp = 2) => Math.round(n * 10 ** dp) / 10 ** dp;

/** Rotate counter-clockwise by `deg` around the origin. */
export const rotate = (p: Point, deg: number): Point => {
  const r = toRad(deg);
  const cos = Math.cos(r);
  const sin = Math.sin(r);
  return { x: p.x * cos - p.y * sin, y: p.x * sin + p.y * cos };
};

/** Shoelace area (absolute). */
export const polygonArea = (poly: Point[]): number => {
  let sum = 0;
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i];
    const b = poly[(i + 1) % poly.length];
    sum += a.x * b.y - b.x * a.y;
  }
  return Math.abs(sum) / 2;
};

/** Area-weighted centroid; falls back to vertex mean for degenerate polygons. */
export const polygonCentroid = (poly: Point[]): Point => {
  let a = 0;
  let cx = 0;
  let cy = 0;
  for (let i = 0; i < poly.length; i++) {
    const p = poly[i];
    const q = poly[(i + 1) % poly.length];
    const cross = p.x * q.y - q.x * p.y;
    a += cross;
    cx += (p.x + q.x) * cross;
    cy += (p.y + q.y) * cross;
  }
  if (Math.abs(a) < 1e-9) {
    return {
      x: poly.reduce((s, p) => s + p.x, 0) / poly.length,
      y: poly.reduce((s, p) => s + p.y, 0) / poly.length,
    };
  }
  a /= 2;
  return { x: cx / (6 * a), y: cy / (6 * a) };
};

export const bbox = (points: Point[]): BBox => ({
  minX: Math.min(...points.map((p) => p.x)),
  minY: Math.min(...points.map((p) => p.y)),
  maxX: Math.max(...points.map((p) => p.x)),
  maxY: Math.max(...points.map((p) => p.y)),
});

/** Ray-casting point-in-polygon. */
export const pointInPolygon = (p: Point, poly: Point[]): boolean => {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const a = poly[i];
    const b = poly[j];
    if (a.y > p.y !== b.y > p.y && p.x < ((b.x - a.x) * (p.y - a.y)) / (b.y - a.y) + a.x) {
      inside = !inside;
    }
  }
  return inside;
};

export const pointInBBox = (p: Point, b: BBox): boolean =>
  p.x >= b.minX && p.x <= b.maxX && p.y >= b.minY && p.y <= b.maxY;

/** Compass bearing of `to` seen from `from` in a north-up frame (0 = N, 90 = E). */
export const bearing = (from: Point, to: Point): number =>
  normalizeDeg((Math.atan2(to.x - from.x, to.y - from.y) * 180) / Math.PI);

/**
 * Evenly spaced sample points inside a polygon — used to measure how much of
 * a room falls in each zone without a full polygon-clipping library.
 */
export const samplePolygon = (poly: Point[], resolution = 30): Point[] => {
  const b = bbox(poly);
  const stepX = (b.maxX - b.minX) / resolution;
  const stepY = (b.maxY - b.minY) / resolution;
  const out: Point[] = [];
  for (let i = 0; i < resolution; i++) {
    for (let j = 0; j < resolution; j++) {
      const p = { x: b.minX + stepX * (i + 0.5), y: b.minY + stepY * (j + 0.5) };
      if (pointInPolygon(p, poly)) out.push(p);
    }
  }
  return out;
};

/** Fraction (0..1) of a bbox region covered by a polygon, by sampling. */
export const coverage = (region: BBox, poly: Point[], resolution = 20): number => {
  const stepX = (region.maxX - region.minX) / resolution;
  const stepY = (region.maxY - region.minY) / resolution;
  let hit = 0;
  for (let i = 0; i < resolution; i++) {
    for (let j = 0; j < resolution; j++) {
      const p = { x: region.minX + stepX * (i + 0.5), y: region.minY + stepY * (j + 0.5) };
      if (pointInPolygon(p, poly)) hit++;
    }
  }
  return hit / (resolution * resolution);
};
