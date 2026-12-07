"""
AI room suggestions for "trace over photo".

Claude (vision) looks at the straightened plan image and proposes rooms,
fixtures, the main entrance and the north arrow, as structured JSON. The
result only pre-fills the trace editor: the user reviews and corrects it,
and the deterministic Vastu engine still does all the analysis.
"""

import base64
import io
import json
import logging
import math
from functools import lru_cache
from typing import Literal

import anthropic
from PIL import Image
from pydantic import BaseModel, ValidationError
from shapely import Polygon

from app.core.config import Settings
from app.core.errors import AIResultError, AIUnavailableError
from app.schemas.plan_model import FixtureType, Point, RoomType
from app.schemas.suggest import (
    SuggestedEntrance,
    SuggestedFixture,
    SuggestedRoom,
    SuggestRequest,
    SuggestResult,
    SuggestUsage,
)

log = logging.getLogger(__name__)

FALLBACK_BETA = "server-side-fallback-2026-07-01"
MAX_TOKENS = 16000
#: Points may sit a little outside the plot (walls drawn on the boundary).
EDGE_TOLERANCE = 0.03
MIN_ROOM_AREA_RATIO = 0.002  # of the plot area
OVERLAP_DROP_RATIO = 0.5

SYSTEM_PROMPT = """\
You read architectural floor plans for a Vastu Shastra app used by Indian homeowners.

You are given one floor plan image that has already been straightened to a top-down view. \
Your job is to locate what is drawn on it so the homeowner does not have to trace it by hand. \
They will review and correct everything you return, so precise, honest output matters more \
than completeness.

Coordinates: pixels of the image exactly as given, origin at the top-left corner, \
x to the right, y downwards.

Rooms:
- Return every room or space drawn inside the plot: its outline as the corners of its inner \
walls, in clockwise order. Most rooms are rectangles (4 corners); use more corners only for \
L-shaped or irregular rooms.
- Neighbouring rooms share walls, so their outlines touch but should not overlap.
- Choose `type` from the allowed list. Use the written label when there is one (labels may be \
English, abbreviations such as "M.BED", "W.C.", "KIT", or Hindi such as रसोई, पूजा, शौचालय). \
Without a label, infer from drawn symbols (WC pan, wash basin, stove/counter, stair treads, \
bed) and lower the confidence. Use "other" when you cannot tell.
- `label`: the text as written on the plan, or null when there is none.
- Do not invent rooms in empty areas and do not split one room into several.

Fixtures: only if labelled or clearly drawn: borewell, underground water tank or sump, overhead \
tank, septic tank, generator, electric meter. Return the point at its centre.

Main entrance: the point on the wall where the main door of the house is (the main gate for an \
open plot). null if you cannot tell which door is the main one.

North: if a north arrow is drawn, the direction it points as degrees clockwise from the image's \
up direction (0 = up, 90 = right). null if there is no arrow. Never guess north from text \
orientation or room names.

Confidence: "high" when the outline and type are clear, "medium" when one of them is uncertain, \
"low" when both are.

Notes: at most 5 short notes for the homeowner about anything unclear (for example an \
unreadable label or a room partly hidden by a fold). Empty list if nothing is unclear.\
"""


