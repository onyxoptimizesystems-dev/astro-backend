import logging
import tempfile
from pathlib import Path

from app.core.config import Settings
from app.imaging.rectify import load_image, rectify
from app.schemas.rectify import PixelRect, RectifyRequest, RectifyResult
from app.services.storage import download_to, upload_bytes

log = logging.getLogger(__name__)


def rectify_from_storage(settings: Settings, req: RectifyRequest) -> RectifyResult:
    with tempfile.TemporaryDirectory(prefix="vastu-") as tmp:
        src = Path(tmp) / "photo"
        download_to(settings, req.file_key, src)
        rgb = load_image(src.read_bytes())

    out = rectify(
        rgb,
        [(c.x, c.y) for c in req.corners],
        (req.image_width, req.image_height),
        req.plot_width,
        req.plot_depth,
    )
    upload_bytes(settings, req.output_key, out.jpeg, "image/jpeg")
    log.info("rectified %s → %s (%dx%d)", req.file_key, req.output_key, out.width, out.height)

    return RectifyResult(
        output_key=req.output_key,
        width=out.width,
        height=out.height,
        plot_rect=PixelRect(
            x=out.plot_x, y=out.plot_y, width=out.plot_width, height=out.plot_height
        ),
        units_per_pixel=out.units_per_pixel,
        source_width=out.source_width,
        source_height=out.source_height,
    )
