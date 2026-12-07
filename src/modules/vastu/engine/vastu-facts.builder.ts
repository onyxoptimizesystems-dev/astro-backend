import { Injectable } from '@nestjs/common';
import { RuleSubject } from '../../../shared/rule-engine/rule-engine.types';
import { BAD_FINDS, GOOD_FINDS, PlanType } from '../constants';
import { VastuGeometry } from '../interfaces/analysis-result.interface';
import { PlanModel } from '../interfaces/plan-model.interface';

export const VASTU_SCOPES = {
  PLOT: 'plot',
  ROOM: 'room',
  FIXTURE: 'fixture',
  ENTRANCE: 'entrance',
  INTERIOR: 'interior',
  BUILDING: 'building',
} as const;

/**
 * Flattens geometry into the facts that JSON-Logic rule conditions read.
 * This is the contract between the geometry engine and the rule library:
 * a rule can only refer to keys produced here.
 */
@Injectable()
export class VastuFactsBuilder {
  build(geometry: VastuGeometry, model: PlanModel, planType: PlanType): RuleSubject[] {
    const subjects: RuleSubject[] = [];
    const { plot } = geometry;
    const pd = model.plotDetails ?? {};
    const site = pd.site ?? {};
    const finds = site.finds ?? [];
    const uniq = <T>(xs: T[]) => [...new Set(xs)];
    const lowSides = uniq([...(pd.lowSides ?? []), ...(pd.slopeTowards ? [pd.slopeTowards] : [])]);
    const open = plot.openSpace;
    const entranceSide = geometry.entrance?.side ?? null;

    subjects.push({
      id: 'plot',
      label: 'Plot',
      scope: VASTU_SCOPES.PLOT,
      facts: {
        planType,
        shape: plot.shape,
        aspectRatio: plot.aspectRatio,
        fillRatio: plot.fillRatio,
        area: plot.area,
        tiltDeg: plot.tiltDeg,
        longAxis:
          plot.aspectRatio < 1.15
            ? null
            : plot.bbox.maxX - plot.bbox.minX > plot.bbox.maxY - plot.bbox.minY
              ? 'EW'
              : 'NS',
        cutCorners: uniq([...plot.cuts.map((c) => c.corner), ...(pd.cutCorners ?? [])]),
        cuts: Object.fromEntries(plot.cuts.map((c) => [c.corner, c.missingPct])),
        extendedCorners: pd.extendedCorners ?? [],
        roadSides: pd.roadSides ?? [],
        slopeTowards: pd.slopeTowards ?? null,
        highSides: pd.highSides ?? [],
        lowSides,
        slopeKnown: (pd.highSides ?? []).length > 0 || lowSides.length > 0,
        openSpace: open,
        // Book p.5: open land most on the east, then north, then south, least on the west.
        openEastOverWest: open ? open.E > open.W : null,
        openNorthOverSouth: open ? open.N > open.S : null,
        openWestOverEast: open ? open.W > open.E && open.W > 0.5 : null,
        openSouthOverNorth: open ? open.S > open.N && open.S > 0.5 : null,
        soilColour: site.soilColour ?? null,
        pitRefill: site.pitRefill ?? null,
        waterPit: site.waterPit ?? null,
        finds,
        badFinds: finds.filter((f) => (BAD_FINDS as readonly string[]).includes(f)),
        goodFinds: finds.filter((f) => (GOOD_FINDS as readonly string[]).includes(f)),
        surroundings: site.surroundings ?? [],
        entranceSide,
        hasEntrance: !!geometry.entrance,
      },
    });

    const b = pd.building;
    if (b && planType !== PlanType.EMPTY_PLOT) {
      const st = b.stairs ?? {};
      const stairRoom = geometry.rooms.find((r) => r.type === 'staircase');
      subjects.push({
        id: 'building',
        label: 'Doors & stairs',
        scope: VASTU_SCOPES.BUILDING,
        facts: {
          planType,
          entranceSide,
          doorSides: b.doorSides ?? [],
          doorSideCount: (b.doorSides ?? []).length,
          doorCount: b.doorCount ?? null,
          windowCount: b.windowCount ?? null,
          // Book p.27: the number of doors and of windows should be odd (5, 11, 21).
          doorsOdd: b.doorCount == null ? null : b.doorCount % 2 === 1,
          windowsOdd: b.windowCount == null ? null : b.windowCount % 2 === 1,
          openingsOdd:
            b.doorCount == null && b.windowCount == null
              ? null
              : (b.doorCount == null || b.doorCount % 2 === 1) &&
                (b.windowCount == null || b.windowCount % 2 === 1),
          bigWindowsSouthWest: b.bigWindowsSouthWest ?? null,
          hasStairs: !!stairRoom || Object.keys(st).length > 0,
          stairZone: stairRoom?.zone8 ?? null,
          stairClimb: st.climb ?? null,
          stairTurn: st.turn ?? null,
          stairSteps: st.steps ?? null,
          stairStepsMod3: st.steps != null ? st.steps % 3 : null,
          stairUnder: st.under ?? null,
          stairSpiral: st.spiral ?? null,
          stairVisibleFromEntrance: st.visibleFromEntrance ?? null,
          stairOverMainDoor: st.overMainDoor ?? null,
          stairPillarBelow: st.pillarBelow ?? null,
          shuttersOpen: b.shuttersOpen ?? [],
          shuttersClosed: b.shuttersClosed ?? [],
        },
      });
    }

    for (const r of geometry.rooms) {
      subjects.push({
        id: r.id,
        label: r.label,
        scope: VASTU_SCOPES.ROOM,
        facts: {
          planType,
          type: r.type,
          zone8: r.zone8,
          zone16: r.zone16,
          inBrahmasthan: r.inBrahmasthan,
          brahmasthanSharePct: r.brahmasthanSharePct,
          zoneShares: r.zoneShares,
          area: r.area,
          areaPctOfPlot: r.areaPctOfPlot,
          aspectRatio: r.aspectRatio,
          adjacentTypes: r.adjacentTypes,
          facingTypes: r.facingTypes,
        },
      });
    }

    for (const f of geometry.fixtures) {
      subjects.push({
        id: f.id,
        label: f.type.replace(/_/g, ' '),
        scope: VASTU_SCOPES.FIXTURE,
        facts: {
          planType,
          type: f.type,
          zone8: f.zone8,
          zone16: f.zone16,
          inBrahmasthan: f.inBrahmasthan,
        },
      });
    }

    for (const it of geometry.interiors) {
      subjects.push({
        id: it.id,
        label: `${it.label} · ${it.roomLabel}`,
        scope: VASTU_SCOPES.INTERIOR,
        facts: {
          planType,
          type: it.type,
          roomType: it.roomType,
          zone: it.zone,
          facing: it.facing,
          againstWall: it.againstWall,
          nearTypes: it.nearTypes,
          entranceSide,
        },
      });
    }

    if (geometry.entrance) {
      const e = geometry.entrance;
      subjects.push({
        id: 'entrance',
        label: model.entrance?.label ?? 'Main entrance',
        scope: VASTU_SCOPES.ENTRANCE,
        facts: {
          planType,
          side: e.side,
          pada: e.padaCode,
          padaIndex: e.padaIndex,
          zone8: e.zone8,
          zone16: e.zone16,
        },
      });
    }

    return subjects;
  }
}
