"""
Reads a DXF and flattens model space into simple primitives:
segments, closed polylines, texts, circles and block inserts.
"""

import math
from collections.abc import Iterable, Iterator
from pathlib import Path

import ezdxf
from ezdxf import path as ezpath
from ezdxf import recover
from ezdxf.entities import DXFGraphic, Insert

from app.core.errors import ParseError
from app.parsers.common.primitives import (
    BlockRef,
    Circle,
    ClosedShape,
    Primitives,
    Pt,
    TextItem,
)
from app.parsers.common.vocabulary import IGNORED_LAYER_PATTERN

MAX_BLOCK_DEPTH = 4
ARC_FLATTEN_DISTANCE = 0.01  # in drawing units — fine enough for walls


def load_document(file_path: Path) -> ezdxf.document.Drawing:
    """Opens a DXF in recovery mode so slightly broken exports still load."""
    try:
        doc, auditor = recover.readfile(str(file_path))
    except (OSError, ezdxf.DXFStructureError) as exc:
        raise ParseError(f"Not a readable DXF file: {exc}") from exc
    if auditor.has_errors:
        # Recover already fixed what it could; unrecoverable errors are rare.
        pass
    return doc


def extract_primitives(doc: ezdxf.document.Drawing) -> Primitives:
    msp = doc.modelspace()
    prims = Primitives(layers=sorted(layer.dxf.name for layer in doc.layers))
    for entity, depth, layer in _walk(msp, depth=0, parent_layer=None):
        prims.entity_count += 1
        _collect(entity, depth, layer, prims)
    return prims


def _walk(
    entities: Iterable[DXFGraphic], depth: int, parent_layer: str | None
) -> Iterator[tuple[DXFGraphic, int, str]]:
    for e in entities:
        layer = e.dxf.get("layer", "0")
        # Entities on layer 0 inside a block take the INSERT's layer.
        if parent_layer and layer == "0":
            layer = parent_layer
        yield e, depth, layer
        if isinstance(e, Insert) and depth < MAX_BLOCK_DEPTH:
            try:
                yield from _walk(e.virtual_entities(), depth + 1, layer)
            except Exception:  # noqa: BLE001 — one bad block must not fail the plan
                continue


def _collect(e: DXFGraphic, depth: int, layer: str, prims: Primitives) -> None:
    kind = e.dxftype()
    top_level = depth == 0
    wall_layer = top_level and not IGNORED_LAYER_PATTERN.search(layer)

    if kind == "LINE":
        seg = ((e.dxf.start.x, e.dxf.start.y), (e.dxf.end.x, e.dxf.end.y))
        prims.all_segments.append(seg)
        if wall_layer:
            prims.wall_segments.append(seg)

    elif kind in ("LWPOLYLINE", "POLYLINE"):
        if kind == "POLYLINE" and not (e.is_2d_polyline or e.is_3d_polyline):
            return  # meshes / polyface
        pts = _flatten(e)
        if len(pts) < 2:
            return
        closed = bool(getattr(e, "closed", False) or e.is_closed) or _same(pts[0], pts[-1])
        segs = list(zip(pts, pts[1:], strict=False))
        if closed and not _same(pts[0], pts[-1]):
            segs.append((pts[-1], pts[0]))
        prims.all_segments.extend(segs)
        if wall_layer:
            prims.wall_segments.extend(segs)
            if closed and len(pts) >= 3:
                ring = pts[:-1] if _same(pts[0], pts[-1]) else pts
                prims.closed_shapes.append(ClosedShape(ring, layer))

    elif kind == "TEXT" and top_level:
        text = e.dxf.text or ""
        h = float(e.dxf.get("height", 1.0))
        prims.texts.append(TextItem(text, _text_center(e, text, h), h, layer))

    elif kind == "MTEXT" and top_level:
        text = e.plain_text()
        h = float(e.dxf.get("char_height", 1.0))
        prims.texts.append(TextItem(text, _mtext_center(e, text, h), h, layer))

    elif kind == "CIRCLE":
        prims.circles.append(Circle((e.dxf.center.x, e.dxf.center.y), float(e.dxf.radius)))

    elif kind == "INSERT":
        prims.blocks.append(
            BlockRef(
                e.dxf.name,
                (e.dxf.insert.x, e.dxf.insert.y),
                float(e.dxf.get("rotation", 0.0)),
                layer,
            )
        )


def _flatten(e: DXFGraphic) -> list[Pt]:
    """Polyline vertices with bulges (arcs) flattened into short segments."""
    try:
        p = ezpath.make_path(e)
        return [(v.x, v.y) for v in p.flattening(ARC_FLATTEN_DISTANCE)]
    except Exception:  # noqa: BLE001
        return []


def _same(a: Pt, b: Pt, tol: float = 1e-6) -> bool:
    return math.isclose(a[0], b[0], abs_tol=tol) and math.isclose(a[1], b[1], abs_tol=tol)


def _text_center(e: DXFGraphic, text: str, h: float) -> Pt:
    halign = int(e.dxf.get("halign", 0))
    valign = int(e.dxf.get("valign", 0))
    if (halign or valign) and e.dxf.hasattr("align_point"):
        ap = e.dxf.align_point
        return (ap.x, ap.y)
    # Left-aligned baseline: shift to the approximate middle of the string.
    ins = e.dxf.insert
    rot = math.radians(float(e.dxf.get("rotation", 0.0)))
    w = len(text.strip()) * h * 0.6
    dx, dy = w / 2, h / 2
    return (
        ins.x + dx * math.cos(rot) - dy * math.sin(rot),
        ins.y + dx * math.sin(rot) + dy * math.cos(rot),
    )


def _mtext_center(e: DXFGraphic, text: str, h: float) -> Pt:
    ins = e.dxf.insert
    lines = [ln for ln in text.splitlines() if ln.strip()] or [""]
    w = max(len(ln) for ln in lines) * h * 0.6
    total_h = len(lines) * h * 1.4
    # attachment_point: 1-3 top, 4-6 middle, 7-9 bottom; 1/4/7 left, 2/5/8 centre, 3/6/9 right
    ap = int(e.dxf.get("attachment_point", 1))
    col, row = (ap - 1) % 3, (ap - 1) // 3
    dx = {0: w / 2, 1: 0.0, 2: -w / 2}[col]
    dy = {0: -total_h / 2, 1: 0.0, 2: total_h / 2}[row]
    return (ins.x + dx, ins.y + dy)
