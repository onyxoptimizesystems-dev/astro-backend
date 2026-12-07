"""
PlanModel — must stay identical to the TypeScript contract in
astro-backend/src/modules/vastu/interfaces/plan-model.interface.ts.

Coordinates: Cartesian, drawing frame (x → right, y → up), in `unit`.
northAngleDeg: angle of true north, degrees clockwise from the drawing's +Y axis.
"""

from enum import StrEnum
from typing import Literal

from pydantic import BaseModel, ConfigDict
from pydantic.alias_generators import to_camel


class CamelModel(BaseModel):
    model_config = ConfigDict(alias_generator=to_camel, populate_by_name=True)


class RoomType(StrEnum):
    LIVING_ROOM = "living_room"
    MASTER_BEDROOM = "master_bedroom"
    BEDROOM = "bedroom"
    CHILDREN_BEDROOM = "children_bedroom"
    GUEST_ROOM = "guest_room"
    KITCHEN = "kitchen"
    DINING = "dining"
    POOJA_ROOM = "pooja_room"
    TOILET = "toilet"
    BATHROOM = "bathroom"
    STUDY = "study"
    STORE_ROOM = "store_room"
    STAIRCASE = "staircase"
    BALCONY = "balcony"
    GARAGE = "garage"
    UTILITY = "utility"
    OPEN_AREA = "open_area"
    OWNER_CABIN = "owner_cabin"
    CASH_ROOM = "cash_room"
    RECEPTION = "reception"
    PANTRY = "pantry"
    SERVER_ROOM = "server_room"
    MACHINERY = "machinery"
    BOILER = "boiler"
    RAW_MATERIAL = "raw_material"
    FINISHED_GOODS = "finished_goods"
    LABOUR_QUARTERS = "labour_quarters"
    LOADING = "loading"
    ETP = "etp"
    OTHER = "other"


class FixtureType(StrEnum):
    OVERHEAD_WATER_TANK = "overhead_water_tank"
    UNDERGROUND_WATER_TANK = "underground_water_tank"
    BOREWELL = "borewell"
    SEPTIC_TANK = "septic_tank"
    GENERATOR = "generator"
    ELECTRICAL_METER = "electrical_meter"


Direction8 = Literal["N", "NE", "E", "SE", "S", "SW", "W", "NW"]


class Point(CamelModel):
    x: float
    y: float


class PlanRoom(CamelModel):
    id: str
    type: RoomType
    label: str | None = None
    polygon: list[Point]


class PlanFixture(CamelModel):
    id: str
    type: FixtureType
    point: Point


class PlanEntrance(CamelModel):
    point: Point
    label: str | None = None


class PlotBoundary(CamelModel):
    boundary: list[Point]


class PlotDetails(CamelModel):
    road_sides: list[Direction8] = []
    slope_towards: Direction8 | None = None
    declared_shape: str | None = None


class PlanModel(CamelModel):
    unit: Literal["ft", "m"]
    north_angle_deg: float
    plot: PlotBoundary
    rooms: list[PlanRoom]
    fixtures: list[PlanFixture] = []
    entrance: PlanEntrance | None = None
    plot_details: PlotDetails = PlotDetails()
