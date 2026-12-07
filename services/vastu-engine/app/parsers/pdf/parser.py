"""Vector PDF → PlanModel: pick a page, extract, find the scale, hand off to the plan builder."""

from pathlib import Path

from app.parsers.common.plan_builder import build_plan, find_plot
from app.parsers.common.units import relative_thresholds
from app.parsers.pdf.extract import choose_page, extract_page, open_pdf
from app.parsers.pdf.scale import detect_scale
from app.schemas.parse import ParseResult


def parse_pdf(file_path: Path, page: int | None = None) -> ParseResult:
    with open_pdf(file_path) as pdf:
        index = choose_page(pdf, page)
        page_count = len(pdf.pages)
        raw = extract_page(pdf.pages[index])

    # Find the plot in paper units first, so dimension labels can be matched to its edges.
    plot_on_paper, _ = find_plot(raw, relative_thresholds(raw.extent()))
    units, warnings = detect_scale(raw, plot_on_paper)

    if page_count > 1 and page is None:
        warnings.insert(
            0,
            f"The PDF has {page_count} pages; parsed page {index + 1} (most linework). "
            "Choose another page if this is not the floor plan.",
        )
    return build_plan(
        raw.scaled(units.scale),
        units,
        warnings=warnings,
        page=index + 1,
        page_count=page_count,
    )
