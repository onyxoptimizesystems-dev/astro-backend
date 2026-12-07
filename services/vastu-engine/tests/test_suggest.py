"""
AI room suggestions, with the Claude call replaced by a fake client — no
network, no cost. The fake answers in the coordinates of the image it was
actually sent, so the tests prove the scaling back to the corrected image.
"""

import base64
import io
import json
import os
from types import SimpleNamespace

import anthropic
import httpx2
import pytest
from PIL import Image

os.environ.setdefault("INTERNAL_API_KEY", "test-key-" + "x" * 32)

from fastapi.testclient import TestClient  # noqa: E402

from app.ai import room_suggester  # noqa: E402
from app.ai.room_suggester import OUTPUT_SCHEMA, suggest_rooms  # noqa: E402
from app.core.config import Settings  # noqa: E402
from app.core.errors import AIResultError, AIUnavailableError  # noqa: E402
from app.imaging.rectify import load_image, rectify  # noqa: E402
from app.main import app  # noqa: E402
from app.schemas.rectify import PixelRect  # noqa: E402
from app.schemas.suggest import SuggestRequest  # noqa: E402
from tests.photo_factory import (  # noqa: E402
    PHOTO_CORNERS,
    PHOTO_SIZE,
    PLOT_D_FT,
    PLOT_W_FT,
    skewed_photo,
    to_jpeg,
)

SETTINGS = Settings(internal_api_key="k" * 32, anthropic_api_key="test-key")


@pytest.fixture(scope="module")
def rectified():
    r = rectify(
        load_image(to_jpeg(skewed_photo())), PHOTO_CORNERS, PHOTO_SIZE, PLOT_W_FT, PLOT_D_FT
    )
    req = SuggestRequest(
        image_key="k/rectified.jpg",
        image_width=r.width,
        image_height=r.height,
        plot_rect=PixelRect(x=r.plot_x, y=r.plot_y, width=r.plot_width, height=r.plot_height),
        unit="ft",
        plot_width=PLOT_W_FT,
        plot_depth=PLOT_D_FT,
    )
    return r, req


class FakeClient:
    """Stands in for anthropic.Anthropic; `answer(sent_w, sent_h)` builds the model's JSON."""

    def __init__(self, answer=None, stop_reason="end_turn", raises=None, text=None):
        self.calls: list[dict] = []
        self._answer, self._stop, self._raises, self._text = answer, stop_reason, raises, text
        self.beta = SimpleNamespace(messages=SimpleNamespace(create=self._create))

    def _create(self, **kwargs):
        self.calls.append(kwargs)
        if self._raises:
            raise self._raises
        img_b64 = kwargs["messages"][0]["content"][0]["source"]["data"]
        w, h = Image.open(io.BytesIO(base64.b64decode(img_b64))).size
        text = self._text if self._text is not None else json.dumps(self._answer(w, h))
        return SimpleNamespace(
            stop_reason=self._stop,
            model="claude-opus-5-5",
            content=[SimpleNamespace(type="text", text=text)],
            usage=SimpleNamespace(input_tokens=1500, output_tokens=600),
        )


