from pathlib import Path

import pytest
from reportlab.pdfgen import canvas

from app.core.errors import ParseError
from app.parsers.pdf.parser import parse_pdf
from app.parsers.pdf.scale import parse_length
from app.schemas.plan_model import FixtureType, RoomType
from tests.pdf_factory import build_house_pdf


def _rooms(result):
    return {r.type: r for r in result.model.rooms}


def _centroid(room):
    xs = [p.x for p in room.polygon]
    ys = [p.y for p in room.polygon]
    return sum(xs) / len(xs), sum(ys) / len(ys)


def _plot_size(result):
    xs = [p.x for p in result.model.plot.boundary]
    ys = [p.y for p in result.model.plot.boundary]
    return max(xs) - min(xs), max(ys) - min(ys)


@pytest.fixture
def metric(tmp_path: Path):
    return parse_pdf(build_house_pdf(tmp_path / "plan.pdf"))


def test_scale_text_gives_real_metres(metric):
    assert metric.model.unit == "m"
    assert metric.review.unit_source == "scale_text"
    assert _plot_size(metric) == pytest.approx((12.0, 18.0), abs=0.05)


def test_frame_title_block_door_arcs_and_furniture_are_ignored(metric):
    # 6 grid rooms with the NE one split into toilet + pooja → 7, nothing from the
    # sheet frame, title block, door swing or the bed rectangle.
    assert len(metric.model.rooms) == 7
    assert metric.review.plot_source in ("largest_closed_polyline", "wall_outline")


def test_rooms_labels_and_positions(metric):
    rooms = _rooms(metric)
    assert _centroid(rooms[RoomType.KITCHEN]) == pytest.approx((9.0, 3.0), abs=0.1)
    assert _centroid(rooms[RoomType.MASTER_BEDROOM]) == pytest.approx((3.0, 3.0), abs=0.1)
    assert _centroid(rooms[RoomType.TOILET]) == pytest.approx((10.5, 16.5), abs=0.1)
    # Two text lines "LIVING /" + "DINING" are read as one label
    assert rooms[RoomType.LIVING_ROOM].label == "Living / Dining"
    assert RoomType.POOJA_ROOM in rooms and RoomType.BEDROOM in rooms


def test_fixtures_entrance_road_north(metric):
    m = metric.model
    assert {f.type for f in m.fixtures} == {FixtureType.BOREWELL, FixtureType.SEPTIC_TANK}
    assert m.entrance is not None
    assert m.plot_details.road_sides == ["N"]
    assert m.north_angle_deg == 0
    assert metric.review.north_detected
    assert metric.stats.page == 1 and metric.stats.page_count == 1


def test_feet_dimensions_without_scale_text(tmp_path):
    r = parse_pdf(build_house_pdf(tmp_path / "p.pdf", unit="ft", scale_text=None, dimensions=True))
    assert r.model.unit == "ft"
    assert r.review.unit_source == "dimensions"
    assert _plot_size(r) == pytest.approx((40, 60), abs=0.3)


def test_imperial_scale_text(tmp_path):
    r = parse_pdf(build_house_pdf(tmp_path / "p.pdf", unit="ft", scale_text='SCALE 1/8" = 1\'-0"'))
    assert r.model.unit == "ft" and r.review.unit_source == "scale_text"
    assert _plot_size(r) == pytest.approx((40, 60), abs=0.1)


def test_mm_dimensions(tmp_path):
    r = parse_pdf(build_house_pdf(tmp_path / "p.pdf", scale_text=None, dimensions=True))
    assert r.review.unit_source == "dimensions"
    assert _plot_size(r) == pytest.approx((12, 18), abs=0.1)


def test_no_scale_is_assumed_and_flagged(tmp_path):
    r = parse_pdf(build_house_pdf(tmp_path / "p.pdf", scale_text=None))
    assert r.review.unit_source == "guessed"
    assert any("assumed 1:100" in w for w in r.warnings)
    assert len(r.model.rooms) == 7  # geometry still works without the scale


def test_north_right_and_compass(tmp_path):
    right = parse_pdf(build_house_pdf(tmp_path / "a.pdf", north="right"))
    assert right.model.north_angle_deg == 90
    compass = parse_pdf(build_house_pdf(tmp_path / "b.pdf", north="compass"))
    assert compass.model.north_angle_deg == pytest.approx(0, abs=2)
    none = parse_pdf(build_house_pdf(tmp_path / "c.pdf", north="none"))
    assert not none.review.north_detected


def test_filled_poche_walls(tmp_path):
    r = parse_pdf(build_house_pdf(tmp_path / "p.pdf", poche_walls=True))
    rooms = _rooms(r)
    assert {RoomType.KITCHEN, RoomType.MASTER_BEDROOM, RoomType.TOILET} <= set(rooms)
    assert _centroid(rooms[RoomType.KITCHEN]) == pytest.approx((9.0, 3.0), abs=0.2)


def test_picks_the_plan_page_in_a_multi_page_pdf(tmp_path):
    r = parse_pdf(build_house_pdf(tmp_path / "p.pdf", cover_page=True))
    assert r.stats.page == 2 and r.stats.page_count == 2
    assert any("2 pages" in w for w in r.warnings)
    assert len(r.model.rooms) == 7


def test_explicit_page_out_of_range(tmp_path):
    with pytest.raises(ParseError, match="Page 5"):
        parse_pdf(build_house_pdf(tmp_path / "p.pdf"), page=5)


def test_text_only_pdf_is_rejected(tmp_path):
    path = tmp_path / "text.pdf"
    c = canvas.Canvas(str(path))
    c.drawString(100, 700, "Just a letter, no drawing")
    c.save()
    with pytest.raises(ParseError, match="No drawing linework"):
        parse_pdf(path)


def test_not_a_pdf(tmp_path):
    bad = tmp_path / "bad.pdf"
    bad.write_bytes(b"not a pdf")
    with pytest.raises(ParseError):
        parse_pdf(bad)


@pytest.mark.parametrize(
    ("text", "expected"),
    [
        ("40'-0\"", ("ft", 40.0)),
        ("12'6\"", ("ft", 12.5)),
        ("30'", ("ft", 30.0)),
        ("12.19 m", ("m", 12.19)),
        ("9000", ("m", 9.0)),
        ("9000 mm", ("m", 9.0)),
        ("12'0\" X 14'0\"", None),
        ("150", None),
    ],
)
def test_parse_length(text, expected):
    assert parse_length(text) == expected
