"""Writes sample DXF plans to tests/fixtures/ for manual testing.

uv run python -m scripts.make_sample_dxf
"""

from pathlib import Path

from tests.dxf_factory import FT_TO_MM, build_house

OUT = Path(__file__).resolve().parent.parent / "tests" / "fixtures"


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    samples = {
        "house_ft_north_up.dxf": {},
        "house_ft_north_right.dxf": {"north": "right"},
        "house_mm_unitless.dxf": {"insunits": 0, "scale": FT_TO_MM},
        "house_door_gap.dxf": {"door_gap": True},
    }
    for name, opts in samples.items():
        build_house(OUT / name, **opts)
        print(f"wrote {OUT / name}")


if __name__ == "__main__":
    main()
