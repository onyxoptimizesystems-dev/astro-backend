"""
Primitives → PlanModel. Shared by every file format.

  1. Find the plot boundary.
  2. Build room candidates: closed outlines + faces formed by wall lines.
  3. Attach text labels to rooms; place fixtures, entrance and roads from labels.
  4. Detect north; score confidence; list what the user must review.

Input primitives must already be scaled to the output unit (ft or m), y up.
The output is a *proposal*. The user always confirms it on the correction screen.
"""

import logging
import math
from dataclasses import dataclass, field

from shapely import Point as SPoint
from shapely import Polygon, set_precision
from shapely.geometry import MultiLineString
from shapely.geometry.polygon import orient
from shapely.ops import polygonize, unary_union

from app.core.errors import ParseError
from app.parsers.common.north import detect_north
from app.parsers.common.primitives import Primitives, Pt
from app.parsers.common.units import Thresholds, UnitInfo, thresholds_for
from app.parsers.common.vocabulary import (
    ENTRANCE_BLOCK_PATTERN,
    PLOT_LAYER_PATTERN,
    ROOM_LAYER_PATTERN,
    classify_fixture,
    classify_room,
    clean_text,
    is_entrance,
    is_north_marker,
    is_road,
)
from app.schemas.parse import ParseResult, ParseReview, ParseStats
from app.schemas.plan_model import (
    PlanEntrance,
    PlanFixture,
    PlanModel,
    PlanRoom,
    PlotBoundary,
    PlotDetails,
    Point,
    RoomType,
)

log = logging.getLogger(__name__)

DIRECTIONS_8 = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"]


@dataclass
class _Candidate:
    poly: Polygon
    source: str  # "room_layer" | "closed_polyline" | "wall_face"
    labels: list[tuple[RoomType, str]] = field(default_factory=list)


def build_plan(
    prims: Primitives,
    units: UnitInfo,
    *,
    warnings: list[str] | None = None,
    page: int | None = None,
    page_count: int | None = None,
) -> ParseResult:
    th = thresholds_for(units.output_unit)
    warnings = list(warnings or [])

    plot, plot_source = find_plot(prims, th)
    candidates = _room_candidates(prims, plot, th)
    texts = [(clean_text(t.raw), t) for t in prims.texts]

    # ── Room labels ───────────────────────────────────────────
    orphan_labels: list[str] = []
    for text, t in texts:
        room_type = classify_room(text)
        if room_type is None or classify_fixture(text) or is_entrance(text) or is_road(text):
            continue
        pt = SPoint(t.center)
        containing = [c for c in candidates if c.poly.contains(pt)]
        if containing:
            min(containing, key=lambda c: c.poly.area).labels.append((room_type, _title(t.raw)))
        elif plot.buffer(th.label_search_radius).contains(pt):
            orphan_labels.append(_title(t.raw))

    for label in orphan_labels:
        warnings.append(
            f"Found the label '{label}' but its walls do not form a closed room "
            "(often a door opening). Draw this room on the correction screen."
        )

    rooms, unlabeled_ids, merged_labels = _build_rooms(candidates, th, warnings)

    # ── Fixtures, entrance, roads ─────────────────────────────
    fixtures: list[PlanFixture] = []
    entrance: PlanEntrance | None = None
    road_points: list[Pt] = []
    inside_plot = plot.buffer(th.label_search_radius)
    fixture_counts: dict[str, int] = {}

    for text, t in texts:
        if not text:
            continue
        pt = SPoint(t.center)
        if is_road(text) and not plot.contains(pt):
            road_points.append(t.center)
            continue
        if entrance is None and is_entrance(text) and inside_plot.contains(pt):
            entrance = PlanEntrance(point=_pt(t.center), label=_title(t.raw))
            continue
        fixture_type = classify_fixture(text)
        if fixture_type and inside_plot.contains(pt):
            n = fixture_counts[fixture_type.value] = fixture_counts.get(fixture_type.value, 0) + 1
            fixtures.append(
                PlanFixture(id=f"{fixture_type.value}-{n}", type=fixture_type, point=_pt(t.center))
            )

    if entrance is None:
        for b in prims.blocks:
            if ENTRANCE_BLOCK_PATTERN.search(b.name) and inside_plot.contains(SPoint(b.point)):
                entrance = PlanEntrance(point=_pt(b.point), label="Main entrance")
                break
    if entrance is None:
        warnings.append("Main entrance not found — mark it on the correction screen.")

    # ── North ─────────────────────────────────────────────────
    north = detect_north(prims)
    north_angle = north.angle_deg if north else 0.0
    if north is None:
        has_marker = any(is_north_marker(text) for text, _ in texts)
        problem = (
            "North arrow found but its direction could not be read"
            if has_marker
            else "No north arrow found"
        )
        warnings.append(f"{problem}; assumed north is up. Set true north on the correction screen.")

    road_sides = _road_sides(road_points, plot, north_angle)

    # ── Normalise: move the plot's bottom-left corner to (0, 0) ──
    minx, miny = plot.bounds[0], plot.bounds[1]

    def shift(p: Point) -> Point:
        # "+ 0.0" turns -0.0 into 0.0
        return Point(x=round(p.x - minx, 3) + 0.0, y=round(p.y - miny, 3) + 0.0)

    model = PlanModel(
        unit=units.output_unit,
        north_angle_deg=north_angle,
        plot=PlotBoundary(boundary=[shift(p) for p in _ring(plot)]),
        rooms=[r.model_copy(update={"polygon": [shift(p) for p in r.polygon]}) for r in rooms],
        fixtures=[f.model_copy(update={"point": shift(f.point)}) for f in fixtures],
        entrance=entrance.model_copy(update={"point": shift(entrance.point)}) if entrance else None,
        plot_details=PlotDetails(road_sides=road_sides),
    )

    confidence = _confidence(
        plot_source=plot_source,
        north_found=north is not None,
        entrance_found=entrance is not None,
        units_guessed=units.guessed,
        rooms=len(rooms),
        unlabeled=len(unlabeled_ids),
        orphans=len(orphan_labels) + len(merged_labels),
    )

    return ParseResult(
        model=model,
        confidence=confidence,
        warnings=warnings,
        review=ParseReview(
            plot_source=plot_source,
            north_detected=north is not None,
            entrance_detected=entrance is not None,
            unlabeled_room_ids=unlabeled_ids,
            unit_source=units.source,
        ),
        stats=ParseStats(
            entities=prims.entity_count,
            layers=prims.layers,
            texts=len(prims.texts),
            candidate_polygons=len(candidates),
            source_units=units.source_units,
            scale_to_output=units.scale,
            page=page,
            page_count=page_count,
        ),
    )


