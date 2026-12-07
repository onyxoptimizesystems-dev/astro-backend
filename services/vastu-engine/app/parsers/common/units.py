"""Drawing units → output unit (ft for imperial drawings, m for metric)."""

from dataclasses import dataclass
from typing import Literal

UnitSource = Literal["header", "scale_text", "dimensions", "guessed"]

# DXF $INSUNITS codes we support.
_INSUNITS: dict[int, tuple[str, Literal["ft", "m"], float]] = {
    1: ("inch", "ft", 1 / 12),
    2: ("foot", "ft", 1.0),
    4: ("millimetre", "m", 0.001),
    5: ("centimetre", "m", 0.01),
    6: ("metre", "m", 1.0),
}


@dataclass(frozen=True)
class UnitInfo:
    source_units: str
    output_unit: Literal["ft", "m"]
    scale: float  # multiply drawing coordinates by this to get output units
    source: UnitSource

    @property
    def guessed(self) -> bool:
        return self.source == "guessed"


def resolve_dxf_units(insunits: int, max_extent: float) -> UnitInfo:
    """
    Uses the DXF header when it is set. For unitless drawings (common in
    exported plans) it guesses from size: anything spanning > 1000 units is
    taken as millimetres, otherwise feet. The guess is flagged for review.
    """
    if insunits in _INSUNITS:
        name, out, scale = _INSUNITS[insunits]
        return UnitInfo(name, out, scale, "header")
    if max_extent > 1000:
        return UnitInfo("millimetre (guessed)", "m", 0.001, "guessed")
    return UnitInfo("foot (guessed)", "ft", 1.0, "guessed")


@dataclass(frozen=True)
class Thresholds:
    min_room_area: float  # smaller closed shapes are ducts, columns, symbols
    wall_half_thickness: float  # inward buffer that erases wall strips but not rooms
    snap_grid: float  # merges near-coincident wall endpoints
    label_search_radius: float


def thresholds_for(unit: Literal["ft", "m"]) -> Thresholds:
    if unit == "m":
        return Thresholds(
            min_room_area=1.5, wall_half_thickness=0.2, snap_grid=0.01, label_search_radius=3.0
        )
    return Thresholds(
        min_room_area=16.0, wall_half_thickness=0.65, snap_grid=0.03, label_search_radius=10.0
    )


def relative_thresholds(extent: float) -> Thresholds:
    """For drawings whose real-world scale is not known yet (e.g. PDF points)."""
    return Thresholds(
        min_room_area=(extent * 0.03) ** 2,
        wall_half_thickness=extent * 0.003,
        snap_grid=extent * 0.0005,
        label_search_radius=extent * 0.05,
    )
