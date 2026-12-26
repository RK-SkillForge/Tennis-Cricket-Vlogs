# 07. Production Readiness Fixes Explained

This document explains all the production-readiness fixes applied across `backend/` and `frontend/` in plain English, along with why each change matters for a **100% free-tier deployment** (Render Free + Cloudflare Pages + MongoDB Atlas M0).

---

## 1. Securing Custom Challenges (`POST /api/v1/challenges`)

- **Files:** `backend/app/api/v1/challenges.py`, `backend/app/services/challenge_service.py`, `backend/app/core/database.py`, `frontend/src/features/challenges/useChallenges.js`, `frontend/src/App.jsx`, `backend/app/schemas/match.py`, `backend/app/services/match_service.py`
- **What was happening before:** Anyone on the internet could send `POST /api/v1/challenges` with `match_id: "draft_match"` without any token. Those records never expired, which meant an attacker could fill up the 512 MB MongoDB Atlas M0 free database.
- **How it works now:**
  1. During **Step 2 (before a match is created)**, any custom challenge you add is saved locally in your browser (`localStorage`) instead of being sent to the database immediately.
  2. When you click **Confirm Challenges**, `POST /api/v1/matches` creates the match and inserts your custom challenges (`custom_challenges`, max 20) in one clean step.
  3. If you call `POST /api/v1/challenges` directly for an existing match, the backend now requires a valid `X-Host-Token`, checks that the `match_id` exists, and caps custom challenges at **20 per match**.
  4. `database.py` also adds a **60-day TTL index** on `CUSTOM` challenges so old custom challenges auto-delete alongside old matches, keeping Atlas M0 under 512 MB.

---

## 2. Proxy-Aware Rate Limiting (`SlowAPI`)

- **Files:** `backend/app/core/rate_limit.py`, `backend/app/main.py`, `backend/app/api/v1/matches.py`, `backend/app/api/v1/challenges.py`, `backend/app/api/v1/gameplay.py`, `backend/app/api/v1/config.py`
- **What was happening before:** Render and Cloudflare act as reverse proxies in front of FastAPI. `get_remote_address` only saw the proxy's IP address, so **every user shared one 60-requests-per-minute limit**. Just 4 spectators polling `/events` every 4 seconds would trigger `429 Too Many Requests` for everyone.
- **How it works now:**
  - `get_client_ip()` reads `X-Forwarded-For` / `CF-Connecting-IP` so each real visitor gets their own rate-limit bucket.
  - `/health` and `/` are `@limiter.exempt`.
  - `GET /api/v1/matches/{match_id}/events` allows `180/minute` and `GET /api/v1/config` allows `120/minute` so spectators never get blocked.
  - Heavy write routes (`POST /api/v1/matches` and `POST /api/v1/challenges`) are tightened to `10/minute` per IP.

---

## 3. Production `HOST_TOKEN_SECRET` Guard

- **Files:** `backend/app/core/config.py`, `backend/.env.example`, `frontend/.env.example`
- **What it does:** A Pydantic `model_validator` checks `Settings` at startup. If `ENVIRONMENT=production` and `HOST_TOKEN_SECRET` is still `"dev-only-change-in-production"` or shorter than 32 characters, the app refuses to start instead of silently running with an insecure public secret.
- `.env.example` files were added to `backend/` and `frontend/` so you know every variable to configure on Render and Cloudflare Pages.

---

## 4. Restoring `active_turn` & Live Spectator Polling

- **Files:** `backend/app/services/match_service.py` (`_hydrate_active_turn`), `frontend/src/features/live-match/useLiveMatch.js`
- **What was happening before:** `GET /api/v1/matches/{match_id}` only returned raw IDs (`team_a_player_id`, `challenge_id`) inside `active_turn`, and `useLiveMatch.js` kept `activeTurn` in temporary React state. Refreshing the page, switching to the Events tab, or opening the link as a spectator made the active matchup disappear.
- **How it works now:**
  - `_hydrate_active_turn()` on the backend resolves player names and challenge details right inside `GET /api/v1/matches/{match_id}`.
  - `useLiveMatch.js` reads `match?.active_turn` directly and polls `GET /api/v1/matches/{match_id}/events?since_version=...` every 4 seconds (pausing when the browser tab is hidden). It only re-fetches `/matches/{match_id}` when `changed` is `true`, keeping Atlas M0 database reads near zero.

---

## 5. Safer Impact Player & Swap Updates

