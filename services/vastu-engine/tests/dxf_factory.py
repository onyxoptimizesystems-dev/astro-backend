"""
Builds realistic sample DXF plans for tests and demos.

Base plan (feet): 40 × 60 ft plot, 6 rooms of 20 × 20 drawn with single wall
lines, a toilet drawn as a closed polyline on a ROOMS layer, furniture that
must be ignored, fixtures, a main-entrance label, a road label and a north arrow.
"""

from pathlib import Path

import ezdxf
from ezdxf.enums import TextEntityAlignment
from ezdxf.layouts import Modelspace

FT_TO_MM = 304.8


def _text(msp: Modelspace, text: str, x: float, y: float, k: float, h: float = 1.0) -> None:
    msp.add_text(text, height=h * k, dxfattribs={"layer": "TEXT"}).set_placement(
        (x * k, y * k), align=TextEntityAlignment.MIDDLE_CENTER
    )


def build_house(
    path: Path,
    *,
    north: str = "up",  # "up" | "right" | "block30" | "none"
    insunits: int = 2,
    scale: float = 1.0,  # drawing units per foot
    door_gap: bool = False,
) -> Path:
    doc = ezdxf.new("R2018", setup=True)
    doc.header["$INSUNITS"] = insunits
    msp = doc.modelspace()
    k = scale
    for name in ("PLOT", "WALLS", "ROOMS", "FURNITURE", "TEXT", "NORTH"):
        doc.layers.add(name)

    def line(a, b, layer="WALLS"):
        msp.add_line((a[0] * k, a[1] * k), (b[0] * k, b[1] * k), dxfattribs={"layer": layer})

    def rect(x0, y0, x1, y1, layer):
        msp.add_lwpolyline(
            [(x0 * k, y0 * k), (x1 * k, y0 * k), (x1 * k, y1 * k), (x0 * k, y1 * k)],
            close=True,
            dxfattribs={"layer": layer},
        )

    # Plot boundary
    rect(0, 0, 40, 60, "PLOT")

    # Internal walls → six 20×20 rooms
    if door_gap:
        # NW bedroom's south wall has a 3 ft door opening → room is not closed
        line((0, 40), (8, 40))
        line((11, 40), (40, 40))
        line((20, 40), (20, 60))
        line((20, 0), (20, 40))
    else:
        line((20, 0), (20, 60))
        line((0, 40), (40, 40))
    line((0, 20), (40, 20))

    # Toilet in the NE corner, drawn as a closed polyline on the ROOMS layer
    rect(30, 50, 40, 60, "ROOMS")

    # Furniture (must not become rooms): a block and a loose rectangle
    bed = doc.blocks.new("BED_DOUBLE")
    bed.add_lwpolyline([(0, 0), (6 * k, 0), (6 * k, 7 * k), (0, 7 * k)], close=True)
    msp.add_blockref("BED_DOUBLE", (4 * k, 45 * k), dxfattribs={"layer": "FURNITURE"})
    rect(3, 3, 9, 10, "FURNITURE")

    # Labels
    _text(msp, "M. BED ROOM", 10, 12, k)
    _text(msp, "12'0\" X 14'0\"", 10, 9, k, 0.6)  # dimension text — ignored
    _text(msp, "KITCHEN", 30, 10, k)
    msp.add_mtext(
        "LIVING / DINING", dxfattribs={"layer": "TEXT", "char_height": 1.0 * k}
    ).set_location((10 * k, 30 * k), attachment_point=5)
    _text(msp, "BED ROOM", 10, 52, k)
    _text(msp, "TOILET", 35, 55, k)
    _text(msp, "POOJA", 25, 45, k)

    # Fixtures, entrance, road
    _text(msp, "BOREWELL", 35, 30, k, 0.8)
    _text(msp, "SEPTIC TANK", 4, 58, k, 0.6)
    _text(msp, "MAIN ENTRANCE", 10, 58.5, k, 0.6)
    _text(msp, "30' WIDE ROAD", 20, 66, k)

    # North arrow
    if north == "up":
        line((50, 30), (50, 40), "NORTH")
        _text(msp, "N", 50, 41, k)
    elif north == "right":
        line((45, 30), (55, 30), "NORTH")
        _text(msp, "N", 56, 30, k)
    elif north == "block30":
        arrow = doc.blocks.new("NORTH_ARROW")
        arrow.add_line((0, 0), (0, 10 * k))
        msp.add_blockref(
            "NORTH_ARROW", (50 * k, 30 * k), dxfattribs={"rotation": 30, "layer": "NORTH"}
        )

    doc.saveas(path)
    return path
