from typing import Literal

from pydantic import Field

from app.schemas.plan_model import CamelModel, FixtureType, Point, RoomType
from app.schemas.rectify import PixelRect

Confidence = Literal["high", "medium", "low"]


class SuggestRequest(CamelModel):
    """Ask the vision model to propose rooms on a straightened plan photo."""

    #: The corrected image produced by /v1/rectify.
    image_key: str = Field(min_length=1, max_length=500)
    image_width: int = Field(gt=0, le=20_000)
    image_height: int = Field(gt=0, le=20_000)
    plot_rect: PixelRect
    unit: Literal["ft", "m"]
    plot_width: float = Field(gt=0)
    plot_depth: float = Field(gt=0)


class SuggestedRoom(CamelModel):
    id: str
    type: RoomType
    #: Text as written on the plan (e.g. "M. BED", "रसोई"), or null if inferred from symbols.
    label: str | None
    #: Pixels of the corrected image (origin top-left, y down).
    polygon: list[Point]
    confidence: Confidence


class SuggestedFixture(CamelModel):
    id: str
    type: FixtureType
    point: Point
    confidence: Confidence


class SuggestedEntrance(CamelModel):
    point: Point
    confidence: Confidence


class SuggestUsage(CamelModel):
    model: str
    input_tokens: int
    output_tokens: int


class SuggestResult(CamelModel):
    rooms: list[SuggestedRoom]
    fixtures: list[SuggestedFixture]
    entrance: SuggestedEntrance | None
    #: From a north arrow drawn on the plan, degrees clockwise from image "up"; null if none.
    north_angle_deg: float | None
    #: Short notes for the user (e.g. "label 'Store' unclear").
    notes: list[str]
    #: Things the server dropped (invalid shapes, outside the plot...).
    warnings: list[str]
    usage: SuggestUsage
