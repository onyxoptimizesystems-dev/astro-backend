import os

import cv2
import numpy as np
import pytest

os.environ.setdefault("INTERNAL_API_KEY", "test-key-" + "x" * 32)

from fastapi.testclient import TestClient  # noqa: E402

from app.core.errors import ParseError  # noqa: E402
from app.imaging.rectify import load_image, rectify  # noqa: E402
from app.main import app  # noqa: E402
from tests.photo_factory import (  # noqa: E402
    MARKER_FT,
    PHOTO_CORNERS,
    PHOTO_SIZE,
    PLOT_D_FT,
    PLOT_W_FT,
    find_red,
    skewed_photo,
    to_jpeg,
)


def _expected_marker(r):
    return (
        r.plot_x + MARKER_FT[0] / r.units_per_pixel,
        r.plot_y + MARKER_FT[1] / r.units_per_pixel,
    )


def _decode(jpeg: bytes) -> np.ndarray:
    return cv2.cvtColor(
        cv2.imdecode(np.frombuffer(jpeg, np.uint8), cv2.IMREAD_COLOR), cv2.COLOR_BGR2RGB
    )


def test_skewed_photo_becomes_true_top_down_plan():
    photo = load_image(to_jpeg(skewed_photo()))
    r = rectify(photo, PHOTO_CORNERS, PHOTO_SIZE, PLOT_W_FT, PLOT_D_FT)

    # Plot keeps the real 40:60 proportions, with a margin around it.
    assert r.plot_width / r.plot_height == pytest.approx(PLOT_W_FT / PLOT_D_FT, rel=0.01)
    assert r.plot_x > 0 and r.plot_y > 0
    assert r.units_per_pixel == pytest.approx(PLOT_W_FT / r.plot_width)

    # The red marker (30 ft right, 50 ft down) lands where the scale says it should.
    mx, my = find_red(_decode(r.jpeg))
    ex, ey = _expected_marker(r)
    tol = 0.01 * max(r.width, r.height)
    assert abs(mx - ex) < tol and abs(my - ey) < tol


def test_downscaled_client_coordinates_are_mapped_to_full_resolution():
    photo = load_image(to_jpeg(skewed_photo()))
    half = [(x / 2, y / 2) for x, y in PHOTO_CORNERS]
    r = rectify(photo, half, (PHOTO_SIZE[0] / 2, PHOTO_SIZE[1] / 2), PLOT_W_FT, PLOT_D_FT)
    mx, my = find_red(_decode(r.jpeg))
    ex, ey = _expected_marker(r)
    assert abs(mx - ex) < 0.01 * r.width and abs(my - ey) < 0.01 * r.height


def test_exif_rotated_phone_photo_is_handled():
    upright = skewed_photo()
    # Camera stored the pixels sideways (rotated 90° counter-clockwise) and set
    # EXIF orientation 6 = "rotate 90° clockwise to display".
    stored = np.ascontiguousarray(np.rot90(upright, k=1))
    photo = load_image(to_jpeg(stored, exif_orientation=6))
    assert photo.shape[:2] == upright.shape[:2]
    r = rectify(photo, PHOTO_CORNERS, PHOTO_SIZE, PLOT_W_FT, PLOT_D_FT)
    mx, my = find_red(_decode(r.jpeg))
    ex, ey = _expected_marker(r)
    assert abs(mx - ex) < 0.01 * r.width and abs(my - ey) < 0.01 * r.height


@pytest.mark.parametrize(
    ("corners", "match"),
    [
        ([PHOTO_CORNERS[0], PHOTO_CORNERS[2], PHOTO_CORNERS[1], PHOTO_CORNERS[3]], "simple"),
        (list(reversed(PHOTO_CORNERS)), "wrong order"),
        ([(10, 10), (40, 10), (40, 40), (10, 40)], "too small"),
        ([(-500, 0), (1200, 0), (1200, 1500), (0, 1500)], "on the photo"),
    ],
)
def test_bad_corners_are_rejected(corners, match):
    photo = load_image(to_jpeg(skewed_photo()))
    with pytest.raises(ParseError, match=match):
        rectify(photo, corners, PHOTO_SIZE, PLOT_W_FT, PLOT_D_FT)


def test_client_size_with_wrong_proportions_is_rejected():
    photo = load_image(to_jpeg(skewed_photo()))
    with pytest.raises(ParseError, match="proportions"):
        rectify(photo, PHOTO_CORNERS, (PHOTO_SIZE[1], PHOTO_SIZE[0]), PLOT_W_FT, PLOT_D_FT)


def test_not_an_image():
    with pytest.raises(ParseError):
        load_image(b"definitely not a jpeg")


def test_rectify_endpoint(monkeypatch):
    import app.services.rectify_service as svc

    uploaded = {}
    monkeypatch.setattr(
        svc, "download_to", lambda s, k, dest: dest.write_bytes(to_jpeg(skewed_photo()))
    )
    monkeypatch.setattr(
        svc, "upload_bytes", lambda s, k, d, ct: uploaded.update(key=k, size=len(d), ct=ct)
    )

    client = TestClient(app)
    body = {
        "fileKey": "vastu/u/p/plan/photo.jpg",
        "outputKey": "vastu/u/p/plan/rectified.jpg",
        "imageWidth": PHOTO_SIZE[0],
        "imageHeight": PHOTO_SIZE[1],
        "corners": [{"x": x, "y": y} for x, y in PHOTO_CORNERS],
        "plotWidth": PLOT_W_FT,
        "plotDepth": PLOT_D_FT,
    }
    headers = {"X-Internal-Api-Key": os.environ["INTERNAL_API_KEY"]}
    r = client.post("/v1/rectify", json=body, headers=headers)
    assert r.status_code == 200, r.text
    data = r.json()
    assert set(data) >= {"outputKey", "width", "height", "plotRect", "unitsPerPixel"}
    assert uploaded["key"] == body["outputKey"] and uploaded["ct"] == "image/jpeg"

    bad = client.post("/v1/rectify", json={**body, "corners": body["corners"][:3]}, headers=headers)
    assert bad.status_code == 422
    traversal = client.post("/v1/rectify", json={**body, "outputKey": "../x.jpg"}, headers=headers)
    assert traversal.status_code == 422
