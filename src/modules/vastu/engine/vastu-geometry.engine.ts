import { Injectable } from '@nestjs/common';
import {
  DIRECTIONS_8,
  Direction8,
  INTERIOR_FACING,
  findPada,
  PadaSide,
  PlotShape,
  Zone16,
  ZONES_16,
  ZoneCode8,
} from '../constants';
import {
  CornerCut,
  EntranceGeometry,
  FixtureGeometry,
  InteriorGeometry,
  PlotGeometry,
  RoomGeometry,
  VastuGeometry,
} from '../interfaces/analysis-result.interface';
import { PlanModel, Point } from '../interfaces/plan-model.interface';
import {
  BBox,
  bbox,
  bearing,
  coverage,
  normalizeDeg,
  pointInBBox,
  polygonArea,
  polygonCentroid,
  rotate,
  round,
  samplePolygon,
} from './geometry.utils';

const CUT_THRESHOLD_PCT = 10;
/** An item within this distance of a wall counts as standing against it (ft; ×0.3 for m). */
const WALL_TOUCH_FT = 0.75;
/** Items closer than this count as next to each other (ft; ×0.3 for m). */
const NEAR_FT = 2;
const capitalise = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);

/** Rows south → north, columns west → east: the 3 × 3 Vastu grid. */
const GRID_3X3: ZoneCode8[][] = [
  ['SW', 'S', 'SE'],
  ['W', 'C', 'E'],
  ['NW', 'N', 'NE'],
];

/**
 * Turns a confirmed PlanModel into Vastu geometry:
 * true-north alignment, Brahmasthan, 8 directions / 16 zones (22.5° each),
 * 9×9 mandala, corner cuts, entrance pada, and per-room zone shares.
 *
 * Pure and deterministic — the same input always gives the same output.
 */
@Injectable()
export class VastuGeometryEngine {
  compute(model: PlanModel): VastuGeometry {
    // Rotate the drawing so true north points to +Y.
    const align = (p: Point) => rotate(p, model.northAngleDeg);
    const boundary = model.plot.boundary.map(align);

    const plot = this.computePlot(boundary, model);
    const isCentre = (p: Point) => pointInBBox(p, plot.brahmasthan);

    const rooms: RoomGeometry[] = model.rooms.map((room) => {
      const poly = room.polygon.map(align);
      const area = polygonArea(poly);
      const centroid = polygonCentroid(poly);
      const b = bbox(poly);
      const w = b.maxX - b.minX;
      const h = b.maxY - b.minY;
      const brg = bearing(plot.centroid, centroid);

      const samples = samplePolygon(poly);
      const counts: Partial<Record<ZoneCode8, number>> = {};
      for (const s of samples) {
        const zone: ZoneCode8 = isCentre(s) ? 'C' : this.zone8(bearing(plot.centroid, s));
        counts[zone] = (counts[zone] ?? 0) + 1;
      }
      const zoneShares: Partial<Record<ZoneCode8, number>> = {};
      for (const [z, n] of Object.entries(counts)) {
        zoneShares[z as ZoneCode8] = round((n! / Math.max(samples.length, 1)) * 100, 1);
      }
      const brahmasthanSharePct = zoneShares.C ?? 0;

      return {
        id: room.id,
        type: room.type,
        label: room.label ?? room.type,
        area: round(area),
        areaPctOfPlot: round((area / plot.area) * 100, 1),
        centroid: { x: round(centroid.x), y: round(centroid.y) },
        bearingDeg: round(brg, 1),
        zone8: this.zone8(brg),
        zone16: this.zone16(brg),
        inBrahmasthan: isCentre(centroid) || brahmasthanSharePct >= 30,
        brahmasthanSharePct,
        zoneShares,
        aspectRatio: round(Math.max(w, h) / Math.max(Math.min(w, h), 1e-9)),
        adjacentTypes: [],
        facingTypes: [],
      };
    });

    const fixtures: FixtureGeometry[] = model.fixtures.map((f) => {
      const p = align(f.point);
      const brg = bearing(plot.centroid, p);
      return {
        id: f.id,
        type: f.type,
        point: { x: round(p.x), y: round(p.y) },
        bearingDeg: round(brg, 1),
        zone8: this.zone8(brg),
        zone16: this.zone16(brg),
        inBrahmasthan: isCentre(p),
      };
    });

    this.linkRooms(model, rooms);
    plot.openSpace = this.openSpace(model, plot);

    const entrance = model.entrance
      ? this.computeEntrance(align(model.entrance.point), plot)
      : null;

    return {
      unit: model.unit,
      northAngleDeg: model.northAngleDeg,
      plot,
      rooms,
      fixtures,
      interiors: this.computeInteriors(model),
      entrance,
    };
  }

