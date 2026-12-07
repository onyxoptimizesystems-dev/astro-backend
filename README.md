# astro-backend

Core API for the **Jyotish & Vastu Super-App**: NestJS (TypeScript), PostgreSQL (JSONB), Redis + BullMQ, S3.
It follows the build plan: **rules as data**, **deterministic first, AI second**, and every result traceable to rule IDs and book pages.

Module status: **Vastu Shastra** is built. Prashna, Samudrik, Hast Rekha and Astrology plug in as new folders under `src/modules/` and reuse the same rule engine.

## Quick start

```bash
cp .env.example .env              # then set JWT_ACCESS_SECRET (≥ 32 chars) and DB/S3 values
docker compose up -d              # or run local Postgres 16 + Redis 7 yourself
npm install
npm run migration:run             # create tables
npm run seed:vastu                # starter Vastu rules + remedies
npm run start:dev                 # http://localhost:4000/api/v1
```

For automatic DXF and PDF parsing, photo straightening, and AI room suggestions, also run the Python service. AI suggestions need `ANTHROPIC_API_KEY` in its `.env` (see [services/vastu-engine](services/vastu-engine/README.md)):

```bash
cd services/vastu-engine && uv sync && uv run uvicorn app.main:app --port 8001
```

- API docs (Swagger): http://localhost:4000/docs
- Dev access token (until the auth module exists): `npm run token:dev` (user) or `npm run token:dev -- admin`

## Folder structure

```
src/
├── main.ts                     # bootstrap: helmet, CORS, versioning (/api/v1), validation, Swagger
├── app.module.ts               # config, logger, DB, queues, JWT, throttling, global guards/filters
├── config/                     # typed config per area + Joi env validation (fails fast at boot)
├── common/                     # cross-cutting: guards (JWT, roles), filter, interceptor, decorators, DTOs
├── database/                   # base entity, naming strategy, data-source (CLI), migrations/, seeds/
├── shared/
│   ├── rule-engine/            # JSON-Logic evaluator shared by all 5 modules (conflict resolution, trace)
│   └── storage/                # S3 signed upload/download URLs
└── modules/
    ├── health/                 # GET /health (DB ping)
    ├── rules/                  # rules + remedies tables, review/versioning API (admin, expert)
    └── vastu/
        ├── constants/          # 8 directions, 16 zones, 32 entrance padas, room/plan/fixture types
        ├── interfaces/         # PlanModel (input) and VastuAnalysisResult (output)
        ├── entities/           # vastu_projects, vastu_plans, vastu_analyses
        ├── dto/                # request validation
        ├── engine/             # geometry engine, facts builder, scoring (pure, deterministic)
        ├── services/           # projects, plans, analyzer pipeline, analyses, reference data
        ├── controllers/        # reference, projects, plans, analyses
        ├── processors/         # BullMQ worker for queued analyses
        └── seeds/              # STARTER rules/remedies (placeholders — see below)
```

## Vastu flow

1. `POST /vastu/projects`: create a property (`planType`: house, flat, office, shop, industrial, society, empty_plot).
2. `POST /vastu/projects/:id/plans`: add a floor. With `fileType`/`fileName`/`contentType` you get a signed S3 URL. PUT the file there, then call `POST /vastu/plans/:planId/upload-complete`. Without a file, you enter the plan manually.
   - **DXF and vector PDF files are parsed automatically** by the Python service (`services/vastu-engine`). The plan goes `parsing` → `parsed` with `planModel` pre-filled, `parseConfidence` set, and `parseReport` listing warnings and what to check.
   - If parsing fails, the status is `failed` with an `errorMessage`, and the user can still draw the plan. `POST /vastu/plans/:planId/parse` re-runs the parser; pass `{"page": n}` to choose the page of a multi-page PDF.
3. `PUT /vastu/plans/:planId/model`: save the corrected model from the correction screen: plot boundary, rooms (polygons), `northAngleDeg`, main entrance, fixtures (borewell, tanks, septic), and plot details (road sides, slope).
4. `POST /vastu/plans/:planId/confirm`: the user confirms the model. Analysis needs this step.
5. `POST /vastu/plans/:planId/analyses`: queues the analysis (returns 202). Poll `GET /vastu/analyses/:id`.
6. `POST /vastu/analyses/preview`: free score preview (score and counts only, nothing saved).

### Trace over photo (users with only a photo or scan of their plan)

Upload the plan with `fileType: "image"` (JPEG/PNG), then call `upload-complete`. After that:

