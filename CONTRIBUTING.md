# Contributing to Tennis Cricket Challenges

Thank you for your interest in contributing to **Tennis Cricket Challenges**! This guide will help you set up the project locally, understand its architecture and conventions, and submit clean pull requests.

---

## 1. Project Overview

**Tennis Cricket Challenges** is a lightweight, mobile-first, zero-login web application for organizing and running interactive tennis-ball cricket challenge matches—featuring random player/challenge pairing, unbiased first-turn toss, conditional swap lifelines, Impact Player substitutions, and real-time event tracking on a **$0/month free-tier architecture**.

Before making major changes, please review the existing project documentation:
- [README.md](./README.md) — Project overview and feature roadmap
- [Docs/Folder-Structure-Guide.md](./Docs/Folder-Structure-Guide.md) — Monorepo layout and dependency rules
- [Docs/How-To-Run-Frontend-And-Backend.md](./Docs/How-To-Run-Frontend-And-Backend.md) — Local setup, `.env` configuration, and troubleshooting
- [Docs/Tech-Stack-Review.md](./Docs/Tech-Stack-Review.md) — Stack rationale and `$0` free-tier constraints

---

## 2. Tech Stack

- **Frontend (`frontend/`):** React 18 + Vite 5 SPA (deployed on Cloudflare Pages / Vercel Hobby)
- **Backend (`backend/`):** Python 3.11+ + FastAPI modular monolith, `motor` (async MongoDB), `pydantic-settings`, `cachetools`, `slowapi` (deployed on Render Free Web Service)
- **Database:** MongoDB Atlas M0 Free Tier (`512 MB`)
- **Testing:** `pytest` + `httpx` (backend)

---

## 3. Local Development Setup

### Prerequisites
- **Python 3.11+**
- **Node.js 18+ & npm**
- **MongoDB Atlas M0** free cluster (or local MongoDB instance)

### Step 1: Clone the Repository
```bash
git clone <your-fork-or-repo-url>
cd "Tennis Cricket Challenges"
```

### Step 2: Configure Environment Variables
Never commit `.env` files. Create local `.env` files from the provided `.env.example` templates:

- **`backend/.env`** (copy from `backend/.env.example`):
  ```env
  MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/tennis_cricket?retryWrites=true&w=majority
  DATABASE_NAME=tennis_cricket
  ENVIRONMENT=development
  CORS_ORIGINS=http://localhost:5173
  HOST_TOKEN_SECRET=dev-only-change-in-production
  CONFIG_CACHE_TTL_SECONDS=3600
  POLL_CACHE_TTL_SECONDS=300
  MATCH_TTL_DAYS=60
  RATE_LIMIT_STORAGE_URI=memory://
  ```
- **`frontend/.env`** (copy from `frontend/.env.example`):
  ```env
  VITE_API_BASE_URL=http://localhost:8000
  ```

### Step 3: Run Backend & Frontend (Two Terminals)

**Terminal 1 — Backend (`http://localhost:8000`):**
```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1   # On macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```
- Interactive API docs are available at `http://localhost:8000/docs`.

**Terminal 2 — Frontend (`http://localhost:5173`):**
```powershell
cd frontend
npm install
npm run dev
```
- Restart `npm run dev` whenever you modify `frontend/.env`.

---

## 4. Running Tests & Checks

Before opening a pull request, verify that all backend tests and the frontend production build pass:

**Backend Tests (`pytest`):**
```powershell
cd backend
.\.venv\Scripts\Activate.ps1
pytest
```
Existing test suites in `backend/tests/` cover:
- `test_lifelines.py` — 1–11 player rule buckets, swap validation, `409` double-tap protection
- `test_random_and_toss.py` — No-repeat pairing and unbiased toss
- `test_impact_player.py` — Impact Player substitution rules
- `test_events_polling.py` — Versioned polling (`since_version`) and cache hits
- `test_main_health.py` & `test_production_fixes.py` — Health checks and production safeguards

**Frontend Build Check:**
```powershell
cd frontend
npm run build
```

---

## 5. Architecture & Coding Conventions

### Monorepo Layout
- `frontend/src/pages/` — Top-level route pages (`MatchSetupPage.jsx`, `LiveMatchPage.jsx`, `ChallengesPage.jsx`, `EventLogPage.jsx`, `NotFoundPage.jsx`)
- `frontend/src/features/` — Feature-sliced UI components & hooks (`match-setup/`, `challenges/`, `live-match/`, `event-log/`)
- `frontend/src/components/` — Reusable, domain-agnostic UI primitives (`Button.jsx`, `Modal.jsx`, `Navbar.jsx`, `LoadingBanner.jsx`, `ErrorBoundary.jsx`, `UpiSupportCard.jsx`)
- `frontend/src/api/` — HTTP client (`client.js`) and resource wrappers (`configApi.js`, `challengesApi.js`, `matchesApi.js`)
- `backend/app/api/v1/` — Thin FastAPI route handlers (`config.py`, `challenges.py`, `matches.py`, `gameplay.py`)
- `backend/app/schemas/` — Pydantic request/response models
- `backend/app/services/` — Domain logic and atomic MongoDB operations (`find_one_and_update`, `secrets.choice`)
- `backend/app/core/` — Config, database lifecycle/indexes, in-memory cache, logging, rate limiting, and `X-Host-Token` security
- `backend/app/data/` — Static seed constants (`default_challenges.py`, `default_config.py`)

### Naming Conventions
- **Frontend (`frontend/src/`):**
  - Pages, shared components, and feature UI `.jsx` files use **PascalCase** (e.g., `MatchSetupPage.jsx`, `TeamSetupCard.jsx`).
  - Hooks, API clients, and utilities use **camelCase** (e.g., `useMatchDraft.js`, `matchesApi.js`, `storage.js`).
- **Backend (`backend/app/` & `backend/tests/`):**
  - Standard Python **snake_case** for modules, functions, and tests (e.g., `gameplay_service.py`, `test_lifelines.py`).

### Design Principles
- **Keep FastAPI routes thin:** Route handlers in `api/v1/` should validate input via `schemas/` and delegate business logic and DB queries to `services/`.
- **Isolate frontend features:** Feature modules under `frontend/src/features/*` should not import directly from sibling feature folders; place shared UI in `components/` and shared helpers in `utils/`.
- **Respect the `$0/month` architecture:** Avoid introducing paid external services, heavy background workers, or unnecessary DB round-trips (preserve in-memory caching and versioned polling).

---

## 6. Submitting Changes

1. **Create a branch** from `main` with a clear, descriptive name:
   - `feat/<short-description>` for new features
   - `fix/<short-description>` for bug fixes
   - `docs/<short-description>` for documentation updates
2. **Keep commits focused** and write clear commit messages explaining *what* changed and *why*.
3. **Add or update tests** in `backend/tests/` for any backend logic or API changes.
4. **Verify locally:** Run `pytest` in `backend/` and `npm run build` in `frontend/`.
5. **Open a Pull Request** targeting `main` with:
   - A concise summary of the changes
   - Any relevant issue/feature reference
   - Screenshots or screen recordings for UI changes (especially mobile viewport checks)

---

## 7. Security & Sensitive Data

- **Never commit** `.env` files, MongoDB connection strings, `HOST_TOKEN_SECRET` values, or personal API keys.
- Only update `.env.example` if you introduce a new required environment variable, and document it in `Docs/How-To-Run-Frontend-And-Backend.md`.
