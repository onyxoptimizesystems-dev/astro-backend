import { UnprocessableEntityException } from '@nestjs/common';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { PlanModelDto } from '../dto/plan-model.dto';
import { PlanModel } from '../interfaces/plan-model.interface';
import { bbox, polygonArea } from './geometry.utils';

/**
 * Semantic checks class-validator cannot express, then returns a clean
 * PlanModel with only known fields. Throws 422 on problems.
 */
export function normalizePlanModel(dto: PlanModelDto): PlanModel {
  const errors: string[] = [];
  if (polygonArea(dto.plot.boundary) <= 0) errors.push('plot.boundary has zero area');

  const ids = new Set<string>();
  for (const r of dto.rooms) {
    if (ids.has(r.id)) errors.push(`duplicate room id "${r.id}"`);
    ids.add(r.id);
    if (polygonArea(r.polygon) <= 0) errors.push(`room "${r.id}" has zero area`);
    const box = bbox(r.polygon);
    const itemIds = new Set<string>();
    for (const it of r.interior?.items ?? []) {
      if (itemIds.has(it.id)) errors.push(`duplicate item id "${it.id}" in room "${r.id}"`);
      itemIds.add(it.id);
      const cx = it.rect.x + it.rect.w / 2;
      const cy = it.rect.y + it.rect.h / 2;
      if (cx < box.minX || cx > box.maxX || cy < box.minY || cy > box.maxY) {
        errors.push(`item "${it.id}" is outside room "${r.id}"`);
      }
    }
  }
  for (const f of dto.fixtures ?? []) {
    if (ids.has(f.id)) errors.push(`duplicate id "${f.id}"`);
    ids.add(f.id);
  }
  if (errors.length) throw new UnprocessableEntityException({ message: errors });

  return {
    unit: dto.unit,
    northAngleDeg: dto.northAngleDeg % 360,
    plot: { boundary: dto.plot.boundary.map(({ x, y }) => ({ x, y })) },
    rooms: dto.rooms.map((r) => ({
      id: r.id,
      type: r.type,
      label: r.label,
      polygon: r.polygon.map(({ x, y }) => ({ x, y })),
      ...(r.interior?.items?.length
        ? {
            interior: {
              items: r.interior.items.map((it) => ({
                id: it.id,
                type: it.type,
                label: it.label,
                rect: { x: it.rect.x, y: it.rect.y, w: it.rect.w, h: it.rect.h },
                facingDeg: it.facingDeg == null ? null : Math.round((it.facingDeg % 360) * 10) / 10,
              })),
            },
          }
        : {}),
    })),
    fixtures: (dto.fixtures ?? []).map((f) => ({
      id: f.id,
      type: f.type,
      point: { x: f.point.x, y: f.point.y },
    })),
    entrance: dto.entrance
      ? { point: { x: dto.entrance.point.x, y: dto.entrance.point.y }, label: dto.entrance.label }
      : null,
    plotDetails: normalizePlotDetails(dto.plotDetails),
  };
}

const list = <T>(v: T[] | undefined): T[] => [...new Set(v ?? [])];
const opt = <T>(v: T | null | undefined): T | null => (v === undefined ? null : v);

/** Keeps only the known plot answers (book questions); drops empty sections. */
function normalizePlotDetails(pd: PlanModelDto['plotDetails']): PlanModel['plotDetails'] {
  const out: PlanModel['plotDetails'] = {
    roadSides: list(pd?.roadSides),
    slopeTowards: opt(pd?.slopeTowards),
    declaredShape: opt(pd?.declaredShape),
    highSides: list(pd?.highSides),
    lowSides: list(pd?.lowSides),
    extendedCorners: list(pd?.extendedCorners),
    cutCorners: list(pd?.cutCorners),
  };
  const s = pd?.site;
  if (s) {
    out.site = {
      soilColour: opt(s.soilColour),
      pitRefill: opt(s.pitRefill),
      waterPit: opt(s.waterPit),
      finds: list(s.finds),
      surroundings: list(s.surroundings),
    };
  }
  const b = pd?.building;
  if (b) {
    const st = b.stairs;
    out.building = {
      doorSides: list(b.doorSides),
      doorCount: opt(b.doorCount),
      windowCount: opt(b.windowCount),
      bigWindowsSouthWest: opt(b.bigWindowsSouthWest),
      shuttersOpen: list(b.shuttersOpen),
      shuttersClosed: list(b.shuttersClosed),
      ...(st
        ? {
            stairs: {
              climb: opt(st.climb),
              turn: opt(st.turn),
              steps: opt(st.steps),
              under: opt(st.under),
              spiral: opt(st.spiral),
              visibleFromEntrance: opt(st.visibleFromEntrance),
              overMainDoor: opt(st.overMainDoor),
              pillarBelow: opt(st.pillarBelow),
            },
          }
        : {}),
    };
  }
  return out;
}

/**
 * Validates an untrusted plain object (e.g. the parser service's output) with
 * the same rules as user input, then normalises it.
 */
export async function validatePlainPlanModel(raw: unknown): Promise<PlanModel> {
  const dto = plainToInstance(PlanModelDto, raw);
  const errors = await validate(dto, { whitelist: true, forbidNonWhitelisted: true });
  if (errors.length) {
    const messages = errors.flatMap(function collect(e): string[] {
      return [
        ...Object.values(e.constraints ?? {}).map((m) => `${e.property}: ${m}`),
        ...(e.children ?? []).flatMap(collect),
      ];
    });
    throw new UnprocessableEntityException({ message: messages.slice(0, 20) });
  }
  return normalizePlanModel(dto);
}
