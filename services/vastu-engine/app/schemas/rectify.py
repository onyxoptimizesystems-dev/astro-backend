from pydantic import Field, field_validator

from app.schemas.plan_model import CamelModel, Point


class RectifyRequest(CamelModel):
    """Straighten a phone photo of a plan so the user can trace over it."""

    file_key: str = Field(min_length=1, max_length=500)
    #: Where to store the corrected JPEG (chosen by the core API).
    output_key: str = Field(min_length=1, max_length=500)
    #: Size of the image the user tapped on (after EXIF rotation; may be downscaled).
    image_width: float = Field(gt=0, le=100_000)
    image_height: float = Field(gt=0, le=100_000)
    #: Plot corners in order: top-left, top-right, bottom-right, bottom-left.
    corners: list[Point] = Field(min_length=4, max_length=4)
    #: Real length of the top edge (TL→TR) and side edge (TL→BL), in the plan's unit.
    plot_width: float = Field(gt=0, le=100_000)
    plot_depth: float = Field(gt=0, le=100_000)

    @field_validator("output_key")
    @classmethod
    def _no_traversal(cls, v: str) -> str:
        if ".." in v or v.startswith("/"):
            raise ValueError("invalid output key")
        return v


class PixelRect(CamelModel):
    x: int
    y: int
    width: int
    height: int


class RectifyResult(CamelModel):
    output_key: str
    width: int
    height: int
    #: Where the plot sits in the corrected image (pixels, origin top-left, y down).
    plot_rect: PixelRect
    #: Real units per pixel of the corrected image.
    units_per_pixel: float
    source_width: int
    source_height: int
