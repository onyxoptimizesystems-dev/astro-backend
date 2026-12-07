"""
Builds sample vector PDF plans with reportlab — the same house as dxf_factory,
drawn on an A3 sheet with a frame, title block, door swings and furniture.

The layout is defined in "plan units" (40 × 60). `unit_len` sets how long one
plan unit is in reality (1 ft, or 0.3 m), `pts_per_real` the drawing scale.
"""

from pathlib import Path

from reportlab.lib.pagesizes import A3
from reportlab.pdfgen import canvas

PTS_PER_M_1_100 = 72 / 0.0254 / 100  # 1:100
PTS_PER_FT_EIGHTH = 72 / 8  # 1/8" = 1'-0"


def build_house_pdf(
    path: Path,
    *,
    unit: str = "m",  # "m" → 0.3 m per plan unit; "ft" → 1 ft per plan unit
    scale_text: str | None = "SCALE 1:100",
    dimensions: bool = False,
    north: str = "up",  # "up" | "right" | "compass" | "none"
    poche_walls: bool = False,
    cover_page: bool = False,
) -> Path:
    unit_len = 0.3 if unit == "m" else 1.0
    pts_per_real = PTS_PER_M_1_100 if unit == "m" else PTS_PER_FT_EIGHTH
    k = unit_len * pts_per_real  # points per plan unit
    ox, oy = 150.0, 250.0  # plot origin on paper
    pw, ph = A3

    c = canvas.Canvas(str(path), pagesize=A3)

    if cover_page:
        c.setFont("Helvetica-Bold", 28)
        c.drawCentredString(pw / 2, ph / 2, "PROPOSED RESIDENCE — DRAWING SET")
        c.showPage()

    def P(x: float, y: float) -> tuple[float, float]:
        return ox + x * k, oy + y * k

    def line(a, b, width=1.0):
        c.setLineWidth(width)
        c.line(*P(*a), *P(*b))

    def text(s, x, y, size=9):
        c.setFont("Helvetica", size)
        px, py = P(x, y)
        c.drawCentredString(px, py - size * 0.35, s)

    # Sheet frame + title block (must be ignored)
    c.setLineWidth(2)
    c.rect(20, 20, pw - 40, ph - 40)
    c.setLineWidth(0.8)
    c.rect(pw - 320, 20, 300, 110)
    c.line(pw - 320, 75, pw - 20, 75)
    c.setFont("Helvetica", 10)
    c.drawString(pw - 310, 100, "PROJECT: RESIDENCE")
    if scale_text:
        c.drawString(pw - 310, 45, scale_text)

    # Plot boundary (closed path)
    c.setLineWidth(2.5)
    p = c.beginPath()
    p.moveTo(*P(0, 0))
    for pt in [(40, 0), (40, 60), (0, 60)]:
        p.lineTo(*P(*pt))
    p.close()
    c.drawPath(p)

    # Internal walls
    if poche_walls:
        t = 0.75  # wall thickness in plan units, filled
        c.setFillGray(0.2)
        for x0, y0, x1, y1 in [
            (20 - t / 2, 0, 20 + t / 2, 60),
            (0, 20 - t / 2, 40, 20 + t / 2),
            (0, 40 - t / 2, 40, 40 + t / 2),
        ]:
            ax, ay = P(x0, y0)
            bx, by = P(x1, y1)
            c.rect(ax, ay, bx - ax, by - ay, stroke=0, fill=1)
        c.setFillGray(0)
    else:
        line((20, 0), (20, 60), 1.5)
        line((0, 20), (40, 20), 1.5)
        line((0, 40), (40, 40), 1.5)

    # Toilet walls in the NE corner
    line((30, 50), (40, 50), 1.2)
    line((30, 50), (30, 60), 1.2)

    # Door swing arc (must not become a wall)
    c.setLineWidth(0.5)
    ax, ay = P(5, 20)
    c.arc(ax - 3 * k, ay - 3 * k, ax + 3 * k, ay + 3 * k, 0, 90)

    # Bed drawn as a plain rectangle inside the NW bedroom (must not become a room)
    bx, by = P(3, 44)
    c.setLineWidth(0.4)
    c.rect(bx, by, 6 * k, 7 * k)

    # Labels
    text("M. BED ROOM", 10, 12)
    text("12'0\" X 14'0\"", 10, 10, 7)
    text("KITCHEN", 30, 10)
    text("LIVING /", 10, 30.6)
    text("DINING", 10, 29.2)
    text("BED ROOM", 10, 54)
    text("TOILET", 35, 55)
    text("POOJA", 25, 45)
    text("BOREWELL", 35, 30, 8)
    text("SEPTIC TANK", 4, 58, 6)
    text("MAIN ENTRANCE", 10, 58.6, 6)
    text("30' WIDE ROAD", 20, 66)

    if dimensions:
        if unit == "ft":
            text("40'-0\"", 20, -3)
            text("60'-0\"", -4, 30)
        else:
            text("12000", 20, -3)
            text("18000", -4, 30)

    # North indicator
    if north == "up":
        line((50, 30), (50, 40), 1)
        text("N", 50, 41.5, 12)
    elif north == "right":
        line((45, 30), (55, 30), 1)
        text("N", 56.5, 30, 12)
    elif north == "compass":
        cx, cy = P(50, 30)
        c.setLineWidth(0.8)
        c.circle(cx, cy, 3 * k)
        text("N", 50, 33.2, 10)

    c.showPage()
    c.save()
    return path
