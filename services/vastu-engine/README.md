# vastu-engine

An internal Python service (FastAPI) that turns floor-plan files into the Vastu `PlanModel` the core API analyses.
**DXF and vector PDF are supported.** Scanned PDFs, photos and DWG come later.

The output is a *proposal*. The core API pre-fills the correction screen with it, and the user confirms it before any analysis runs.

## Run

```bash
cp .env.example .env        # INTERNAL_API_KEY must equal VASTU_ENGINE_API_KEY in ../../.env
uv sync
uv run uvicorn app.main:app --port 8001 --reload
```

- Docs: http://localhost:8001/docs (turned off in production)
- Tests: `uv run pytest`
- Lint: `uv run ruff check . && uv run ruff format --check .`
- Sample plans: `uv run python -m scripts.make_sample_dxf` writes them to `tests/fixtures/`. Sample PDFs come from `tests/pdf_factory.py`.

## API

Every call needs the `X-Internal-Api-Key` header. Only the core API calls this service.

| Method | Path | Use |
| --- | --- | --- |
| GET | `/health` | Liveness check and the list of supported parsers |
| POST | `/v1/parse` | `{fileKey, fileType, page?}`: download from S3 and parse (used by the core API queue) |
| POST | `/v1/parse/dxf/upload` | Multipart `.dxf`, parsed directly (for testing and the admin panel) |
| POST | `/v1/parse/pdf/upload?page=` | Multipart `.pdf`, parsed directly |
| POST | `/v1/suggest-rooms` | AI suggestions: `{imageKey, imageWidth, imageHeight, plotRect, unit, plotWidth, plotDepth}` → proposed rooms, fixtures, entrance and north, in pixels of the corrected image |
| POST | `/v1/rectify` | Trace over photo: `{fileKey, outputKey, imageWidth, imageHeight, corners[4], plotWidth, plotDepth}` → straightened JPEG written to `outputKey`, plus `plotRect` and `unitsPerPixel` |

The response has five parts:
- `model`: the PlanModel, in camelCase JSON.
- `confidence`: a 0–1 score for the "plan accuracy" badge.
- `warnings`: problems found while parsing.
- `review`: what the user must check, including `unitSource`.
- `stats`: counts, unit details, and the page number and page count for PDFs.

Errors return a status code and `{error: {code, message}}`:
- **422**: unreadable drawing, a scanned PDF, or a page with no linework.
- **415**: unsupported file type.
- **404**: file not in S3.
- **502**: storage error.

## Structure

```
app/parsers/
├── common/            # format-independent: everything after "we have lines and text"
│   ├── primitives.py  # Primitives: wall segments, closed shapes, texts, circles, blocks
│   ├── plan_builder.py# plot → rooms → labels → fixtures/entrance/roads → north → confidence
│   ├── vocabulary.py  # room/fixture words (English, abbreviations, Hindi), layer patterns
│   ├── north.py       # north-arrow detection
│   └── units.py       # units, thresholds
├── dxf/               # DXF → Primitives (ezdxf)
└── pdf/               # vector PDF → Primitives (pdfplumber) + scale detection
```

A new format (photos, for example) only needs to produce `Primitives`. The plan builder handles everything after that.

## DXF

1. **Extract**: reads model space in recovery mode. Wall linework comes from top-level LINE and LWPOLYLINE/POLYLINE entities, with arcs flattened. Furniture, doors, dimensions and text layers are ignored. Block contents are expanded only to find north arrows.
2. **Units**: uses `$INSUNITS`. Imperial drawings are output in ft, metric drawings in m. Unitless drawings are guessed (more than 1000 units across means mm, otherwise ft) and flagged.
3. **Plot**: takes a closed polyline on a PLOT/BOUNDARY/SITE layer. Failing that, it uses the largest closed polyline, and failing that, the outer outline of the walls.

## Vector PDF

1. **Page**: uses the requested page. Otherwise it picks the page with the most linework and warns when there are several pages.
2. **Extract**:
   - **Kept as walls:** straight path segments, lines and rectangles (filled "poché" walls work too).
   - **Kept as plot or room outlines:** closed paths and rectangles.
   - **Compass:** round Bézier paths become circles used for north detection. Other curves, such as door swings, are skipped.
   - **Removed:** the sheet frame along the page edges.
   - **Labels:** words are grouped into multi-line labels, so "LIVING /" over "DINING" is read as one label.
3. **Scale**: PDFs are in paper points, so the parser needs the drawing scale:
   1. scale text on the sheet: `SCALE 1:100` or `1/8" = 1'-0"`;
   2. dimension labels beside the plot edges: `40'-0"`, `12.19 m`, `9000` (mm), using the median;
   3. otherwise it assumes 1:100 and flags it. The layout still parses correctly, and only the sizes need checking.
