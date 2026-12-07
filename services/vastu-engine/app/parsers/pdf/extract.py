"""
Reads one page of a vector PDF into Primitives (PDF points, y up).

PDFs have no real layers or blocks, so this relies on geometry:
  - straight path segments, lines and rectangles → wall linework;
  - closed straight paths and rectangles → closed shapes (plot/room candidates);
  - Bézier-only round paths → circles (north compass); other curves (door swings) are skipped;
  - the drawing frame along the page edges is removed;
  - words are grouped into multi-line labels.
"""

import math
from pathlib import Path

import pdfplumber
from pdfplumber.page import Page
from pdfplumber.pdf import PDF

from app.core.errors import ParseError
from app.parsers.common.primitives import Circle, ClosedShape, Primitives, Pt, TextItem

MIN_VECTOR_SEGMENTS = 12
FRAME_MARGIN_RATIO = 0.03  # segments hugging the page edge are the sheet frame
FRAME_SIZE_RATIO = 0.8  # rectangles this large (vs. the page) are frames/borders


def open_pdf(path: Path) -> PDF:
    try:
        pdf = pdfplumber.open(str(path))
        _ = pdf.pages  # forces the page tree to load
    except Exception as exc:  # noqa: BLE001 — pdfminer raises many exception types
        raise ParseError(f"Not a readable PDF file: {exc}") from exc
    if not pdf.pages:
        pdf.close()
        raise ParseError("The PDF has no pages.")
    return pdf


def choose_page(pdf: PDF, page: int | None) -> int:
    """0-based index: the requested page, or the one with the most linework."""
    if page is not None:
        if page > len(pdf.pages):
            raise ParseError(f"Page {page} requested but the PDF has {len(pdf.pages)} page(s).")
        return page - 1
    counts = [
        len(p.lines) + len(p.rects) * 4 + sum(len(c.get("path", [])) for c in p.curves)
        for p in pdf.pages
    ]
    return max(range(len(counts)), key=lambda i: counts[i])


def extract_page(page: Page) -> Primitives:
    h = float(page.height)
    w = float(page.width)

    def flip(x: float, top: float) -> Pt:
        return (float(x), h - float(top))

    prims = Primitives(layers=[])
    segments: list[tuple[Pt, Pt]] = []

    for line in page.lines:
        pts = [flip(x, y) for x, y in line["pts"]]
        segments.extend(zip(pts, pts[1:], strict=False))

    for r in page.rects:
        x0, x1, top, bottom = r["x0"], r["x1"], r["top"], r["bottom"]
        if (x1 - x0) >= w * FRAME_SIZE_RATIO and (bottom - top) >= h * FRAME_SIZE_RATIO:
            continue  # sheet border
        corners = [flip(x0, bottom), flip(x1, bottom), flip(x1, top), flip(x0, top)]
        segments.extend(zip(corners, corners[1:] + corners[:1], strict=True))
        prims.closed_shapes.append(ClosedShape(corners, ""))

    for curve in page.curves:
        _collect_curve(curve, flip, segments, prims)

    # Drop the sheet frame: segments running along the page margins.
    mx, my = w * FRAME_MARGIN_RATIO, h * FRAME_MARGIN_RATIO

    def on_frame(seg: tuple[Pt, Pt]) -> bool:
        (ax, ay), (bx, by) = seg
        return (
            (ax < mx and bx < mx)
            or (ax > w - mx and bx > w - mx)
            or (ay < my and by < my)
            or (ay > h - my and by > h - my)
        )

    segments = [s for s in segments if s[0] != s[1] and not on_frame(s)]
    prims.wall_segments = segments
    prims.all_segments = list(segments)

    if len(segments) < MIN_VECTOR_SEGMENTS:
        if page.images:
            raise ParseError(
                "This PDF page is a scanned image, not a vector drawing. Photo/scan reading is "
                "not available yet — draw the plan on the correction screen."
            )
        raise ParseError("No drawing linework found on this PDF page.")

    prims.texts = _labels(page, flip)
    prims.entity_count = len(page.lines) + len(page.rects) + len(page.curves) + len(prims.texts)
    return prims


def _collect_curve(curve: dict, flip, segments: list[tuple[Pt, Pt]], prims: Primitives) -> None:
    path = curve.get("path") or []
    if not path:
        pts = [flip(x, y) for x, y in curve["pts"]]
        segments.extend(zip(pts, pts[1:], strict=False))
        return

    has_bezier = any(cmd[0] == "c" for cmd in path)
    if has_bezier and all(cmd[0] in ("m", "c", "h") for cmd in path):
        circle = _as_circle([flip(*cmd[-1]) for cmd in path if cmd[0] in ("m", "c")])
        if circle:
            prims.circles.append(circle)
        return  # arcs/door swings are not walls

    start: Pt | None = None
    current: Pt | None = None
    ring: list[Pt] = []
    for cmd in path:
        op = cmd[0]
        if op == "m":
            start = current = flip(*cmd[1])
            ring = [start]
        elif op == "l" and current is not None:
            nxt = flip(*cmd[1])
            segments.append((current, nxt))
            current = nxt
            ring.append(nxt)
        elif op == "c" and current is not None:
            current = flip(*cmd[-1])  # skip the curved piece, keep position
            ring = []
        elif op == "h" and current is not None and start is not None:
            if current != start:
                segments.append((current, start))
            if len(ring) >= 3:
                prims.closed_shapes.append(ClosedShape(list(ring), ""))
            current = start


def _as_circle(points: list[Pt]) -> Circle | None:
    if len(points) < 4:
        return None
    cx = sum(p[0] for p in points) / len(points)
    cy = sum(p[1] for p in points) / len(points)
    radii = [math.hypot(p[0] - cx, p[1] - cy) for p in points]
    r = sum(radii) / len(radii)
    if r <= 0 or max(abs(x - r) for x in radii) > 0.1 * r:
        return None
    return Circle((cx, cy), r)


def _labels(page: Page, flip) -> list[TextItem]:
    """Words → lines → multi-line labels (e.g. 'LIVING /' over 'DINING')."""
    words = page.extract_words(keep_blank_chars=True, x_tolerance=1.5, extra_attrs=["size"])
    words.sort(key=lambda wd: (round(wd["top"], 1), wd["x0"]))

    blocks: list[dict] = []
    for wd in words:
        size = float(wd.get("size") or (wd["bottom"] - wd["top"]))
        cx = (wd["x0"] + wd["x1"]) / 2
        for b in reversed(blocks):
            gap = wd["top"] - b["bottom"]
            if gap > size * 0.8:
                continue
            same_column = (
                abs(cx - (b["x0"] + b["x1"]) / 2)
                <= max((b["x1"] - b["x0"]), (wd["x1"] - wd["x0"])) / 2
            )
            if -size * 0.3 <= gap and same_column and abs(size - b["size"]) <= size * 0.25:
                b["lines"].append(wd["text"])
                b["x0"], b["x1"] = min(b["x0"], wd["x0"]), max(b["x1"], wd["x1"])
                b["bottom"] = max(b["bottom"], wd["bottom"])
                break
        else:
            blocks.append(
                {
                    "lines": [wd["text"]],
                    "x0": wd["x0"],
                    "x1": wd["x1"],
                    "top": wd["top"],
                    "bottom": wd["bottom"],
                    "size": size,
                }
            )

    return [
        TextItem(
            raw="\n".join(b["lines"]),
            center=flip((b["x0"] + b["x1"]) / 2, (b["top"] + b["bottom"]) / 2),
            height=b["size"],
            layer="",
        )
        for b in blocks
    ]