# ── Plot ──────────────────────────────────────────────────────


def find_plot(prims: Primitives, th: Thresholds) -> tuple[Polygon, str]:
    closed = [(_poly(s.points), s.layer) for s in prims.closed_shapes]
    closed = [(p, layer) for p, layer in closed if p is not None and p.area > th.min_room_area]

    on_plot_layer = [p for p, layer in closed if PLOT_LAYER_PATTERN.search(layer)]
    if on_plot_layer:
        return max(on_plot_layer, key=lambda p: p.area), "plot_layer"

    outline = _wall_outline(prims, th)
    if closed:
        largest = max((p for p, _ in closed), key=lambda p: p.area)
        # Accept the largest closed polyline if it encloses (almost) all the linework.
        if outline is None or largest.area >= outline.area * 0.9:
            return largest, "largest_closed_polyline"

    if outline is not None:
        return outline, "wall_outline"
    raise ParseError("Could not find a plot boundary or any closed outline in the drawing.")


def _wall_outline(prims: Primitives, th: Thresholds) -> Polygon | None:
    faces = _wall_faces(prims, th)
    if not faces:
        return None
    merged = unary_union(faces)
    geoms = getattr(merged, "geoms", [merged])
    biggest = max(geoms, key=lambda g: g.area)
    return Polygon(biggest.exterior) if biggest.area > 0 else None


# ── Rooms ─────────────────────────────────────────────────────


def _wall_faces(prims: Primitives, th: Thresholds) -> list[Polygon]:
    segments = [s for s in prims.wall_segments if s[0] != s[1]]
    if not segments:
        return []
    lines = set_precision(MultiLineString(segments), th.snap_grid)
    noded = unary_union(lines)  # splits lines at every intersection
    return [p for p in polygonize(noded) if p.is_valid and p.area > 0]


def _room_candidates(prims: Primitives, plot: Polygon, th: Thresholds) -> list[_Candidate]:
    plot_zone = plot.buffer(th.wall_half_thickness * 2)
    out: list[_Candidate] = []

    def add(poly: Polygon | None, source: str) -> None:
        if poly is None or poly.area < th.min_room_area:
            return
        if poly.area >= plot.area * 0.97:  # the plot/outer wall itself
            return
        if not plot_zone.contains(poly.representative_point()):
            return
        if poly.buffer(-th.wall_half_thickness).is_empty:  # a wall strip, not a room
            return
        if poly.interiors and sum(Polygon(i).area for i in poly.interiors) > 0.3 * poly.area:
            return  # a ring of wall around rooms
        for existing in out:
            inter = existing.poly.intersection(poly).area
            if inter / min(existing.poly.area, poly.area) > 0.9 and _iou(existing.poly, poly) > 0.8:
                return  # duplicate of a better-sourced candidate
        out.append(_Candidate(poly, source))

    shapes = sorted(
        prims.closed_shapes, key=lambda s: 0 if ROOM_LAYER_PATTERN.search(s.layer) else 1
    )
    for s in shapes:
        add(
            _poly(s.points),
            "room_layer" if ROOM_LAYER_PATTERN.search(s.layer) else "closed_polyline",
        )
    for face in _wall_faces(prims, th):
        add(face, "wall_face")
    return out


