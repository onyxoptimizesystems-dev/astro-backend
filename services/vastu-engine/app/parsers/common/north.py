"""
North-arrow detection. Returns the angle of true north in degrees clockwise
from the drawing's +Y axis (the PlanModel convention), or None.

Strategies, most reliable first:
  1. A block named like NORTH / N-ARROW / COMPASS → its rotation.
  2. A text "N"/"NORTH" with a line ending next to it → line direction (tail → head).
  3. A text "N" next to a circle → direction from the circle's centre to the text.
"""

import math
from dataclasses import dataclass
from typing import Literal

from app.parsers.common.primitives import Primitives, Pt
from app.parsers.common.vocabulary import NORTH_BLOCK_PATTERN, clean_text, is_north_marker


@dataclass(frozen=True)
class NorthResult:
    angle_deg: float
    method: Literal["block", "arrow_line", "compass_circle"]


def _angle_from_vector(dx: float, dy: float) -> float:
    return round(math.degrees(math.atan2(dx, dy)) % 360, 1)


def _dist(a: Pt, b: Pt) -> float:
    return math.hypot(a[0] - b[0], a[1] - b[1])


def detect_north(prims: Primitives) -> NorthResult | None:
    # 1. North-arrow block: the symbol is drawn pointing up; DXF rotation is CCW.
    for block in prims.blocks:
        if NORTH_BLOCK_PATTERN.search(block.name):
            return NorthResult(round((-block.rotation) % 360, 1), "block")

    markers = [t for t in prims.texts if is_north_marker(clean_text(t.raw))]
    for t in markers:
        radius = max(t.height * 6, 1e-9)

        # 2. Arrow line whose head ends at the "N".
        best: tuple[float, Pt, Pt] | None = None
        for a, b in prims.all_segments:
            for head, tail in ((a, b), (b, a)):
                d = _dist(head, t.center)
                length = _dist(head, tail)
                if d <= radius and length >= t.height * 1.5 and (best is None or d < best[0]):
                    best = (d, head, tail)
        if best:
            _, head, tail = best
            return NorthResult(
                _angle_from_vector(head[0] - tail[0], head[1] - tail[1]), "arrow_line"
            )

        # 3. Compass circle with the "N" just outside/on its rim.
        for c in prims.circles:
            if _dist(c.center, t.center) <= c.radius + radius:
                return NorthResult(
                    _angle_from_vector(t.center[0] - c.center[0], t.center[1] - c.center[1]),
                    "compass_circle",
                )
    return None
