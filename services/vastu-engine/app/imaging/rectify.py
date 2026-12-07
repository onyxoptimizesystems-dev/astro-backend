"""
Perspective correction for "trace over photo".

The user taps the four plot corners on a phone photo of a printed plan and
says how big the plot is (e.g. 30 × 40 ft). We warp the photo so the plot
becomes an exact, top-down rectangle with the right proportions, plus a small
margin so roads/labels just outside the plot stay visible. The user then
traces rooms on this image; every pixel maps linearly to real units.
"""

import io
from dataclasses import dataclass

import cv2
import numpy as np
from PIL import Image, ImageOps, UnidentifiedImageError

from app.core.errors import ParseError

Image.MAX_IMAGE_PIXELS = 80_000_000  # refuse decompression bombs

MAX_OUTPUT_SIDE = 2400
MARGIN_RATIO = 0.06  # margin around the plot, relative to its longer side
MIN_QUAD_AREA_RATIO = 0.01  # plot must cover ≥ 1% of the photo


@dataclass(frozen=True)
class RectifyResult:
    jpeg: bytes
    width: int
    height: int
    #: Where the plot sits in the output image (pixels, y down).
    plot_x: int
    plot_y: int
    plot_width: int
    plot_height: int
    #: Real units (ft or m) per output pixel — same horizontally and vertically.
    units_per_pixel: float
    source_width: int
    source_height: int


def load_image(data: bytes) -> np.ndarray:
    """Decodes JPEG/PNG/WebP and applies EXIF rotation (phone photos), → RGB array."""
    try:
        img = Image.open(io.BytesIO(data))
        img = ImageOps.exif_transpose(img).convert("RGB")
    except (UnidentifiedImageError, OSError, Image.DecompressionBombError) as exc:
        raise ParseError(f"Not a readable image: {exc}") from exc
    return np.asarray(img)


def rectify(
    rgb: np.ndarray,
    corners: list[tuple[float, float]],
    client_size: tuple[float, float],
    plot_width: float,
    plot_depth: float,
) -> RectifyResult:
    """
    corners: plot corners in the order top-left, top-right, bottom-right,
             bottom-left (as the plan is meant to be read), in the coordinate
             space of `client_size` — the image size the app displayed
             (after EXIF rotation; it may be downscaled).
    plot_width: real length of the top edge (TL→TR); plot_depth: TL→BL.
    """
    src_h, src_w = rgb.shape[:2]
    cw, ch = client_size
    if cw <= 0 or ch <= 0:
        raise ParseError("imageWidth and imageHeight must be positive")
    if plot_width <= 0 or plot_depth <= 0:
        raise ParseError("Plot width and depth must be positive")

    # Map the app's coordinates onto the real pixel grid.
    if abs((cw / ch) - (src_w / src_h)) > 0.02:
        raise ParseError(
            f"The image the corners were tapped on ({cw:.0f}×{ch:.0f}) does not match the "
            f"uploaded photo's proportions ({src_w}×{src_h}). Was it rotated or cropped?"
        )
    sx, sy = src_w / cw, src_h / ch
    src = np.array([(x * sx, y * sy) for x, y in corners], dtype=np.float32)
    _validate_quad(src, src_w, src_h)

    # Output size: keep the plot's real proportions, long side ≤ MAX_OUTPUT_SIDE,
    # and do not invent much more resolution than the photo had.
    aspect = plot_width / plot_depth
    edge_px = max(
        np.linalg.norm(src[1] - src[0]),
        np.linalg.norm(src[2] - src[3]),
        np.linalg.norm(src[3] - src[0]),
        np.linalg.norm(src[2] - src[1]),
    )
    long_side = min(MAX_OUTPUT_SIDE / (1 + 2 * MARGIN_RATIO), edge_px * 1.5)
    long_side = max(long_side, 400)
    if aspect >= 1:
        inner_w, inner_h = long_side, long_side / aspect
    else:
        inner_w, inner_h = long_side * aspect, long_side
    margin = round(MARGIN_RATIO * max(inner_w, inner_h))
    inner_w, inner_h = round(inner_w), round(inner_h)
    out_w, out_h = inner_w + 2 * margin, inner_h + 2 * margin

    dst = np.array(
        [
            (margin, margin),
            (margin + inner_w, margin),
            (margin + inner_w, margin + inner_h),
            (margin, margin + inner_h),
        ],
        dtype=np.float32,
    )
    matrix = cv2.getPerspectiveTransform(src, dst)
    warped = cv2.warpPerspective(
        rgb,
        matrix,
        (out_w, out_h),
        flags=cv2.INTER_LINEAR,
        borderMode=cv2.BORDER_CONSTANT,
        borderValue=(255, 255, 255),
    )

    ok, buf = cv2.imencode(
        ".jpg", cv2.cvtColor(warped, cv2.COLOR_RGB2BGR), [cv2.IMWRITE_JPEG_QUALITY, 90]
    )
    if not ok:
        raise ParseError("Could not encode the corrected image")

    return RectifyResult(
        jpeg=buf.tobytes(),
        width=out_w,
        height=out_h,
        plot_x=margin,
        plot_y=margin,
        plot_width=inner_w,
        plot_height=inner_h,
        units_per_pixel=plot_width / inner_w,
        source_width=src_w,
        source_height=src_h,
    )


def _validate_quad(pts: np.ndarray, w: int, h: int) -> None:
    slack_x, slack_y = w * 0.05, h * 0.05
    if (
        np.any(pts[:, 0] < -slack_x)
        or np.any(pts[:, 0] > w + slack_x)
        or np.any(pts[:, 1] < -slack_y)
        or np.any(pts[:, 1] > h + slack_y)
    ):
        raise ParseError("Corners must lie on the photo")

    # Convex and consistently ordered (no crossed edges).
    crosses = []
    for i in range(4):
        a, b, c = pts[i], pts[(i + 1) % 4], pts[(i + 2) % 4]
        u, v = b - a, c - b
        crosses.append(float(u[0] * v[1] - u[1] * v[0]))  # 2D cross product
    if not (all(x > 0 for x in crosses) or all(x < 0 for x in crosses)):
        raise ParseError(
            "Corners must form a simple four-sided shape, tapped in order: "
            "top-left, top-right, bottom-right, bottom-left."
        )
    # Image coordinates have y down, so clockwise-on-screen gives positive crosses.
    if crosses[0] < 0:
        raise ParseError(
            "Corners are in the wrong order. Tap top-left, top-right, bottom-right, bottom-left."
        )
    area = 0.5 * abs(
        sum(pts[i][0] * pts[(i + 1) % 4][1] - pts[(i + 1) % 4][0] * pts[i][1] for i in range(4))
    )
    if area < MIN_QUAD_AREA_RATIO * w * h:
        raise ParseError("The plot outline is too small on the photo; tap the plot's corners.")
