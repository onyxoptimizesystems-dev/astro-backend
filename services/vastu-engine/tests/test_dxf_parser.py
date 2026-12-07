from pathlib import Path

import pytest

from app.core.errors import ParseError
from app.parsers.common.vocabulary import classify_fixture, classify_room, clean_text
from app.parsers.dxf.parser import parse_dxf
from app.schemas.plan_model import FixtureType, RoomType
from tests.dxf_factory import FT_TO_MM, build_house


def _rooms(result):
    return {r.type: r for r in result.model.rooms}


def _centroid(room):
    xs = [p.x for p in room.polygon]
    ys = [p.y for p in room.polygon]
    return sum(xs) / len(xs), sum(ys) / len(ys)


@pytest.fixture
def house(tmp_path: Path):
    return parse_dxf(build_house(tmp_path / "house.dxf"))


def test_plot_and_units(house):
    m = house.model
    assert m.unit == "ft"
    assert house.review.plot_source == "plot_layer"
    assert house.review.unit_source == "header"
    xs = [p.x for p in m.plot.boundary]
    ys = [p.y for p in m.plot.boundary]
    assert (min(xs), max(xs), min(ys), max(ys)) == (0, 40, 0, 60)


def test_rooms_are_labelled_and_placed(house):
    rooms = _rooms(house)
    assert _centroid(rooms[RoomType.KITCHEN]) == pytest.approx((30, 10), abs=0.05)
    assert _centroid(rooms[RoomType.MASTER_BEDROOM]) == pytest.approx((10, 10), abs=0.05)
    assert _centroid(rooms[RoomType.BEDROOM]) == pytest.approx((10, 50), abs=0.05)
    assert _centroid(rooms[RoomType.TOILET]) == pytest.approx((35, 55), abs=0.05)
    # "LIVING / DINING" (MTEXT) → one room, living first
    assert rooms[RoomType.LIVING_ROOM].label == "Living / Dining"
    # The L-shaped space around the toilet carries the POOJA label
    assert RoomType.POOJA_ROOM in rooms


def test_furniture_and_dimensions_ignored(house):
    # 6 grid rooms, with the NE one split into toilet + pooja → 7 rooms; no beds/rectangles.
    assert len(house.model.rooms) == 7
    assert all(r.label != "12'0\" X 14'0\"" for r in house.model.rooms)


def test_unlabelled_room_reported(house):
    assert len(house.review.unlabeled_room_ids) == 1
    other = next(r for r in house.model.rooms if r.type == RoomType.OTHER)
    assert _centroid(other) == pytest.approx((30, 30), abs=0.05)


def test_fixtures_entrance_road_north(house):
    m = house.model
    assert {f.type for f in m.fixtures} == {FixtureType.BOREWELL, FixtureType.SEPTIC_TANK}
    assert m.entrance is not None and m.entrance.point.y == pytest.approx(58.5, abs=0.5)
    assert m.plot_details.road_sides == ["N"]
    assert m.north_angle_deg == 0
    assert house.review.north_detected and house.review.entrance_detected
    assert house.confidence >= 0.9


def test_north_arrow_pointing_right(tmp_path):
    r = parse_dxf(build_house(tmp_path / "h.dxf", north="right"))
    assert r.model.north_angle_deg == 90
    # With north to the right, the road label (drawn above the plot) is on the west.
    assert r.model.plot_details.road_sides == ["W"]


def test_north_arrow_block_rotation(tmp_path):
    r = parse_dxf(build_house(tmp_path / "h.dxf", north="block30"))
    assert r.model.north_angle_deg == 330  # rotated 30° CCW = 330° clockwise


def test_missing_north_lowers_confidence(tmp_path):
    r = parse_dxf(build_house(tmp_path / "h.dxf", north="none"))
    assert r.model.north_angle_deg == 0
    assert not r.review.north_detected
    assert r.confidence <= 0.75
    assert any("north" in w.lower() for w in r.warnings)


def test_unitless_mm_drawing_is_converted_to_metres(tmp_path):
    r = parse_dxf(build_house(tmp_path / "h.dxf", insunits=0, scale=FT_TO_MM))
    assert r.model.unit == "m"
    assert r.review.unit_source == "guessed"
    xs = [p.x for p in r.model.plot.boundary]
    assert max(xs) == pytest.approx(40 * 0.3048, abs=0.01)
    assert len(r.model.rooms) == 7


def test_door_gap_merges_rooms_and_is_flagged(tmp_path):
    clean = parse_dxf(build_house(tmp_path / "a.dxf"))
    r = parse_dxf(build_house(tmp_path / "b.dxf", door_gap=True))
    # The opening joins bedroom + living into one outline: flagged, never silently accepted.
    assert any("Bed Room" in w and "share one outline" in w for w in r.warnings)
    assert r.confidence < clean.confidence


def test_not_a_dxf(tmp_path):
    bad = tmp_path / "bad.dxf"
    bad.write_text("hello")
    with pytest.raises(ParseError):
        parse_dxf(bad)


@pytest.mark.parametrize(
    ("text", "expected"),
    [
        ("M. BED ROOM", RoomType.MASTER_BEDROOM),
        ("BED ROOM 2", RoomType.BEDROOM),
        ("KITCHEN\\P10'0\" X 12'0\"", RoomType.KITCHEN),
        ("LIVING / DINING", RoomType.LIVING_ROOM),
        ("DINING / LIVING", RoomType.DINING),
        ("W.C.", RoomType.TOILET),
        ("पूजा", RoomType.POOJA_ROOM),
        ("12'0\" X 10'0\"", None),
    ],
)
def test_room_vocabulary(text, expected):
    assert classify_room(clean_text(text)) == expected


def test_fixture_vocabulary():
    assert classify_fixture("u.g. tank") == FixtureType.UNDERGROUND_WATER_TANK
    assert classify_fixture("oht") == FixtureType.OVERHEAD_WATER_TANK
    assert classify_fixture("bedroom") is None