def _output_schema() -> dict:
    point = {
        "type": "object",
        "properties": {"x": {"type": "number"}, "y": {"type": "number"}},
        "required": ["x", "y"],
        "additionalProperties": False,
    }
    confidence = {"type": "string", "enum": ["high", "medium", "low"]}
    return {
        "type": "object",
        "properties": {
            "rooms": {
                "type": "array",
                "items": {
                    "type": "object",
                    "properties": {
                        "type": {"type": "string", "enum": [t.value for t in RoomType]},
                        "label": {"anyOf": [{"type": "string"}, {"type": "null"}]},
                        "polygon": {"type": "array", "items": point},
                        "confidence": confidence,
                    },
                    "required": ["type", "label", "polygon", "confidence"],
                    "additionalProperties": False,
                },
            },
            "fixtures": {
                "type": "array",
                "items": {
                    "type": "object",
                    "properties": {
                        "type": {"type": "string", "enum": [t.value for t in FixtureType]},
                        "point": point,
                        "confidence": confidence,
                    },
                    "required": ["type", "point", "confidence"],
                    "additionalProperties": False,
                },
            },
            "entrance": {
                "anyOf": [
                    {
                        "type": "object",
                        "properties": {"point": point, "confidence": confidence},
                        "required": ["point", "confidence"],
                        "additionalProperties": False,
                    },
                    {"type": "null"},
                ]
            },
            "north_angle_deg": {"anyOf": [{"type": "number"}, {"type": "null"}]},
            "notes": {"type": "array", "items": {"type": "string"}},
        },
        "required": ["rooms", "fixtures", "entrance", "north_angle_deg", "notes"],
        "additionalProperties": False,
    }


OUTPUT_SCHEMA = _output_schema()


# Mirror of OUTPUT_SCHEMA, used to validate the model's JSON.
class _Pt(BaseModel):
    x: float
    y: float


Conf = Literal["high", "medium", "low"]


class _Room(BaseModel):
    type: RoomType
    label: str | None
    polygon: list[_Pt]
    confidence: Conf


class _Fixture(BaseModel):
    type: FixtureType
    point: _Pt
    confidence: Conf


class _Entrance(BaseModel):
    point: _Pt
    confidence: Conf


class _Raw(BaseModel):
    rooms: list[_Room]
    fixtures: list[_Fixture]
    entrance: _Entrance | None
    north_angle_deg: float | None
    notes: list[str]


@lru_cache
def get_ai_client(
    api_key: str | None, timeout: float
) -> anthropic.Anthropic:  # pragma: no cover - trivial
    kwargs: dict = {"timeout": timeout, "max_retries": 2}
    if api_key:
        kwargs["api_key"] = api_key
    return anthropic.Anthropic(**kwargs)


def client_for(settings: Settings) -> anthropic.Anthropic:
    key = settings.anthropic_api_key.get_secret_value() if settings.anthropic_api_key else None
    try:
        return get_ai_client(key, settings.ai_timeout_seconds)
    except anthropic.AnthropicError as exc:
        raise AIUnavailableError(f"AI suggestions are not configured: {exc}") from exc


def prepare_image(jpeg: bytes, max_side: int) -> tuple[bytes, float, int, int]:
    """Downscale (never upscale) so the model sees exactly the pixels we describe.

    Returns (jpeg, scale, width, height) where scale = sent pixels / original pixels.
    """
    img = Image.open(io.BytesIO(jpeg)).convert("RGB")
    w, h = img.size
    scale = min(1.0, max_side / max(w, h))
    if scale < 1.0:
        img = img.resize((round(w * scale), round(h * scale)), Image.Resampling.LANCZOS)
    buf = io.BytesIO()
    img.save(buf, "JPEG", quality=90)
    return buf.getvalue(), scale, img.size[0], img.size[1]


