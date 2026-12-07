import os

os.environ.setdefault("INTERNAL_API_KEY", "test-key-" + "x" * 32)

from fastapi.testclient import TestClient  # noqa: E402

from app.main import app  # noqa: E402
from tests.dxf_factory import build_house  # noqa: E402

client = TestClient(app)
KEY = {"X-Internal-Api-Key": os.environ["INTERNAL_API_KEY"]}


def test_health():
    r = client.get("/health")
    assert r.status_code == 200
    assert r.json()["parsers"]["dxf"] is True


def test_requires_internal_key(tmp_path):
    path = build_house(tmp_path / "h.dxf")
    r = client.post("/v1/parse/dxf/upload", files={"file": ("h.dxf", path.read_bytes())})
    assert r.status_code == 401


def test_upload_returns_camel_case_plan_model(tmp_path):
    path = build_house(tmp_path / "h.dxf")
    r = client.post(
        "/v1/parse/dxf/upload", headers=KEY, files={"file": ("h.dxf", path.read_bytes())}
    )
    assert r.status_code == 200, r.text
    body = r.json()
    assert set(body) == {"model", "confidence", "warnings", "review", "stats"}
    model = body["model"]
    assert {"unit", "northAngleDeg", "plot", "rooms", "fixtures", "entrance", "plotDetails"} <= set(
        model
    )
    assert model["plotDetails"]["roadSides"] == ["N"]
    assert body["review"]["unlabeledRoomIds"]


def test_rejects_non_dxf_upload():
    r = client.post("/v1/parse/dxf/upload", headers=KEY, files={"file": ("plan.pdf", b"%PDF")})
    assert r.status_code == 415


def test_broken_dxf_is_422():
    r = client.post("/v1/parse/dxf/upload", headers=KEY, files={"file": ("x.dxf", b"garbage")})
    assert r.status_code == 422
    assert r.json()["error"]["code"] == "PARSE_FAILED"


def test_unsupported_type_from_storage():
    r = client.post("/v1/parse", headers=KEY, json={"fileKey": "a/b.png", "fileType": "image"})
    assert r.status_code == 415
