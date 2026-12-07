"""DXF → PlanModel: read the file, resolve units, hand off to the shared plan builder."""

from pathlib import Path

from app.core.errors import ParseError
from app.parsers.common.plan_builder import build_plan
from app.parsers.common.units import resolve_dxf_units
from app.parsers.dxf.extract import extract_primitives, load_document
from app.schemas.parse import ParseResult


def parse_dxf(file_path: Path) -> ParseResult:
    doc = load_document(file_path)
    raw = extract_primitives(doc)
    if not raw.wall_segments and not raw.closed_shapes:
        raise ParseError("No linework found in model space — is the plan on a layout/paper space?")

    units = resolve_dxf_units(int(doc.header.get("$INSUNITS", 0)), raw.extent())
    warnings = []
    if units.guessed:
        warnings.append(
            f"Drawing has no units set; assumed {units.source_units}. Check the plot size."
        )
    return build_plan(raw.scaled(units.scale), units, warnings=warnings)
