# Feature 01 & Shared Foundation — Line-by-Line Code Explanation

> **Scope:** Explains every file implemented for the **Shared Foundation** and **Feature 01 (Platform Config & Community)** across `backend/` and `frontend/`.

---

## Part A — Backend (`backend/`)

### 1. [backend/requirements.txt](file:///d:/System%20Design/System%20Design%20-%20Practices/Tennis%20Cricket%20Challenges/backend/requirements.txt)
- **Lines 1–2 (`fastapi`, `uvicorn[standard]`):** Web framework and ASGI server that runs FastAPI.
- **Line 3 (`motor`):** Async MongoDB driver so database calls use `await` and never block FastAPI's event loop.
- **Line 4 (`pydantic-settings`):** Loads environment variables from `.env` with type validation.
- **Line 5 (`slowapi`):** IP-based rate-limiting middleware to protect the `$0` Render tier from spam.
- **Line 6 (`cachetools`):** Provides `TTLCache` for zero-DB-read in-memory caching.
- **Lines 7–8 (`pytest`, `httpx`):** Required by FastAPI `TestClient` for automated API tests.

### 2. [backend/app/core/config.py](file:///d:/System%20Design/System%20Design%20-%20Practices/Tennis%20Cricket%20Challenges/backend/app/core/config.py)
- **Lines 1–2:** Imports `lru_cache` (so `Settings()` is only parsed once) and `BaseSettings` / `SettingsConfigDict` from Pydantic v2.
- **Lines 5–15 (`Settings`):** Declares typed configuration fields with safe local defaults (`mongodb_uri`, `database_name`, `cors_origins`, `environment`, `host_token_secret`, cache TTLs, and `match_ttl_days = 60`).
- **Lines 17–21 (`model_config`):** Tells Pydantic to read `.env` (UTF-8) if present and ignore extra environment variables.
- **Lines 23–26 (`cors_origin_list`):** Converts comma-separated `CORS_ORIGINS` (e.g., `"http://localhost:5173,https://app.pages.dev"`) into a clean Python list for `CORSMiddleware`.
- **Lines 29–32 (`get_settings`):** Cached factory function so every module reuses the same `Settings` object.

### 3. [backend/app/core/cache.py](file:///d:/System%20Design/System%20Design%20-%20Practices/Tennis%20Cricket%20Challenges/backend/app/core/cache.py)
- **Lines 1–6:** Imports `TTLCache` and loads `get_settings()`.
- **Lines 9–20:** Creates three bounded in-memory caches:
  - `config_cache` (`maxsize=4`, `ttl=3600s`): Holds `global_config`.
  - `challenges_cache` (`maxsize=32`, `ttl=3600s`): Reserved for Feature 02 default challenges.
  - `match_version_cache` (`maxsize=512`, `ttl=300s`): Reserved for Feature 06 zero-DB-read versioned polling.
- **Lines 23–30 (`get_cached_config` / `set_cached_config`):** Simple read/write helpers so services never touch `config_cache` directly.

### 4. [backend/app/core/database.py](file:///d:/System%20Design/System%20Design%20-%20Practices/Tennis%20Cricket%20Challenges/backend/app/core/database.py)
- **Line 6 (`_client`):** Module-level Motor client singleton initialized during app startup.
- **Lines 9–18 (`connect_db`):** Creates `AsyncIOMotorClient` with a `5000 ms` server-selection timeout (fails fast if Atlas is unreachable), selects the database, and calls `ensure_indexes()`.
- **Lines 21–26 (`close_db`):** Cleanly closes the MongoDB connection pool on shutdown.
- **Lines 29–34 (`get_database`):** FastAPI dependency returning the active database handle (raises `RuntimeError` if called before `connect_db`).
- **Lines 37–54 (`ensure_indexes`):** Creates:
  1. `{ status: 1, scheduled_at: 1 }` on `matches` for fast match lookups.
  2. A **TTL index** on `matches.created_at` (`60 days`) so Atlas M0's 512 MB limit never fills up.
  3. A compound index `{ type, category, difficulty, match_id }` on `challenges` for Feature 02.

### 5. [backend/app/data/default_config.py](file:///d:/System%20Design/System%20Design%20-%20Practices/Tennis%20Cricket%20Challenges/backend/app/data/default_config.py)
- **Lines 3–8 (`LIFELINE_RULES`):** Single source of truth for conditional swap lifelines (`6–11→3`, `4–5→2`, `3→1`, `1–2→0`).
- **Lines 10–17 (`TEAM_ICONS`):** The 6 built-in team badge icons pointing to `/icons/*.svg` served statically by the frontend CDN.
- **Lines 19–28 (`DEFAULT_APP_CONFIG`):** Default `global_config` document seeded into MongoDB (`upi_id`, `whatsapp_url`, `social_links`, `team_icons`, `lifeline_rules`).

