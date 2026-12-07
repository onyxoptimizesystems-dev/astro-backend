"""
Synthetic "phone photos" of a printed plan: a clean plan image (40 × 60 ft,
20 px/ft) with a red marker, warped by a known perspective onto a larger,
grey "table" background — like a photo taken at an angle.
"""

import io

import cv2
import numpy as np
from PIL import Image

PX_PER_FT = 20
PLOT_W_FT, PLOT_D_FT = 40, 60
MARKER_FT = (30, 50)  # from the plot's top-left corner: 30 ft right, 50 ft down

#: Where the plot's corners land in the photo (TL, TR, BR, BL) — a skewed quad.
PHOTO_SIZE = (1600, 1800)  # width, height
PHOTO_CORNERS = [(420, 260), (1230, 330), (1330, 1580), (300, 1490)]


def clean_plan() -> np.ndarray:
    w, h = PLOT_W_FT * PX_PER_FT, PLOT_D_FT * PX_PER_FT
    img = np.full((h, w, 3), 255, np.uint8)
    cv2.rectangle(img, (0, 0), (w - 1, h - 1), (0, 0, 0), 6)
    cv2.line(img, (w // 2, 0), (w // 2, h), (0, 0, 0), 4)
    cv2.line(img, (0, h // 3), (w, h // 3), (0, 0, 0), 4)
    mx, my = MARKER_FT[0] * PX_PER_FT, MARKER_FT[1] * PX_PER_FT
    cv2.circle(img, (mx, my), 14, (255, 0, 0), -1)  # RGB red
    return img


def skewed_photo() -> np.ndarray:
    plan = clean_plan()
    h, w = plan.shape[:2]
    src = np.array([(0, 0), (w, 0), (w, h), (0, h)], np.float32)
    dst = np.array(PHOTO_CORNERS, np.float32)
    m = cv2.getPerspectiveTransform(src, dst)
    return cv2.warpPerspective(
        plan, m, PHOTO_SIZE, borderMode=cv2.BORDER_CONSTANT, borderValue=(150, 150, 150)
    )


def to_jpeg(rgb: np.ndarray, exif_orientation: int | None = None) -> bytes:
    img = Image.fromarray(rgb)
    buf = io.BytesIO()
    if exif_orientation:
        exif = img.getexif()
        exif[0x0112] = exif_orientation
        img.save(buf, "JPEG", quality=95, exif=exif)
    else:
        img.save(buf, "JPEG", quality=95)
    return buf.getvalue()


def find_red(rgb: np.ndarray) -> tuple[float, float]:
    mask = (rgb[:, :, 0] > 180) & (rgb[:, :, 1] < 90) & (rgb[:, :, 2] < 90)
    ys, xs = np.nonzero(mask)
    return float(xs.mean()), float(ys.mean())