  /**
   * Room interiors: each room is its own small mandala. An item's zone is the
   * 3 × 3 cell of the north-aligned room bounding box its centre falls in.
   */
  private computeInteriors(model: PlanModel): InteriorGeometry[] {
    const scale = model.unit === 'm' ? 0.3 : 1;
    const out: InteriorGeometry[] = [];
    const compass = (drawingDeg: number) =>
      this.zone8(normalizeDeg(drawingDeg - model.northAngleDeg));

    for (const room of model.rooms) {
      const items = room.interior?.items ?? [];
      if (!items.length) continue;
      const drawBox = bbox(room.polygon);
      const aligned = bbox(room.polygon.map((p) => rotate(p, model.northAngleDeg)));
      const cellW = (aligned.maxX - aligned.minX) / 3;
      const cellH = (aligned.maxY - aligned.minY) / 3;
      const cell = (v: number, min: number, size: number) =>
        Math.min(2, Math.max(0, Math.floor((v - min) / Math.max(size, 1e-9))));

      // Footprint of a (possibly rotated) item: its axis-aligned bounding box.
      const foot = (rect: { x: number; y: number; w: number; h: number }, deg?: number | null) => {
        const a = ((deg ?? 0) * Math.PI) / 180;
        const w = Math.abs(rect.w * Math.cos(a)) + Math.abs(rect.h * Math.sin(a));
        const h = Math.abs(rect.w * Math.sin(a)) + Math.abs(rect.h * Math.cos(a));
        return { x: rect.x + (rect.w - w) / 2, y: rect.y + (rect.h - h) / 2, w, h };
      };

      for (const it of items) {
        const r = foot(it.rect, it.facingDeg);
        const c = rotate({ x: r.x + r.w / 2, y: r.y + r.h / 2 }, model.northAngleDeg);
        const zone = GRID_3X3[cell(c.y, aligned.minY, cellH)][cell(c.x, aligned.minX, cellW)];

        // Nearest wall of the (drawing-frame) room box; its outward side gives the compass side.
        const gaps: [number, number][] = [
          [drawBox.maxY - (r.y + r.h), 0],
          [drawBox.maxX - (r.x + r.w), 90],
          [r.y - drawBox.minY, 180],
          [r.x - drawBox.minX, 270],
        ];
        const [gap, side] = gaps.reduce((a, b) => (b[0] < a[0] ? b : a));
        const againstWall = gap <= WALL_TOUCH_FT * scale ? compass(side) : null;

        const nearTypes = items
          .filter((o) => o.id !== it.id)
          .filter((other) => {
            const o = { rect: foot(other.rect, other.facingDeg) };
            const dx = Math.max(0, Math.max(o.rect.x - (r.x + r.w), r.x - (o.rect.x + o.rect.w)));
            const dy = Math.max(0, Math.max(o.rect.y - (r.y + r.h), r.y - (o.rect.y + o.rect.h)));
            return Math.hypot(dx, dy) <= NEAR_FT * scale;
          })
          .map((o) => o.type as string);

        const roomLabel = room.label ?? room.type;
        out.push({
          id: `${room.id}/${it.id}`,
          itemId: it.id,
          roomId: room.id,
          roomType: room.type,
          roomLabel,
          type: it.type,
          label: it.label ?? capitalise(it.type.replace(/_/g, ' ')),
          zone,
          facing: it.facingDeg != null && INTERIOR_FACING[it.type] ? compass(it.facingDeg) : null,
          againstWall,
          nearTypes: [...new Set(nearTypes)],
        });
      }
    }
    return out;
  }