def _build_rooms(
    candidates: list[_Candidate], th: Thresholds, warnings: list[str]
) -> tuple[list[PlanRoom], list[str], list[str]]:
    """Returns (rooms, unlabelled room ids, labels of outlines that merged several room types)."""
    rooms: list[PlanRoom] = []
    unlabeled: list[str] = []
    merged: list[str] = []
    counts: dict[str, int] = {}

    for c in sorted(candidates, key=lambda c: (-c.poly.centroid.y, c.poly.centroid.x)):
        if c.labels:
            room_type = c.labels[0][0]
            label = " + ".join(dict.fromkeys(lbl for _, lbl in c.labels))
            if len({t for t, _ in c.labels}) > 1:
                merged.append(label)
                warnings.append(
                    f"'{label}' share one outline (often a door opening joins two rooms); "
                    f"treated as {room_type.value}. Split it on the correction screen if needed."
                )
        else:
            # Unlabelled closed shapes: keep only real-sized ones for the user to name.
            if c.source == "wall_face" and c.poly.area < th.min_room_area * 2:
                continue
            # An island inside another room's outline is furniture/a fixture symbol.
            if any(
                o is not c
                and Polygon(o.poly.exterior).contains(c.poly.representative_point())
                and o.poly.area > c.poly.area
                for o in candidates
            ):
                continue
            room_type, label = RoomType.OTHER, None

        n = counts[room_type.value] = counts.get(room_type.value, 0) + 1
        room_id = f"{room_type.value.replace('_', '-')}-{n}"
        if label is None:
            label = f"Unlabelled room {n}"
            unlabeled.append(room_id)
        rooms.append(PlanRoom(id=room_id, type=room_type, label=label, polygon=_ring(c.poly)))

    if unlabeled:
        warnings.append(
            f"{len(unlabeled)} room(s) have no name — label them on the correction screen."
        )
    return rooms, unlabeled, merged


# ── Roads ─────────────────────────────────────────────────────


def _road_sides(points: list[Pt], plot: Polygon, north_angle: float) -> list[str]:
    c = plot.centroid
    sides: list[str] = []
    for x, y in points:
        bearing = (math.degrees(math.atan2(x - c.x, y - c.y)) - north_angle) % 360
        side = DIRECTIONS_8[round(bearing / 45) % 8]
        if side not in sides:
            sides.append(side)
    return sides


# ── Helpers ───────────────────────────────────────────────────


def _poly(points: list[Pt]) -> Polygon | None:
    if len(points) < 3:
        return None
    p = Polygon(points)
    if not p.is_valid:
        p = p.buffer(0)
        if p.geom_type != "Polygon":
            return None
    return p


def _ring(poly: Polygon) -> list[Point]:
    simple = orient(poly.simplify(1e-6), sign=1.0)
    coords = list(simple.exterior.coords)[:-1]
    return [Point(x=round(x, 3), y=round(y, 3)) for x, y in coords]


def _pt(p: Pt) -> Point:
    return Point(x=round(p[0], 3), y=round(p[1], 3))


def _iou(a: Polygon, b: Polygon) -> float:
    union = a.union(b).area
    return a.intersection(b).area / union if union else 0.0


def _title(raw: str) -> str:
    first = clean_text(raw)
    return first.title()[:80] if first else raw.strip()[:80]


def _confidence(
    *,
    plot_source: str,
    north_found: bool,
    entrance_found: bool,
    units_guessed: bool,
    rooms: int,
    unlabeled: int,
    orphans: int,
) -> float:
    score = 1.0
    score -= {"plot_layer": 0.0, "largest_closed_polyline": 0.1, "wall_outline": 0.25}[plot_source]
    if not north_found:
        score -= 0.25
    if not entrance_found:
        score -= 0.1
    if units_guessed:
        score -= 0.15
    if rooms == 0:
        score -= 0.3
    else:
        score -= 0.2 * (unlabeled / rooms)
    score -= min(0.2, 0.05 * orphans)
    return round(max(0.05, min(1.0, score)), 2)