1. `POST /vastu/plans/:planId/trace/rectify`: send the four plot corners the user tapped and the plot size.
   - **Corners:** top-left, top-right, bottom-right, bottom-left, in the coordinates of the image as displayed. Also send that image's `imageWidth`/`imageHeight`.
   - **Plot size:** `unit`, `plotWidth`, `plotDepth`.
   - **Returns:** a straightened top-down image (signed `imageUrl`), `plotRect` and `unitsPerPixel`.
2. Optional: `POST /vastu/plans/:planId/trace/suggest` gets AI suggestions (Claude vision).
   - **Returns:** `suggestions` (rooms, fixtures, entrance and north, each with a confidence, plus notes and warnings) and `draft`, the same data shaped as a `PUT /trace` body.
   - **The app** loads `draft` into the editor; the user corrects it.
   - **North:** `draft.north` is `null` when no arrow was found, so the app should ask the user.
   - **Caching:** cached per corrected image; `{"refresh": true}` asks again. Limited to 5 calls a minute.
3. `GET /vastu/plans/:planId/trace`: a fresh image URL, the pixel mapping, and the last saved trace.
4. `PUT /vastu/plans/:planId/trace`: save what the user traced, in **pixels of the corrected image**.
   - **What's sent:** rooms, fixtures, the entrance and, for irregular plots only, the plot outline.
   - **North:** `{source: "drawing", northAngleDeg}` from the arrow on the plan, or `{source: "compass", headingDeg, declinationDeg?}` from the phone pointed along the plan's "up" direction.
   - **Result:** the server converts this to real units and saves the plan model (`model_draft`).
5. Confirm and analyse as usual.

Phone compasses are unreliable near steel and wiring. The app should ask the user to hold the phone flat, away from walls, and let them adjust the result.

Public reference data: `GET /vastu/reference/{directions|zones|entrance-padas|plan-types|room-types|fixture-types}`.

### Coordinates

Plan coordinates are Cartesian in the drawing's frame (x to the right, y up), in `ft` or `m`.
`northAngleDeg` is the angle of true north, measured clockwise from the drawing's up axis. For example, `90` means north points to the right of the drawing.

### What the geometry engine computes

- Plot centroid, which is the centre of the Brahmasthan (the central 3×3 of the 9×9 mandala).
- 8 directions and 16 zones (22.5° each), rotated to true north.
- The share of each room's area in each zone.
- Corner cuts per corner, as a % missing.
- Plot shape: square, rectangle or irregular. The user can override it with gaumukhi or shermukhi.
- Which of the 32 entrance padas the main door falls in.

Extensions are not detected yet. That work belongs in the Python geometry service.

## Rules (book → code)

Rules live in the `rules` table. Each rule has a JSON-Logic `condition` over the facts built in `engine/vastu-facts.builder.ts`, plus an `effect` (dosha or shubh), `severity` (1–5), `weight`, `priority`/`conflictKey` (the more specific rule wins), `remedyCodes` and a `source` (book and page).

- Only `approved` rules run. Editing an approved rule creates a new draft version, so old reports stay traceable (`vastu_analyses.rule_refs` stores `CODE@version`).
- Admin endpoints: `GET/POST/PATCH /rules`, `POST /rules/:id/review`, and `POST /rules/test` (dry-run a condition against sample facts).

> ⚠️ **The seeded rules are general placeholders** (`confidence: placeholder`, source "Starter set"). They let you test the whole pipeline. Replace them with rules extracted from your Vastu book and approved by your expert before launch.

Scoring constants are in `engine/vastu-scoring.ts`. Calibrate them against your 30–50 expert test cases.

## Not built yet (next steps from the plan)

- Auth module (phone OTP, Google, Apple), users and profiles. The JWT guard is already enforced on every route.
- Fully automatic parsing for photos, scanned PDFs and DWG files. DXF and vector PDF parsing, trace over photo, and AI room suggestions are done; see [services/vastu-engine](services/vastu-engine/README.md).
- Knowledge pages (CMS), the PDF report, payments and entitlements, and LLM explanation text.

## Scripts

| Script | Purpose |
| --- | --- |
| `start:dev` | Watch mode |
| `build` / `start:prod` | Compile to `dist/` and run |
| `typecheck` | `tsc --noEmit` |
| `migration:generate -- src/database/migrations/Name` | Diff entities and write a migration |
| `migration:run` / `migration:revert` | Apply or roll back migrations |
| `seed:vastu` | Upsert starter Vastu rules and remedies (idempotent) |
| `token:dev` | Sign a dev JWT (disabled in production) |
