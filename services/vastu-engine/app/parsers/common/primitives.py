"""
Format-independent drawing primitives. Every parser (DXF, PDF, later images)
converts its file into these; the plan builder only ever reads Primitives.
Coordinates are Cartesian with y pointing up.
"""

from dataclasses import dataclass, field

Pt = tuple[float, float]


@dataclass
class TextItem:
    raw: str
    center: Pt
    height: float
    layer: str


@dataclass
class ClosedShape:
    points: list[Pt]
    layer: str


@dataclass
class BlockRef:
    name: str
    point: Pt
    rotation: float  # degrees, counter-clockwise (DXF convention)
    layer: str


@dataclass
class Circle:
    center: Pt
    radius: float


@dataclass
class Primitives:
    layers: list[str]
    entity_count: int = 0
    #: Wall/room linework (furniture, annotation and symbol layers excluded where known).
    wall_segments: list[tuple[Pt, Pt]] = field(default_factory=list)
    #: Closed outlines that may be the plot or rooms.
    closed_shapes: list[ClosedShape] = field(default_factory=list)
    #: Every segment, including inside blocks — used to find north arrows.
    all_segments: list[tuple[Pt, Pt]] = field(default_factory=list)
    texts: list[TextItem] = field(default_factory=list)
    circles: list[Circle] = field(default_factory=list)
    blocks: list[BlockRef] = field(default_factory=list)

    def extent(self) -> float:
        xs = [p[0] for seg in self.wall_segments for p in seg]
        ys = [p[1] for seg in self.wall_segments for p in seg]
        for shape in self.closed_shapes:
            xs.extend(p[0] for p in shape.points)
            ys.extend(p[1] for p in shape.points)
        if not xs:
            return 0.0
        return max(max(xs) - min(xs), max(ys) - min(ys))

    def scaled(self, k: float) -> "Primitives":
        """Copy with every coordinate multiplied by k (drawing units → output units)."""

        def sp(p: Pt) -> Pt:
            return (p[0] * k, p[1] * k)

        return Primitives(
            layers=self.layers,
            entity_count=self.entity_count,
            wall_segments=[(sp(a), sp(b)) for a, b in self.wall_segments],
            closed_shapes=[
                ClosedShape([sp(p) for p in s.points], s.layer) for s in self.closed_shapes
            ],
            all_segments=[(sp(a), sp(b)) for a, b in self.all_segments],
            texts=[TextItem(t.raw, sp(t.center), t.height * k, t.layer) for t in self.texts],
            circles=[Circle(sp(c.center), c.radius * k) for c in self.circles],
            blocks=[BlockRef(b.name, sp(b.point), b.rotation, b.layer) for b in self.blocks],
        )