  /**
   * Which rooms share a wall (gap ≤ WALL_GAP) and which face each other across
   * a corridor (gap ≤ FACING_GAP), using north-aligned bounding boxes that
   * overlap along the shared side by at least a third of the smaller room.
   */
  private linkRooms(model: PlanModel, rooms: RoomGeometry[]): void {
    const scale = model.unit === 'm' ? 0.3 : 1;
    const WALL_GAP = 1 * scale;
    const FACING_GAP = 8 * scale;
    const boxes = model.rooms.map((r) => bbox(r.polygon.map((p) => rotate(p, model.northAngleDeg))));
    const overlap = (a0: number, a1: number, b0: number, b1: number) =>
      Math.max(0, Math.min(a1, b1) - Math.max(a0, b0)) / Math.max(Math.min(a1 - a0, b1 - b0), 1e-9);
    for (let i = 0; i < rooms.length; i++) {
      for (let j = i + 1; j < rooms.length; j++) {
        const a = boxes[i];
        const b = boxes[j];
        const gapX = Math.max(b.minX - a.maxX, a.minX - b.maxX);
        const gapY = Math.max(b.minY - a.maxY, a.minY - b.maxY);
        let gap: number | null = null;
        if (gapX >= -WALL_GAP && overlap(a.minY, a.maxY, b.minY, b.maxY) >= 1 / 3) gap = Math.max(gapX, 0);
        else if (gapY >= -WALL_GAP && overlap(a.minX, a.maxX, b.minX, b.maxX) >= 1 / 3)
          gap = Math.max(gapY, 0);
        if (gap === null) continue;
        const key = gap <= WALL_GAP ? 'adjacentTypes' : gap <= FACING_GAP ? 'facingTypes' : null;
        if (!key) continue;
        if (!rooms[i][key].includes(rooms[j].type)) rooms[i][key].push(rooms[j].type);
        if (!rooms[j][key].includes(rooms[i].type)) rooms[j][key].push(rooms[i].type);
      }
    }
  }

  /** Open land on each side between the built rooms and the plot edge (book p.5). */
  private openSpace(model: PlanModel, plot: PlotGeometry): PlotGeometry['openSpace'] {
    const built = model.rooms.filter((r) => r.type !== 'open_area');
    if (!built.length) return null;
    const b = bbox(built.flatMap((r) => r.polygon).map((p) => rotate(p, model.northAngleDeg)));
    return {
      N: round(Math.max(0, plot.bbox.maxY - b.maxY)),
      E: round(Math.max(0, plot.bbox.maxX - b.maxX)),
      S: round(Math.max(0, b.minY - plot.bbox.minY)),
      W: round(Math.max(0, b.minX - plot.bbox.minX)),
    };
  }

  zone8(bearingDeg: number): Direction8 {
    return DIRECTIONS_8[Math.round(bearingDeg / 45) % 8];
  }

  zone16(bearingDeg: number): Zone16 {
    return ZONES_16[Math.round(bearingDeg / 22.5) % 16];
  }