def _plan_answer(req: SuggestRequest):
    """A plausible model answer, in the pixels of the image it was sent."""

    def answer(sent_w, sent_h):
        s = sent_w / req.image_width
        pr = req.plot_rect
        px_per_ft = pr.width / PLOT_W_FT

        def pt(xft, yft):  # ft from the plot's top-left, y down
            return {"x": (pr.x + xft * px_per_ft) * s, "y": (pr.y + yft * px_per_ft) * s}

        def rect(x0, y0, x1, y1):
            return [pt(x0, y0), pt(x1, y0), pt(x1, y1), pt(x0, y1)]

        return {
            "rooms": [
                {
                    "type": "kitchen",
                    "label": "KITCHEN",
                    "polygon": rect(20, 40, 40, 60),
                    "confidence": "high",
                },
                {
                    "type": "master_bedroom",
                    "label": "M. BED",
                    "polygon": rect(0, 40, 20, 60),
                    "confidence": "high",
                },
                # overlaps the kitchen with lower confidence → dropped
                {
                    "type": "dining",
                    "label": None,
                    "polygon": rect(22, 42, 38, 58),
                    "confidence": "low",
                },
                # far outside the plot → dropped
                {
                    "type": "garage",
                    "label": "CAR",
                    "polygon": rect(45, 0, 60, 10),
                    "confidence": "medium",
                },
                # a tiny box → dropped
                {
                    "type": "store_room",
                    "label": None,
                    "polygon": rect(1, 1, 1.5, 1.5),
                    "confidence": "low",
                },
                {
                    "type": "toilet",
                    "label": "W.C.",
                    "polygon": rect(30, 0, 40, 10),
                    "confidence": "medium",
                },
            ],
            "fixtures": [{"type": "borewell", "point": pt(37, 3), "confidence": "high"}],
            "entrance": {"point": pt(20, 0), "confidence": "medium"},
            "north_angle_deg": 450,
            "notes": ["The label in the top-left room is unreadable.", "  "],
        }

    return answer


def _centroid(poly):
    return sum(p.x for p in poly) / len(poly), sum(p.y for p in poly) / len(poly)


def test_suggestions_are_scaled_back_and_cleaned(rectified):
    r, req = rectified
    fake = FakeClient(answer=_plan_answer(req))
    res = suggest_rooms(fake, SETTINGS, r.jpeg, req)

    k = req.plot_rect.width / PLOT_W_FT  # corrected-image px per ft
    by_type = {room.type.value: room for room in res.rooms}
    assert set(by_type) == {"kitchen", "master_bedroom", "toilet"}

    cx, cy = _centroid(by_type["kitchen"].polygon)
    assert cx == pytest.approx(req.plot_rect.x + 30 * k, abs=3)
    assert cy == pytest.approx(req.plot_rect.y + 50 * k, abs=3)
    assert by_type["kitchen"].id == "ai-kitchen-1"
    assert by_type["master_bedroom"].label == "M. BED"

    assert len(res.warnings) == 3  # overlap, outside the plot, too small
    assert res.fixtures[0].type.value == "borewell"
    assert res.entrance is not None
    assert res.entrance.point.y == pytest.approx(req.plot_rect.y, abs=3)
    assert res.north_angle_deg == 90.0  # 450 normalised
    assert res.notes == ["The label in the top-left room is unreadable."]
    assert res.usage.model == "claude-opus-5-5" and res.usage.output_tokens == 600


def test_request_sent_to_claude(rectified):
    r, req = rectified
    fake = FakeClient(answer=_plan_answer(req))
    suggest_rooms(fake, SETTINGS, r.jpeg, req)
    call = fake.calls[0]

    assert call["model"] == "claude-opus-5-5"
    assert call["betas"] == ["server-side-fallback-2026-07-01"]
    assert call["fallbacks"] == "default"
    assert call["output_config"]["effort"] == "high"
    assert call["output_config"]["format"] == {"type": "json_schema", "schema": OUTPUT_SCHEMA}
    assert "thinking" not in call  # always on for this model

    image, text_block = call["messages"][0]["content"]
    text = text_block["text"]
    sent = Image.open(io.BytesIO(base64.b64decode(image["source"]["data"])))
    assert max(sent.size) <= SETTINGS.ai_image_max_side
    assert f"{sent.size[0]}×{sent.size[1]}" in text  # the model is told the exact pixel frame
    assert "40 × 60 ft" in text


def test_schema_is_strict():
    def walk(node):
        if isinstance(node, dict):
            if node.get("type") == "object":
                assert node["additionalProperties"] is False
                assert set(node["required"]) == set(node["properties"])
            for v in node.values():
                walk(v)
        elif isinstance(node, list):
            for v in node:
                walk(v)

    walk(OUTPUT_SCHEMA)


