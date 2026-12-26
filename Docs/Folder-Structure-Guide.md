# Framework-Aware Project Folder Structure Guide

> **Based On:** [Tech-Stack-Review.md](<file:///d:/System%20Design/System%20Design%20-%20Practices/Tennis%20Cricket%20Challenges/Docs/Tech-Stack-Review.md>) • [Tennis_Cricket_Challenges_HLD.docx](<file:///d:/System%20Design/System%20Design%20-%20Practices/Tennis%20Cricket%20Challenges/System-Design/High-Level-Design/Tennis_Cricket_Challenges_HLD.docx>)
> **Template:** [03-Folder-Structure.md](<file:///d:/System%20Design/System%20Design%20-%20Practices/Tennis%20Cricket%20Challenges/Prompt-Template/1-Foundation/03-Folder-Structure.md>)
> **Scope:** Complete monorepo layout for **React (Vite SPA) + FastAPI (Python) + MongoDB**, mapped to the 6 HLD features.

---

## 1. Stack & Framework Summary

| Layer                    | Selected Technology                                                   | Version                                     | Structural Implications                                                                                                                                                                  |
| :----------------------- | :-------------------------------------------------------------------- | :------------------------------------------ | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Frontend**       | **React + Vite (SPA)**                                          | React 18+ / Vite 5+ *(assumed)*           | Uses `index.html` at `frontend/` root, `public/` for static CDN assets (`icons/`), and `src/` for feature modules, API client, and hooks.                                      |
| **Backend**        | **Python + FastAPI**                                            | Python 3.11+ / FastAPI 0.110+ *(assumed)* | Uses a single `backend/app/` modular monolith with `main.py` bootstrap, `core/` (config/DB/cache), `api/v1/` routers, `schemas/` (Pydantic v2), `services/`, and `tests/`. |
| **API Layer**      | **REST JSON (`/api/v1`)**                                     | OpenAPI 3.1                                 | Versioned router package (`api/v1/`) keeps route contracts clean and separate from domain logic.                                                                                       |
| **Database**       | **MongoDB Atlas (M0)**                                          | MongoDB 7+ (`motor` or `pymongo`)       | No SQL ORM/migrations folder needed; instead uses `core/database.py` for client lifecycle, collection handles, and startup index/TTL creation.                                         |
| **Infrastructure** | **Cloudflare Pages / Vercel + Render**                          | Free Tier ($0)                              | Clean `frontend/` and `backend/` root split lets each platform build and deploy independently from one Git repo.                                                                     |
| **Testing**        | **pytest + httpx** (Backend), **Vitest + RTL** (Frontend) | Standard                                    | Separate `backend/tests/` and co-located or `frontend/src/**/__tests__/` suites.                                                                                                     |

---

## 2. Assumptions & Project Context

- **Current Repo State:** Only design and documentation folders exist (`Docs/`, `Feature-Based-Guide/`, `System-Design/`, `Prompt-Template/`, `UI/`). No `frontend/` or `backend/` application code exists yet.
- **Features Mapped from HLD & Feature-Based-Guide:**
  1. Platform Config & Community (`GET /api/v1/config`, UPI, WhatsApp/social links, lifeline rules)
  2. Challenges Catalog & Custom (`GET/POST /api/v1/challenges`, 20 defaults + custom)
  3. Team & Match Setup (`POST /api/v1/matches`, `GET /matches/{id}`, add player, `localStorage` drafts)
  4. Random Pairing & First-Turn Toss (`POST /turns/random`, `POST /toss`, `secrets.choice`)
  5. Lifelines Swap & Impact Player (`POST /lifelines/swap`, `POST /impact-player`, atomic `find_one_and_update`)
  6. Live Event Log & Resilience (`GET /events?since_version=N`, in-memory `version` cache, TTL cleanup)
- **Team & Budget:** 1 full-stack developer, **$0/month** budget, modular monolith (no microservices).

---

## 3. Framework Conventions Used

- **FastAPI:** Official larger-application pattern (`app/` package with `main.py`, `core/`, `api/`, `schemas/`, `services/`). Routes stay thin; Pydantic models live in `schemas/`; business logic and MongoDB queries live in `services/`.
- **React + Vite:** Standard Vite SPA layout (`public/` for unbundled static files like team SVG icons, `src/features/` for feature-sliced UI + hooks, `src/components/` for shared UI primitives, `src/api/` for typed HTTP calls).
- **Why Feature-Based Frontend + Layered Backend:** The frontend has distinct user screens (`match-setup`, `live-match`, `challenges`, `event-log`), so feature folders keep UI, state, and hooks together. The backend is a small 4-module monolith sharing `matches` and `app_config` documents, so `api/v1/` → `schemas/` → `services/` → `core/` avoids circular imports.

---

## 4. Recommended Complete Folder Tree

```text
Tennis-Cricket-Challenges/
├── .gitignore
├── README.md
├── Docs/                                   # Existing architecture, cost & folder docs
├── Feature-Based-Guide/                    # Existing feature-by-feature HLD/LLD guides
├── System-Design/                          # Existing HLD & LLD source documents
├── UI/                                     # Existing Stitch UI mockups
│
├── frontend/                               # React + Vite SPA (Deploy to Cloudflare Pages / Vercel)
│   ├── .env.example                        # VITE_API_BASE_URL=http://localhost:8000
│   ├── index.html                          # Vite entry HTML
│   ├── package.json
│   ├── vite.config.js
│   ├── public/
│   │   └── icons/                          # Built-in team SVG icons (fire.svg, thunder.svg, etc.)
│   └── src/
│       ├── main.jsx                        # React root mount
│       ├── App.jsx                         # Top-level routes / layout shell
│       ├── api/
│       │   ├── client.js                   # Fetch wrapper, base URL, X-Host-Token header, 409/429 handling
│       │   ├── configApi.js                # GET /api/v1/config
│       │   ├── challengesApi.js            # GET/POST /api/v1/challenges
│       │   └── matchesApi.js               # Matches, turns, toss, lifelines, impact, events
│       ├── components/                     # Shared, domain-agnostic UI primitives
│       │   ├── Button.jsx
│       │   ├── Modal.jsx
│       │   ├── LoadingBanner.jsx           # Handles Render 20–50s cold-start UX
│       │   └── UpiSupportCard.jsx          # UPI ID/QR + WhatsApp/social links
│       ├── features/
│       │   ├── match-setup/                # Team names, icons, 1–11 players, schedule, drafts
│       │   ├── challenges/                 # 20 default + custom challenges, category/difficulty filter
│       │   ├── live-match/                 # Random pairing, first-turn toss, lifeline swap, impact player
│       │   └── event-log/                  # Chronological match feed + 3–5s versioned polling hook
│       └── utils/
│           ├── storage.js                  # localStorage helpers (match drafts, host_token)
│           └── formatters.js               # Timestamps, lifeline rule display helpers
│
└── backend/                                # FastAPI Modular Monolith (Deploy to Render Free)
    ├── .env.example                        # MONGODB_URI, CORS_ORIGINS, APP_ENV
    ├── requirements.txt                    # fastapi, uvicorn, motor/pymongo, pydantic-settings, slowapi, cachetools, pytest
    ├── app/
    │   ├── __init__.py
    │   ├── main.py                         # FastAPI app factory, CORS, slowapi limiter, lifespan (DB + seed + indexes)
    │   ├── core/
    │   │   ├── config.py                   # Pydantic BaseSettings (env vars)
    │   │   ├── database.py                 # MongoDB client, collections, startup indexes + TTL index
    │   │   ├── cache.py                    # In-memory TTL/version cache (app_config, challenges, match versions)
    │   │   └── security.py                 # host_token generation & X-Host-Token verification dependency
    │   ├── data/
    │   │   ├── default_challenges.py       # 20 built-in challenges seed data
    │   │   └── default_config.py           # LIFELINE_RULES, built-in icons, UPI/social defaults
    │   ├── schemas/
    │   │   ├── config.py                   # ConfigResponse, LifelineRule
    │   │   ├── challenge.py                # ChallengeCreate, ChallengeResponse
    │   │   └── match.py                    # MatchCreate, PlayerAdd, TurnResponse, SwapRequest, ImpactRequest, EventsResponse
    │   ├── services/
    │   │   ├── config_service.py           # Cached global_config lookup
    │   │   ├── challenge_service.py        # List/filter defaults + create custom challenges
    │   │   ├── match_service.py            # Create/schedule match, add player, lifeline count calculation
    │   │   ├── gameplay_service.py         # Pre-shuffled queues, secrets.choice toss, atomic swap & impact updates
    │   │   └── event_service.py            # Versioned polling fast path (0 DB reads on cache hit)
    │   └── api/
    │       └── v1/
    │           ├── router.py               # Aggregates all v1 routers under /api/v1
    │           ├── config.py               # GET /config
    │           ├── challenges.py           # GET/POST /challenges
    │           ├── matches.py              # POST/GET /matches, POST /players
    │           └── gameplay.py             # POST /toss, /turns/random, /lifelines/swap, /impact-player, GET /events
    └── tests/
        ├── conftest.py                     # TestClient + mock/test DB fixtures
        ├── test_lifelines.py               # 1–11 player rule buckets, swap validation, 409 double-tap
        ├── test_random_and_toss.py         # No-repeat pairing, unbiased toss
        ├── test_impact_player.py           # Strictly 1 per team enforcement
        └── test_events_polling.py          # since_version cache hit/miss behavior
```

---

## 5. Folder & File Explanations

| Path                         | Responsibility            | Why It Exists                                                                            | What Belongs Here                                             | What Must NOT Go Here                    |
| :--------------------------- | :------------------------ | :--------------------------------------------------------------------------------------- | :------------------------------------------------------------ | :--------------------------------------- |
| `frontend/public/icons/`   | Static team icons         | Served directly by CDN with zero backend load                                            | Team SVG/PNG icons (`icon_id` targets)                      | JSX code or user uploads                 |
| `frontend/src/api/`        | HTTP boundary             | Centralizes `VITE_API_BASE_URL`, `X-Host-Token`, and error parsing (`409`/`429`) | `fetch` wrappers per resource                               | React components or UI state             |
| `frontend/src/components/` | Reusable UI primitives    | Avoids duplicating buttons, modals, and cold-start banners across features               | Domain-agnostic UI + `UpiSupportCard`                       | Match rules or direct API calls          |
| `frontend/src/features/*`  | Feature slices            | Keeps each HLD screen, local state, and feature hook cohesive                            | Feature components, hooks, feature tests                      | Imports from other `features/*`        |
| `frontend/src/utils/`      | Browser helpers           | Pure functions for `localStorage` drafts, `host_token`, and timestamps               | Stateless helpers                                             | JSX or network requests                  |
| `backend/app/main.py`      | App bootstrap             | Wires FastAPI lifespan (DB connect, seed, indexes), CORS, and `slowapi`                | App factory, middleware, `/health`                          | Business logic or DB queries             |
| `backend/app/core/`        | Infrastructure & security | Isolates env config, MongoDB client, TTL indexes, cache, and `host_token`              | `config.py`, `database.py`, `cache.py`, `security.py` | Cricket rules or HTTP routes             |
| `backend/app/data/`        | Static seed constants     | Keeps the 20 default challenges and `LIFELINE_RULES` as code-reviewed constants        | `default_challenges.py`, `default_config.py`              | Runtime DB state or secrets              |
| `backend/app/schemas/`     | API validation contracts  | Enforces `1–11` roster size, enums, and clean JSON responses via Pydantic             | Request/response models                                       | DB calls or business logic               |
| `backend/app/services/`    | Domain & atomic DB logic  | Implements HLD algorithms (`secrets.choice`, atomic `find_one_and_update`)           | Pure domain logic + MongoDB operations                        | FastAPI `Request`/`Response` objects |
| `backend/app/api/v1/`      | HTTP route handlers       | Maps REST URLs to services and returns `200`/`201`/`400`/`404`/`409`           | Thin FastAPI `APIRouter` endpoints                          | Direct `matches_col` queries           |
| `backend/tests/`           | Automated test suite      | Proves lifeline edge cases, no-repeat pairing, and double-tap safety                     | `pytest` unit & API integration tests                       | Production `.env` or secrets           |

---

## 6. Architecture & Dependency Rules

```text
React Feature UI  ──▶  frontend/src/api/  ──(HTTPS JSON)──▶  backend/app/api/v1/
                                                                    │
                                                                    ▼ (validates via schemas/)
                                                             backend/app/services/
                                                                    │
                                                    ┌───────────────┴───────────────┐
                                                    ▼                               ▼
                                             core/cache.py                   core/database.py
                                       (in-memory hot reads)             (MongoDB Atlas M0)
```

1. **Strict Backend Layering (No Cycles):**
   - `api/v1/` → imports `schemas/`, `services/`, and `core/security.py`.
   - `services/` → imports `core/database.py`, `core/cache.py`, `data/`, and `schemas/` (or plain dicts). **Services never import `api/v1/`.**
   - `core/` and `data/` → zero imports from `services/` or `api/`.
2. **Strict Frontend Boundaries:**
   - `features/*` → may import from `api/`, `components/`, and `utils/`.
   - **No cross-feature imports:** `live-match` must not import internals of `match-setup`; shared state passes via URL (`match_id`) or `App.jsx`.

---

## 7. Framework-Specific Coding Conventions

- **FastAPI (Required / Recommended):**
  - Use **Motor** (or **PyMongo Async**) if routes are `async def`; if using synchronous `pymongo`, define routes as `def` so FastAPI executes them in its threadpool without blocking the event loop. *(Framework requirement for concurrency)*
  - Use `Annotated[..., Depends(...)]` for injecting `X-Host-Token` validation and DB/cache dependencies. *(FastAPI recommended pattern)*
  - Return consistent HTTP codes (`400`, `404`, `409`, `429`) via custom exception handlers in `main.py` rather than repeating `try/except` in every route. *(Project decision)*
- **React + Vite (Recommended):**
  - Prefix all client-exposed env vars with `VITE_` (only `VITE_API_BASE_URL` belongs in `frontend/.env`). *(Vite requirement)*
  - Keep `usePollEvents(matchId, version)` inside `features/event-log/` and clean up intervals on unmount. *(React best practice)*

---

## 8. Security & Maintainability Guidance

- **Secrets Management:** Never commit `.env` files. Commit `.env.example` templates only; set `MONGODB_URI`, `CORS_ORIGINS`, and `HOST_TOKEN_SECRET` in Render/Cloudflare dashboards.
- **No-Auth Write Protection (`core/security.py`):** Generate unguessable `match_id` + a `host_token` on `POST /api/v1/matches`; require `X-Host-Token` header on mutating gameplay routes (`toss`, `turns/random`, `lifelines/swap`, `impact-player`, `players`), while keeping `GET` routes public for spectators.
- **Input & Abuse Controls:** Pydantic enforces `1–11` players and string lengths; `slowapi` enforces per-IP rate limits; MongoDB TTL index (`created_at`, 30–60 days) prevents 512 MB Atlas exhaustion.

---

## 9. Existing-to-Recommended Migration Mapping

| Existing Path                                                    | Recommended Path | Action               | Reason / Notes                                           |
| :--------------------------------------------------------------- | :--------------- | :------------------- | :------------------------------------------------------- |
| `Docs/`, `Feature-Based-Guide/`, `System-Design/`, `UI/` | Keep as-is       | **Keep**       | Existing design, HLD/LLD, and UI mockup documentation.   |
| *(Not yet created)*                                            | `backend/`     | **Create new** | Net-new FastAPI modular monolith matching HLD.           |
| *(Not yet created)*                                            | `frontend/`    | **Create new** | Net-new React + Vite SPA matching HLD & `UI/` mockups. |

---

## 10. Implementation Order

1. **Backend Core & Seeds:** `backend/app/core/` (`config.py`, `database.py`, `cache.py`, `security.py`) + `backend/app/data/` (20 default challenges + `LIFELINE_RULES` + TTL index).
2. **Backend Services & Tests:** `services/` + `tests/` (verify lifeline rules, unbiased toss, atomic swap `409`, and `since_version` cache).
3. **Backend API & Bootstrap:** `schemas/`, `api/v1/`, and `main.py` (verify end-to-end via FastAPI `/docs` Swagger UI).
4. **Frontend App:** Initialize Vite React in `frontend/`, build `api/` + `utils/storage.js`, then implement `match-setup`, `challenges`, `live-match`, and `event-log`.
5. **Deploy ($0):** Deploy `backend/` to Render Free and `frontend/` to Cloudflare Pages (or Vercel Hobby).

---

## 11. Open Questions & Trade-Offs

- **Async vs. Sync MongoDB Driver:** Confirm whether you will use `motor` (`async def`) or `pymongo` (`def`) before scaffolding `database.py` and `services/`.
- **Lifeline Count for 6–10 Players:** Confirm `2` vs. `3` lifelines in `data/default_config.py` so frontend and backend stay aligned.
- **Trade-Off Accepted:** Keeping a single `backend/app/services/` layer (instead of separate repository classes) avoids boilerplate for a 3-collection MongoDB app; if the codebase grows beyond ~10 collections later, DB queries can be extracted into `repositories/` without changing `api/v1/` or `schemas/`.