  private computePlot(boundary: Point[], model: PlanModel): PlotGeometry {
    const area = polygonArea(boundary);
    const centroid = polygonCentroid(boundary);
    const b = bbox(boundary);
    const w = b.maxX - b.minX;
    const h = b.maxY - b.minY;
    const cellW = w / 9;
    const cellH = h / 9;
    const fillRatio = area / (w * h);
    const aspectRatio = Math.max(w, h) / Math.min(w, h);

    // Brahmasthan: central 3×3 padas of the 81-pada mandala, centred on the plot centroid.
    const brahmasthan: BBox = {
      minX: centroid.x - 1.5 * cellW,
      maxX: centroid.x + 1.5 * cellW,
      minY: centroid.y - 1.5 * cellH,
      maxY: centroid.y + 1.5 * cellH,
    };

    // Corner cuts: how much of each corner 3×3 block is missing from the plot.
    const corners: Record<CornerCut['corner'], BBox> = {
      NE: { minX: b.maxX - 3 * cellW, maxX: b.maxX, minY: b.maxY - 3 * cellH, maxY: b.maxY },
      SE: { minX: b.maxX - 3 * cellW, maxX: b.maxX, minY: b.minY, maxY: b.minY + 3 * cellH },
      SW: { minX: b.minX, maxX: b.minX + 3 * cellW, minY: b.minY, maxY: b.minY + 3 * cellH },
      NW: { minX: b.minX, maxX: b.minX + 3 * cellW, minY: b.maxY - 3 * cellH, maxY: b.maxY },
    };
    const cuts: CornerCut[] = [];
    for (const [corner, region] of Object.entries(corners) as [CornerCut['corner'], BBox][]) {
      const missingPct = round((1 - coverage(region, boundary)) * 100, 1);
      if (missingPct >= CUT_THRESHOLD_PCT) cuts.push({ corner, missingPct });
    }

    let shape: PlotShape;
    if (model.plotDetails.declaredShape) shape = model.plotDetails.declaredShape;
    else if (fillRatio < 0.95) shape = 'irregular';
    else shape = aspectRatio <= 1.1 ? 'square' : 'rectangle';

    const r = (box: BBox) => ({
      minX: round(box.minX),
      minY: round(box.minY),
      maxX: round(box.maxX),
      maxY: round(box.maxY),
    });

    return {
      area: round(area),
      centroid: { x: round(centroid.x), y: round(centroid.y) },
      bbox: r(b),
      aspectRatio: round(aspectRatio),
      fillRatio: round(fillRatio, 3),
      shape,
      cuts,
      brahmasthan: r(brahmasthan),
      mandala: { gridSize: 9, cellWidth: round(cellW), cellHeight: round(cellH) },
      openSpace: null,
      tiltDeg: round(Math.min(normalizeDeg(model.northAngleDeg) % 90, 90 - (normalizeDeg(model.northAngleDeg) % 90)), 1),
    };
  }

  /** Which of the 32 outer padas the main door falls in (nearest bounding-box side). */
  private computeEntrance(p: Point, plot: PlotGeometry): EntranceGeometry {
    const { minX, minY, maxX, maxY } = plot.bbox;
    const w = maxX - minX;
    const h = maxY - minY;
    const distances: Record<PadaSide, number> = {
      N: Math.abs(maxY - p.y),
      S: Math.abs(p.y - minY),
      E: Math.abs(maxX - p.x),
      W: Math.abs(p.x - minX),
    };
    const side = (Object.keys(distances) as PadaSide[]).reduce((a, b) =>
      distances[a] <= distances[b] ? a : b,
    );

    // Padas run clockwise: N from NW→NE, E from NE→SE, S from SE→SW, W from SW→NW.
    const frac: Record<PadaSide, number> = {
      N: (p.x - minX) / w,
      E: (maxY - p.y) / h,
      S: (maxX - p.x) / w,
      W: (p.y - minY) / h,
    };
    const index = Math.min(8, Math.max(1, Math.floor(frac[side] * 8) + 1));
    const pada = findPada(side, index);
    const brg = bearing(plot.centroid, p);

    return {
      point: { x: round(p.x), y: round(p.y) },
      bearingDeg: round(brg, 1),
      zone8: this.zone8(brg),
      zone16: this.zone16(brg),
      side,
      padaCode: pada.code,
      padaIndex: pada.index,
      padaDeity: pada.deity,
    };
  }
}