@pytest.mark.parametrize(
    ("kwargs", "match"),
    [
        ({"stop_reason": "refusal", "text": ""}, "declined"),
        ({"stop_reason": "max_tokens", "text": "{"}, "too complex"),
        ({"text": "not json"}, "could not be read"),
        ({"text": json.dumps({"rooms": "nope"})}, "could not be read"),
    ],
)
def test_unusable_answers(rectified, kwargs, match):
    r, req = rectified
    with pytest.raises(AIResultError, match=match):
        suggest_rooms(FakeClient(**kwargs), SETTINGS, r.jpeg, req)


def _api_error(cls, status):
    response = httpx2.Response(
        status, request=httpx2.Request("POST", "https://api.anthropic.com/v1/messages")
    )
    return cls("boom", response=response, body=None)


@pytest.mark.parametrize(
    ("exc", "match"),
    [
        (_api_error(anthropic.AuthenticationError, 401), "not configured"),
        (_api_error(anthropic.RateLimitError, 429), "busy"),
        (_api_error(anthropic.InternalServerError, 500), "had a problem"),
        (
            anthropic.APIConnectionError(
                request=httpx2.Request("POST", "https://api.anthropic.com/v1/messages")
            ),
            "Could not reach",
        ),
        (
            TypeError("Could not resolve authentication method. Expected one of api_key"),
            "no Anthropic credentials",
        ),
    ],
)
def test_api_failures_become_unavailable(rectified, exc, match):
    r, req = rectified
    with pytest.raises(AIUnavailableError, match=match):
        suggest_rooms(FakeClient(raises=exc), SETTINGS, r.jpeg, req)


def test_unrelated_type_errors_still_surface(rectified):
    r, req = rectified
    with pytest.raises(TypeError, match="something else"):
        suggest_rooms(FakeClient(raises=TypeError("something else")), SETTINGS, r.jpeg, req)


def test_endpoint(monkeypatch, rectified):
    import app.services.suggest_service as svc

    r, req = rectified
    fake = FakeClient(answer=_plan_answer(req))
    monkeypatch.setattr(svc, "download_to", lambda s, k, dest: dest.write_bytes(r.jpeg))
    monkeypatch.setattr(svc, "client_for", lambda s: fake)

    client = TestClient(app)
    headers = {"X-Internal-Api-Key": os.environ["INTERNAL_API_KEY"]}
    body = req.model_dump(by_alias=True)

    ok = client.post("/v1/suggest-rooms", json=body, headers=headers)
    assert ok.status_code == 200, ok.text
    data = ok.json()
    assert {"rooms", "fixtures", "entrance", "northAngleDeg", "notes", "warnings", "usage"} <= set(
        data
    )
    assert data["rooms"][0]["polygon"][0].keys() == {"x", "y"}

    monkeypatch.setattr(svc, "client_for", lambda s: FakeClient(stop_reason="refusal", text=""))
    assert client.post("/v1/suggest-rooms", json=body, headers=headers).status_code == 422

    monkeypatch.setattr(
        svc, "client_for", lambda s: FakeClient(raises=_api_error(anthropic.RateLimitError, 429))
    )
    busy = client.post("/v1/suggest-rooms", json=body, headers=headers)
    assert busy.status_code == 503 and busy.json()["error"]["code"] == "AI_UNAVAILABLE"

    assert client.post("/v1/suggest-rooms", json=body).status_code == 401  # internal key required


def test_disabled(monkeypatch, rectified):
    from app.services.suggest_service import suggest_from_storage

    _, req = rectified
    off = Settings(internal_api_key="k" * 32, ai_suggestions_enabled=False)
    with pytest.raises(AIUnavailableError, match="turned off"):
        suggest_from_storage(off, req)


def test_blank_key_in_env_file_means_sdk_resolution():
    assert Settings(internal_api_key="k" * 32, anthropic_api_key="").anthropic_api_key is None


def test_client_factory_uses_settings_key(monkeypatch):
    seen = {}
    monkeypatch.setattr(
        room_suggester, "get_ai_client", lambda key, timeout: seen.update(key=key) or "c"
    )
    assert room_suggester.client_for(SETTINGS) == "c"
    assert seen["key"] == "test-key"