- **Files:** `backend/app/services/gameplay_service.py`, `frontend/src/features/live-match/ImpactPlayerModal.jsx`
- **What changed:**
  - `use_impact_player_atomic` now checks that `impact_player_id != replaced_player_id`, both players belong to the team, `replaced_player_id` is still in `unplayed_ids`, and `impact_player_id` has not already played (`has_played == False`).
  - `ImpactPlayerModal.jsx` filters the dropdown so you cannot accidentally pick the same player or someone who already played.
  - `_run_with_optional_session()` wraps the two-step `find_one_and_update` calls in a MongoDB transaction on Atlas M0 replica sets (and falls back cleanly on standalone MongoDB or unit tests).
  - `event_logs` is capped with `$slice: -200` so a single match document cannot grow unbounded.

---

## 6. Frontend Error Handling, Timeouts & Dark Mode Polish

- **Files:** `frontend/src/api/client.js`, `frontend/src/components/ErrorBoundary.jsx`, `frontend/src/main.jsx`, `frontend/src/pages/LiveMatchPage.jsx`, `frontend/src/pages/NotFoundPage.jsx`, `frontend/src/features/challenges/CustomChallengeModal.jsx`, `frontend/src/App.jsx`
- **What changed:**
  - `extractErrorMessage()` in `client.js` converts FastAPI `422` validation arrays and `503` error objects into plain strings so React never crashes with *"Objects are not valid as a React child"*.
  - `apiRequest()` adds an `AbortController` timeout (`65s` default for Render cold starts, `15s` for `/events` polling) and triggers the global `LoadingBanner` whenever any request takes longer than 3 seconds.
  - `ErrorBoundary.jsx` wraps `<App />` in `main.jsx` so unexpected render errors show a friendly reload screen, and `LiveMatchPage.jsx` renders `NotFoundPage` with a **Back to Match Setup** button on `404`.
  - Hardcoded light-mode hex colors in `CustomChallengeModal.jsx`, `ImpactPlayerModal.jsx`, and `NotFoundPage.jsx` were replaced with `--tcc-*` CSS variables.

---

## 7. Structured Logging & Automated Tests

- **Files:** `backend/app/core/logging.py`, `backend/app/main.py`, `backend/tests/test_production_fixes.py`
- `configure_logging()` outputs structured `key=value` logs to stdout for Render log inspection, and a global `Exception` handler logs unhandled errors without exposing stack traces to clients.
- `test_production_fixes.py` adds 5 automated tests verifying the production secret guard, custom challenge auth/404/401, unknown challenge ID rejection, `active_turn` hydration, and Impact Player validation.

---

## 8. Final Re-Audit Polish (Custom-Only Matches, Proxy IP Spoofing & Memoization)

- **Custom-only matches (`backend/app/services/match_service.py`):** If a user unselects all 20 default challenges in Step 2 and only keeps their custom challenges, `selected_challenge_ids` is `[]` while `custom_challenges` is non-empty. `create_match()` now checks `if not challenge_ids:` and only falls back to `DEFAULT_CHALLENGES` when `custom_challenges` is also empty.
- **Anti-spoofing client IP (`backend/app/core/rate_limit.py`):** `get_client_ip()` now checks `CF-Connecting-IP` first and otherwise uses the **rightmost** IP in `X-Forwarded-For` (`parts[-1]`), preventing attackers from spoofing the leftmost `X-Forwarded-For` entry to bypass rate limits.
- **Cache-first turn hydration (`backend/app/services/match_service.py`):** `_hydrate_active_turn()` checks `challenges_cache.get("predefined_challenges")` before querying MongoDB, saving an Atlas M0 read whenever a predefined challenge is active.
- **Memoized challenge list (`frontend/src/features/challenges/useChallenges.js`):** Separated `remoteChallenges` from `draftCustoms` and combined them via `useMemo()`, eliminating redundant `GET /api/v1/challenges` requests when adding a local draft custom challenge.
- **HTTP route tests (`backend/tests/test_production_fixes.py`):** Added FastAPI `TestClient` tests covering `POST /api/v1/matches` (including custom-only matches), `POST /api/v1/challenges` 401/201 auth enforcement, and `get_client_ip()`.
- **Configurable Rate-Limit Storage & Test Isolation (`backend/app/core/config.py`, `backend/app/core/rate_limit.py`, `backend/tests/conftest.py`):** Added `RATE_LIMIT_STORAGE_URI` (defaulting to `"memory://"` for free-tier `--workers 1`, configurable to Redis if scaling horizontally) and an `autouse` cache-clearing fixture in `conftest.py` so every test starts with clean in-memory caches.