def suggest_rooms(
    client: anthropic.Anthropic, settings: Settings, jpeg: bytes, req: SuggestRequest
) -> SuggestResult:
    sent, scale, sw, sh = prepare_image(jpeg, settings.ai_image_max_side)
    pr = req.plot_rect
    x0, y0 = round(pr.x * scale), round(pr.y * scale)
    x1, y1 = round((pr.x + pr.width) * scale), round((pr.y + pr.height) * scale)

    instructions = (
        f"The image is {sw}×{sh} pixels. The plot boundary is the rectangle from "
        f"({x0}, {y0}) to ({x1}, {y1}); everything outside it is margin or background. "
        f"The plot is {req.plot_width:g} × {req.plot_depth:g} {req.unit} "
        f"(width × depth), so one pixel is about "
        f"{req.plot_width / max(x1 - x0, 1):.3f} {req.unit}. "
        "Locate the rooms, fixtures, main entrance and north arrow."
    )

    try:
        response = client.beta.messages.create(
            model=settings.ai_model,
            max_tokens=MAX_TOKENS,
            # On a safety decline, the API retries on a suitable fallback model.
            betas=[FALLBACK_BETA],
            fallbacks="default",
            output_config={
                "effort": settings.ai_effort,
                "format": {"type": "json_schema", "schema": OUTPUT_SCHEMA},
            },
            system=SYSTEM_PROMPT,
            messages=[
                {
                    "role": "user",
                    "content": [
                        {
                            "type": "image",
                            "source": {
                                "type": "base64",
                                "media_type": "image/jpeg",
                                "data": base64.standard_b64encode(sent).decode("ascii"),
                            },
                        },
                        {"type": "text", "text": instructions},
                    ],
                }
            ],
        )
    except anthropic.AuthenticationError as exc:
        raise AIUnavailableError(
            "AI suggestions are not configured (authentication failed)"
        ) from exc
    except anthropic.PermissionDeniedError as exc:
        raise AIUnavailableError("The AI key is not allowed to use this model") from exc
    except anthropic.RateLimitError as exc:
        raise AIUnavailableError("AI suggestions are busy; try again in a minute") from exc
    except anthropic.APITimeoutError as exc:
        raise AIUnavailableError("AI suggestions timed out; try again") from exc
    except anthropic.APIConnectionError as exc:
        raise AIUnavailableError("Could not reach the AI service") from exc
    except anthropic.BadRequestError as exc:
        log.error("AI request rejected: %s", exc)
        raise AIUnavailableError("AI suggestions failed (request rejected)") from exc
    except anthropic.APIStatusError as exc:
        log.error("AI service error %s: %s", exc.status_code, exc)
        raise AIUnavailableError("The AI service had a problem; try again") from exc
    except anthropic.AnthropicError as exc:
        raise AIUnavailableError(f"AI suggestions are not configured: {exc}") from exc
    except TypeError as exc:
        # The SDK raises a plain TypeError when no API key / token / profile can be resolved.
        # Anything else is a real bug and must surface.
        if "authentication method" not in str(exc):
            raise
        raise AIUnavailableError(
            "AI suggestions are not configured (no Anthropic credentials)"
        ) from exc

    if response.stop_reason == "refusal":
        raise AIResultError("The AI declined to read this image. Please trace the plan by hand.")
    if response.stop_reason == "max_tokens":
        raise AIResultError("The plan is too complex for automatic suggestions; trace it by hand.")

    text = "".join(b.text for b in response.content if b.type == "text")
    try:
        raw = _Raw.model_validate(json.loads(text))
    except (json.JSONDecodeError, ValidationError) as exc:
        log.error("AI returned unusable JSON: %s", exc)
        raise AIResultError("The AI answer could not be read; please trace by hand.") from exc

    result = postprocess(raw, scale, req)
    result.usage = SuggestUsage(
        model=response.model,
        input_tokens=response.usage.input_tokens,
        output_tokens=response.usage.output_tokens,
    )
    log.info(
        "AI suggested %d rooms, %d fixtures (%s, in=%d out=%d)",
        len(result.rooms),
        len(result.fixtures),
        response.model,
        response.usage.input_tokens,
        response.usage.output_tokens,
    )
    return result


