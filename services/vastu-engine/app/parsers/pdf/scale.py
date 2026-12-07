"""
Real-world scale of a PDF plan. PDF coordinates are paper points (1/72 inch),
so we need the drawing scale. Sources, most reliable first:

  1. Scale text on the sheet: "SCALE 1:100" or 1/8" = 1'-0".
  2. Dimension labels along the plot edges: 40'-0", 12.19 m, 9000 (mm) —
     each gives real length / paper length; the median wins.
  3. Nothing found: assume 1:100 metric and flag it for review.
"""

import math
import re
import statistics
from dataclasses import dataclass

from shapely import LineString, Polygon
from shapely import Point as SPoint

from app.parsers.common.primitives import Primitives
from app.parsers.common.units import UnitInfo

INCH_PER_POINT = 1 / 72
METRE_PER_POINT = 0.0254 / 72

_METRIC_SCALE = re.compile(r"(?<![\d.])1\s*:\s*(\d{1,4})(?![\d.])")
_IMPERIAL_SCALE = re.compile(
    r"(?:(\d+)\s*/\s*(\d+)|(\d+(?:\.\d+)?))\s*(?:\"|″|''|in)\s*=\s*1\s*(?:'|′|ft)", re.IGNORECASE
)
_FEET_INCHES = re.compile(r"^(\d{1,3})\s*['′]\s*-?\s*(?:(\d{1,2}(?:\.\d+)?)\s*(?:\"|″|'')?)?$")
_METRES = re.compile(r"^(\d{1,3}(?:\.\d{1,3})?)\s*m$", re.IGNORECASE)
_MILLIMETRES = re.compile(r"^(\d{3,6})\s*(?:mm)?$", re.IGNORECASE)


@dataclass(frozen=True)
class _Vote:
    unit: str  # "ft" | "m"
    per_point: float


def detect_scale(prims: Primitives, plot: Polygon) -> tuple[UnitInfo, list[str]]:
    """Returns the unit info and any warnings for the user."""
    for t in prims.texts:
        raw = t.raw.lower()
        if m := _METRIC_SCALE.search(raw):
            n = int(m.group(1))
            if 5 <= n <= 2000:
                return UnitInfo(f"1:{n} (metric)", "m", METRE_PER_POINT * n, "scale_text"), []
        if m := _IMPERIAL_SCALE.search(raw):
            paper_inches = int(m.group(1)) / int(m.group(2)) if m.group(1) else float(m.group(3))
            if paper_inches > 0:
                ft_per_point = INCH_PER_POINT / paper_inches
                return UnitInfo(f"{m.group(0)} (imperial)", "ft", ft_per_point, "scale_text"), []

    votes = _dimension_votes(prims, plot)
    if votes:
        unit = max(("ft", "m"), key=lambda u: sum(v.unit == u for v in votes))
        values = [v.per_point for v in votes if v.unit == unit]
        per_point = statistics.median(values)
        warnings = []
        if len(values) > 1 and max(values) / min(values) > 1.15:
            warnings.append("Plot dimension labels disagree with each other; check the plot size.")
        label = f"from {len(values)} dimension label(s)"
        return UnitInfo(label, unit, per_point, "dimensions"), warnings  # type: ignore[arg-type]

    return UnitInfo("1:100 (assumed)", "m", METRE_PER_POINT * 100, "guessed"), [
        "No drawing scale or plot dimensions found; assumed 1:100. Check the plot size."
    ]


def parse_length(text: str) -> tuple[str, float] | None:
    """'40\\'-0"' → ('ft', 40.0); '12.5 m' → ('m', 12.5); '9000' → ('m', 9.0)."""
    s = text.strip().lower().replace(" ", "")
    if m := _FEET_INCHES.match(s):
        return "ft", int(m.group(1)) + float(m.group(2) or 0) / 12
    if m := _METRES.match(s):
        return "m", float(m.group(1))
    if m := _MILLIMETRES.match(s):
        mm = int(m.group(1))
        return ("m", mm / 1000) if mm >= 300 else None
    return None


def _dimension_votes(prims: Primitives, plot: Polygon) -> list[_Vote]:
    coords = list(plot.exterior.coords)
    edges = [LineString([a, b]) for a, b in zip(coords, coords[1:], strict=False)]
    longest = max((e.length for e in edges), default=0)
    edges = [e for e in edges if e.length >= longest * 0.25]

    votes: list[_Vote] = []
    for t in prims.texts:
        parsed = parse_length(t.raw.split("\n")[0])
        if not parsed:
            continue
        unit, real = parsed
        pt = SPoint(t.center)
        for edge in edges:
            pos = edge.project(pt, normalized=True)
            dist = edge.distance(pt)
            # Label sits beside the middle of the edge, not far from it.
            if 0.25 <= pos <= 0.75 and dist <= max(edge.length * 0.15, t.height * 6):
                if real > 0 and edge.length > 0 and math.isfinite(real / edge.length):
                    votes.append(_Vote(unit, real / edge.length))
                break
    return votes
