from typing import Literal

from pydantic import Field

from app.schemas.plan_model import CamelModel, PlanModel

FileType = Literal["dxf", "dwg", "pdf", "image"]


class ParseRequest(CamelModel):
    """Parse a file the app already uploaded to S3."""

    file_key: str = Field(min_length=1, max_length=500)
    file_type: FileType
    #: PDF only: 1-based page to parse. Default: the page with the most linework.
    page: int | None = Field(default=None, ge=1, le=500)


class ParseReview(CamelModel):
    """What the correction screen should ask the user to check."""

    plot_source: Literal["plot_layer", "largest_closed_polyline", "wall_outline"]
    north_detected: bool
    entrance_detected: bool
    unlabeled_room_ids: list[str] = []
    #: header = DXF units; scale_text = "1:100" on the drawing; dimensions = from
    #: dimension labels on the plot edges; guessed = assumed, user must check sizes.
    unit_source: Literal["header", "scale_text", "dimensions", "guessed"]


class ParseStats(CamelModel):
    entities: int
    layers: list[str]
    texts: int
    candidate_polygons: int
    source_units: str
    scale_to_output: float
    #: PDF only: which page was parsed (1-based) and how many there are.
    page: int | None = None
    page_count: int | None = None


class ParseResult(CamelModel):
    model: PlanModel
    #: 0..1 — shown as the "plan accuracy" badge; low = user must review carefully.
    confidence: float
    warnings: list[str]
    review: ParseReview
    stats: ParseStats