def postprocess(raw: _Raw, scale: float, req: SuggestRequest) -> SuggestResult:
    """Model pixels → corrected-image pixels, then drop anything unusable."""
    pr = req.plot_rect
    tol_x, tol_y = pr.width * EDGE_TOLERANCE, pr.height * EDGE_TOLERANCE
    plot_area = pr.width * pr.height
    warnings: list[str] = []

    def back(p: _Pt) -> tuple[float, float]:
        return p.x / scale, p.y / scale

    def in_plot(x: float, y: float) -> bool:
        return (
            pr.x - tol_x <= x <= pr.x + pr.width + tol_x
            and pr.y - tol_y <= y <= pr.y + pr.height + tol_y
        )

    def clamp(x: float, y: float) -> Point:
        return Point(
            x=round(min(max(x, pr.x), pr.x + pr.width), 1),
            y=round(min(max(y, pr.y), pr.y + pr.height), 1),
        )

    def in_image(x: float, y: float) -> bool:
        return 0 <= x <= req.image_width and 0 <= y <= req.image_height

    rank = {"high": 2, "medium": 1, "low": 0}
    kept: list[tuple[_Room, Polygon, list[Point]]] = []
    for room in raw.rooms:
        name = room.label or room.type.value
        pts = [back(p) for p in room.polygon]
        if len(pts) < 3:
            warnings.append(f"Skipped '{name}': outline has fewer than 3 corners.")
            continue
        if not all(in_plot(x, y) for x, y in pts):
            warnings.append(f"Skipped '{name}': outline goes outside the plot.")
            continue
        clamped = [clamp(x, y) for x, y in pts]
        poly = Polygon([(p.x, p.y) for p in clamped])
        if not poly.is_valid:
            warnings.append(f"Skipped '{name}': outline crosses itself.")
            continue
        if poly.area < plot_area * MIN_ROOM_AREA_RATIO:
            warnings.append(f"Skipped '{name}': too small to be a room.")
            continue
        clash = next(
            (
                k
                for k in kept
                if k[1].intersection(poly).area > OVERLAP_DROP_RATIO * min(k[1].area, poly.area)
            ),
            None,
        )
        if clash:
            if rank[room.confidence] > rank[clash[0].confidence]:
                kept.remove(clash)
                warnings.append(
                    f"'{clash[0].label or clash[0].type.value}' overlapped '{name}'; kept '{name}'."
                )
            else:
                warnings.append(
                    f"'{name}' overlapped '{clash[0].label or clash[0].type.value}'; skipped."
                )
                continue
        kept.append((room, poly, clamped))

    counts: dict[str, int] = {}
    rooms: list[SuggestedRoom] = []
    for room, _, clamped in kept:
        n = counts[room.type.value] = counts.get(room.type.value, 0) + 1
        rooms.append(
            SuggestedRoom(
                id=f"ai-{room.type.value.replace('_', '-')}-{n}",
                type=room.type,
                label=room.label.strip()[:80] if room.label else None,
                polygon=clamped,
                confidence=room.confidence,
            )
        )

    fixtures: list[SuggestedFixture] = []
    fcounts: dict[str, int] = {}
    for f in raw.fixtures:
        x, y = back(f.point)
        if not in_image(x, y):
            warnings.append(f"Skipped fixture '{f.type.value}': outside the image.")
            continue
        n = fcounts[f.type.value] = fcounts.get(f.type.value, 0) + 1
        fixtures.append(
            SuggestedFixture(
                id=f"ai-{f.type.value.replace('_', '-')}-{n}",
                type=f.type,
                point=Point(x=round(x, 1), y=round(y, 1)),
                confidence=f.confidence,
            )
        )

    entrance = None
    if raw.entrance:
        x, y = back(raw.entrance.point)
        if in_image(x, y):
            entrance = SuggestedEntrance(
                point=Point(x=round(x, 1), y=round(y, 1)), confidence=raw.entrance.confidence
            )
        else:
            warnings.append("Skipped the main entrance: outside the image.")

    north = raw.north_angle_deg
    if north is not None and not math.isfinite(north):
        north = None

    return SuggestResult(
        rooms=rooms,
        fixtures=fixtures,
        entrance=entrance,
        north_angle_deg=round(north % 360, 1) if north is not None else None,
        notes=[n.strip()[:200] for n in raw.notes[:5] if n.strip()],
        warnings=warnings,
        usage=SuggestUsage(model="", input_tokens=0, output_tokens=0),
    )