### 6. [backend/app/schemas/config.py](file:///d:/System%20Design/System%20Design%20-%20Practices/Tennis%20Cricket%20Challenges/backend/app/schemas/config.py)
- **Lines 4–24 (`TeamIcon`, `SocialLink`, `LifelineRule`):** Pydantic models validating each nested item (e.g., `min_players`/`max_players` bounded `1–11`, `lifelines` bounded `0–3`).
- **Lines 27–34 (`ConfigResponse`):** Exact JSON contract returned by `GET /api/v1/config` (automatically strips MongoDB's internal `_id` field).

### 7. [backend/app/services/config_service.py](file:///d:/System%20Design/System%20Design%20-%20Practices/Tennis%20Cricket%20Challenges/backend/app/services/config_service.py)
- **Lines 8–17 (`seed_default_config`):** Checks if `app_config` already has `_id == "global_config"`. If yes, warms `config_cache` and returns it; if no, inserts `DEFAULT_APP_CONFIG` and caches it.
- **Lines 20–32 (`get_platform_config`):** Fast path: checks `get_cached_config()` first (0 DB reads). On cache miss, queries MongoDB (or seeds if missing), stores in cache, and returns the document.

### 8. [backend/app/api/v1/config.py](file:///d:/System%20Design/System%20Design%20-%20Practices/Tennis%20Cricket%20Challenges/backend/app/api/v1/config.py) & [router.py](file:///d:/System%20Design/System%20Design%20-%20Practices/Tennis%20Cricket%20Challenges/backend/app/api/v1/router.py)
- **`config.py` Lines 12–19:** Defines `GET /config`, injects `db` via `Depends(get_database)`, calls `get_platform_config(db)`, and validates output through `ConfigResponse(**config_doc)`.
- **`router.py` Lines 1–6:** Aggregates all v1 feature routers under the `/api/v1` prefix.

### 9. [backend/app/main.py](file:///d:/System%20Design/System%20Design%20-%20Practices/Tennis%20Cricket%20Challenges/backend/app/main.py)
- **Line 13 (`limiter`):** Configures `slowapi` with `60/minute` default rate limit per IP.
- **Lines 16–24 (`lifespan`):** Runs `connect_db()` and `seed_default_config(db)` once at startup, yields control to serve requests, and runs `close_db()` on shutdown.
- **Lines 27–50 (`create_app`):** Registers `slowapi` error handler (`429`), `SlowAPIMiddleware`, `CORSMiddleware` (allowing `GET`, `POST`, `OPTIONS` and `X-Host-Token`), `/health` liveness route, and `api_router`.

---

## Part B — Frontend (`frontend/`)

### 1. [frontend/src/api/client.js](file:///d:/System%20Design/System%20Design%20-%20Practices/Tennis%20Cricket%20Challenges/frontend/src/api/client.js)
- **Line 1 (`API_BASE_URL`):** Reads `import.meta.env.VITE_API_BASE_URL` (set in your local `frontend/.env`), strips any trailing slash, and defaults to `http://localhost:8000`.
- **Lines 3–10 (`ApiError`):** Custom error class carrying HTTP `status` (e.g., `409`, `429`) and `detail` so UI components can react cleanly.
- **Lines 12–40 (`apiRequest`):** Shared `fetch` wrapper that sets `Content-Type: application/json`, attaches `X-Host-Token` when provided, parses JSON errors, and returns parsed JSON on `2xx`.

### 2. [frontend/src/api/configApi.js](file:///d:/System%20Design/System%20Design%20-%20Practices/Tennis%20Cricket%20Challenges/frontend/src/api/configApi.js)
- **Lines 1–5:** Exports `fetchPlatformConfig()`, calling `GET /api/v1/config` through `apiRequest`.

### 3. [frontend/src/components/Button.jsx](file:///d:/System%20Design/System%20Design%20-%20Practices/Tennis%20Cricket%20Challenges/frontend/src/components/Button.jsx) & [Navbar.jsx](file:///d:/System%20Design/System%20Design%20-%20Practices/Tennis%20Cricket%20Challenges/frontend/src/components/Navbar.jsx)
- **`Button.jsx`:** Mobile-first button (`minHeight: 44px` for easy thumb tapping on the ground) supporting `primary`, `secondary`, and `outline` variants plus `disabled` state.
- **`Navbar.jsx`:** Sticky top header matching the Stitch UI mockup (`Tennis Cricket` / `CHALLENGES` badge).

### 4. [frontend/src/components/TeamIconPicker.jsx](file:///d:/System%20Design/System%20Design%20-%20Practices/Tennis%20Cricket%20Challenges/frontend/src/components/TeamIconPicker.jsx)
- **Lines 1–46:** Accessible `radiogroup` rendering a 4-column grid of `44px+` buttons for each icon in `config.team_icons`, highlighting the active `selectedId` in dark slate and inverting its SVG stroke.

### 5. [frontend/src/components/UpiSupportCard.jsx](file:///d:/System%20Design/System%20Design%20-%20Practices/Tennis%20Cricket%20Challenges/frontend/src/components/UpiSupportCard.jsx)
- **Lines 4–15 (`handleCopyUpi`):** Copies `upiId` to the user's clipboard and shows a 2-second `"Copied!"` confirmation.
- **Lines 17–86:** Displays voluntary UPI support box, prominent green `"Join WhatsApp Group"` link (`rel="noopener noreferrer"`), and any configured social links.

### 6. [frontend/src/App.jsx](file:///d:/System%20Design/System%20Design%20-%20Practices/Tennis%20Cricket%20Challenges/frontend/src/App.jsx) & [main.jsx](file:///d:/System%20Design/System%20Design%20-%20Practices/Tennis%20Cricket%20Challenges/frontend/src/main.jsx)
- **`App.jsx`:** Initializes with `FALLBACK_CONFIG` (so the UI works even while Render is cold-starting), fetches live config from `fetchPlatformConfig()` inside `useEffect` with an `active` cleanup guard, and renders `Navbar`, `TeamIconPicker`, and `UpiSupportCard`.
- **`main.jsx`:** Mounts `<App />` inside `React.StrictMode` on `#root`.