4. **Scanned PDFs**: a page with no vector linework is rejected with a clear message. The user can still draw the plan.
5. **Furniture**: PDFs have no layers, so an unnamed shape inside another room's outline (a bed or table) is dropped as furniture.

## Photo straightening (trace over photo)

[`app/imaging/rectify.py`](app/imaging/rectify.py): for users who only have a photo of their plan.

1. **Load**: the photo is decoded with EXIF rotation applied, so it matches what the phone displayed. Oversized images are refused.
2. **Map the taps**: the app sends the size of the image it showed, which may be downscaled. The four tapped corners (top-left, top-right, bottom-right, bottom-left) are scaled to full resolution and checked: they must be on the photo, convex, in the right order, and not tiny.
3. **Warp**: a perspective transform (OpenCV) turns the plot into an exact rectangle with the real proportions, because the user enters the plot size (for example 30 × 40 ft). A 6% margin keeps roads and labels just outside the plot visible. The longest side is at most 2400 px.
4. **Output**: the JPEG goes to S3. The response gives `plotRect` (where the plot sits in the image) and `unitsPerPixel`, so every traced pixel maps linearly to real feet or metres. NestJS does that conversion.

## AI room suggestions (Claude vision)

[`app/ai/room_suggester.py`](app/ai/room_suggester.py): proposes what to trace on a straightened photo, so the user corrects instead of drawing from scratch. The output is only a draft. The deterministic Vastu engine still does all the analysis.

- **Model:** `claude-opus-5-5` through the Anthropic Python SDK, effort `high` (`AI_MODEL` and `AI_EFFORT` to change).
- **Structured output:** a strict JSON schema, so the answer is always parseable. It is validated again with Pydantic.
- **Refusal fallback:** `fallbacks: "default"` (beta `server-side-fallback-2026-07-01`). If the model declines on safety grounds, the API re-runs the request on a suitable fallback model.
- **Exact coordinates:** the image is downscaled (long side ≤ 1568 px) before sending. The model is told the exact pixel frame and the plot rectangle, and its answer is scaled back to the corrected image.
- **Clean-up:** rooms outside the plot, tiny, self-crossing, or heavily overlapping a more confident room are dropped, each with a warning. North is used only from a drawn arrow, never guessed.
- **Errors:**
  - **503 `AI_UNAVAILABLE`:** not configured, rate limited, unreachable, or timed out.
  - **422 `AI_RESULT_UNUSABLE`:** a refusal, a truncated answer, or invalid output.

**Setup:** set `ANTHROPIC_API_KEY` (in `.env` or the environment). An `ant auth login` profile also works. Turn the feature off with `AI_SUGGESTIONS_ENABLED=false`.

**Cost:** about 1,800 input and 700 output tokens per suggestion, plus thinking. At the Opus 5.5 price ($4/$20 per million tokens), that's a few cents. The core API caches one suggestion per corrected image and limits calls to 5 a minute.

**Privacy:** the plan photo is sent to Anthropic's API. Mention this in the consent text, under DPDP.

## Shared steps (both formats)

- **Rooms**: closed outlines plus faces formed by wall lines (shapely `polygonize`). Wall strips are removed with an inward buffer, and duplicates are merged.
- **Labels**: room types, fixtures, main entrance and roads are matched from text. Dimension-only text is ignored.
- **North**: looks for a NORTH/N-ARROW block (DXF), then an "N" with an arrow line, then an "N" beside a compass circle.
- **Confidence and review**: lowered for a missing north arrow or entrance, guessed units or scale, unnamed rooms, or rooms merged through a door opening.

## Improving accuracy with real plans

- **New words** (room names, regional abbreviations): add them to `common/vocabulary.py`.
- **New layer naming conventions** (DXF): add them to the layer patterns in `common/vocabulary.py`.
- **Each new real plan**: add it as a test case. `tests/dxf_factory.py` and `tests/pdf_factory.py` show how to build synthetic ones.

## Known limits

- **Door openings in walls** can merge two rooms into one outline. This is flagged, and the user splits the rooms on the correction screen.
- **Multiple floors on one sheet or in one DXF** are not split yet. Use one floor per file, or one page per floor for PDFs.
- **Rotated PDF pages** (`/Rotate`) and text that runs vertically are not handled yet.
- **DWG** needs the ODA converter (commercial licence). Convert to DXF first.

## Licences

- `ezdxf`: MIT.
- `shapely`: BSD.
- `pdfplumber` and `pdfminer.six`: MIT.
- `opencv-python-headless`: Apache 2.0.
- `numpy`: BSD.
- `Pillow`: MIT-CMU.
- `anthropic`: MIT.

PyMuPDF was deliberately not used: it is AGPL, so a closed-source service would need a paid commercial licence.
