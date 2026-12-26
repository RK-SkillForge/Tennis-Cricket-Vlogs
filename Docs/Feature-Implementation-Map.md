# Feature-to-File Implementation Map (Easy → Hard)

> **Purpose:** Shows **which exact scaffolded files** implement each feature, and **what code/logic** belongs in each file—so you can build the app feature-by-feature without guessing where code goes.  
> **Note:** All `frontend/` and `backend/` files are currently empty scaffolds ready for implementation.

---

## Shared Foundation (Build First)

| Layer | File Path | What Code Goes Here |
| :--- | :--- | :--- |
| **Backend** | `backend/requirements.txt` | Pin `fastapi`, `uvicorn[standard]`, `motor` (or `pymongo`), `pydantic-settings`, `slowapi`, `cachetools`, `pytest`, `httpx`. |
| **Backend** | `backend/app/core/config.py` | `Settings(BaseSettings)` loading `MONGODB_URI`, `CORS_ORIGINS`, `ENVIRONMENT`, `HOST_TOKEN_SECRET`. |
| **Backend** | `backend/app/core/database.py` | MongoDB client init, collection handles (`matches`, `challenges`, `app_config`), startup indexes + TTL index on `matches.created_at`. |
| **Backend** | `backend/app/core/cache.py` | In-memory `TTLCache` for `app_config`, 20 default challenges, and `{match_id: version}` fast-path polling. |
| **Backend** | `backend/app/core/security.py` | `generate_host_token()`, token hashing, and `verify_host_token` FastAPI `Depends` checking `X-Host-Token`. |
| **Backend** | `backend/app/main.py` | FastAPI app factory, `lifespan` (DB connect, seed config/challenges, create indexes), `CORSMiddleware`, `slowapi` limiter, `/health` route. |
| **Backend** | `backend/app/api/v1/router.py` | Mounts `config`, `challenges`, `matches`, and `gameplay` routers under `/api/v1`. |
| **Frontend** | `frontend/src/api/client.js` | Shared `fetch` wrapper reading `VITE_API_BASE_URL`, attaching `X-Host-Token` from `localStorage`, and normalizing `400`/`404`/`409`/`429` errors. |
| **Frontend** | `frontend/src/components/Button.jsx`, `Modal.jsx`, `Navbar.jsx` | Mobile-first reusable UI primitives (44px+ tap targets). |
| **Frontend** | `frontend/src/App.jsx` & `frontend/src/main.jsx` | React router setup connecting `MatchSetupPage`, `ChallengesPage`, `LiveMatchPage`, `EventLogPage`, and `NotFoundPage`. |

---

## Feature 01 (Easy): Platform Config & Community

- **Backend:**
  - `backend/app/data/default_config.py`: `LIFELINE_RULES`, 6 built-in `team_icons`, default `upi_id`, `whatsapp_url`, `social_links`.
  - `backend/app/schemas/config.py`: `ConfigResponse`, `LifelineRule`, `TeamIcon` Pydantic models.
  - `backend/app/services/config_service.py`: Seed `global_config` if missing; read from `core/cache.py` first, fallback to MongoDB `app_config`.
  - `backend/app/api/v1/config.py`: `GET /api/v1/config` route.
- **Frontend:**
  - `frontend/public/icons/*.svg`: Static SVG icon files (`fire`, `thunder`, `crown`, `cricket`, `shield`, `trophy`).
  - `frontend/src/api/configApi.js`: `fetchPlatformConfig()` calling `GET /api/v1/config`.
  - `frontend/src/components/TeamIconPicker.jsx`: Renders the 6 selectable team icon buttons.
  - `frontend/src/components/UpiSupportCard.jsx`: Renders UPI ID/QR copy action + WhatsApp/social links.

---

## Feature 02 (Easy–Medium): Challenges Catalog & Custom Challenges

- **Backend:**
  - `backend/app/data/default_challenges.py`: The 20 built-in challenges across 6 categories (`Batting`, `Bowling`, `Power`, `Fielding`, `Fun`, `Team`) with `difficulty`.
  - `backend/app/schemas/challenge.py`: `ChallengeCreate`, `ChallengeResponse`.
  - `backend/app/services/challenge_service.py`: Seed 20 defaults on startup; query/filter by `category`, `difficulty`, and `match_id`; insert custom challenges.
  - `backend/app/api/v1/challenges.py`: `GET /api/v1/challenges` and `POST /api/v1/challenges` (rate-limited).
- **Frontend:**
  - `frontend/src/api/challengesApi.js`: `fetchChallenges(params)` and `createCustomChallenge(payload)`.
  - `frontend/src/pages/ChallengesPage.jsx`: Step 2 screen for selecting/filtering match challenges.
  - `frontend/src/features/challenges/ChallengeFilterBar.jsx`: Category & difficulty filter chips.
  - `frontend/src/features/challenges/ChallengeCard.jsx`: Selectable challenge card with badge.
  - `frontend/src/features/challenges/CustomChallengeModal.jsx`: Form modal to add a custom challenge.
  - `frontend/src/features/challenges/useChallenges.js`: Hook managing selected challenge IDs and filters.

---

## Feature 03 (Medium): Team & Match Setup

- **Backend:**
  - `backend/app/schemas/match.py`: `MatchCreate`, `TeamSetup`, `PlayerAdd`, `MatchResponse` (enforcing `1–11` players).
  - `backend/app/services/match_service.py`: `get_lifelines_count(player_count)` using `LIFELINE_RULES`, create/schedule match document, generate `host_token`, add player & recalculate lifelines if `SCHEDULED`.
  - `backend/app/api/v1/matches.py`: `POST /api/v1/matches`, `GET /api/v1/matches/{match_id}`, `POST /api/v1/matches/{match_id}/teams/{team_key}/players`.
- **Frontend:**
  - `frontend/src/utils/storage.js`: Save/load in-progress setup drafts and `host_token` per `match_id` in `localStorage`.
  - `frontend/src/api/matchesApi.js`: `createMatch()`, `getMatch(id)`, `addPlayer(id, teamKey, payload)`.
  - `frontend/src/pages/MatchSetupPage.jsx`: Step 1 screen matching [UI/Match & Team Setup/screen.png](file:///d:/System%20Design/System%20Design%20-%20Practices/Tennis%20Cricket%20Challenges/UI/Match%20%26%20Team%20Setup/screen.png).
  - `frontend/src/features/match-setup/TeamSetupCard.jsx`: Team Name, `TeamIconPicker`, live `X Players • Y Swap Lifelines` badge.
  - `frontend/src/features/match-setup/PlayerRosterList.jsx`: `1–11` player input, `+ Add`, `Impact` toggle pill, remove button.
  - `frontend/src/features/match-setup/ScheduleMatchDrawer.jsx`: Optional date/time scheduler.
  - `frontend/src/features/match-setup/useMatchDraft.js`: Auto-saves/restores drafts via `storage.js`.

---

## Feature 04 (Medium–Hard): Random Pairing & First-Turn Toss

- **Backend:**
  - `backend/app/services/gameplay_service.py`: Pre-shuffled queues (`random.shuffle`), `secrets.choice` 50/50 toss, reshuffle `challenge_queue` if exhausted, `avoided_challenges` filtering, increment `version`.
  - `backend/app/api/v1/gameplay.py`: `POST /api/v1/matches/{match_id}/toss` and `POST /api/v1/matches/{match_id}/turns/random` (protected by `X-Host-Token`).
  - `backend/tests/test_random_and_toss.py`: Verify zero player repeats and valid toss results.
- **Frontend:**
  - `frontend/src/pages/LiveMatchPage.jsx`: Main live match control & spectator view.
  - `frontend/src/features/live-match/MatchupCard.jsx`: Displays Team A player vs Team B player + active challenge.
  - `frontend/src/features/live-match/TossBanner.jsx`: Displays first-turn toss result.
  - `frontend/src/features/live-match/useLiveMatch.js`: Orchestrates toss, next turn, swap, and impact actions.

---

## Feature 05 (Hard): Lifelines Swap & Impact Player

- **Backend:**
  - `backend/app/services/gameplay_service.py`: Atomic `find_one_and_update` for lifeline swap (`lifelines_remaining > 0`, `unplayed_ids` check, `deque`/re-queue + `avoided_challenges` update) and Impact Player (`impact_used == False`), returning `409 Conflict` on race/rule violation.
  - `backend/app/api/v1/gameplay.py`: `POST /lifelines/swap` and `POST /impact-player`.
  - `backend/tests/test_lifelines.py` & `backend/tests/test_impact_player.py`: Test boundary counts (`1–11`), concurrent/double-tap `409`, and single Impact Player rule.
- **Frontend:**
  - `frontend/src/features/live-match/LifelineSwapModal.jsx`: Select unplayed teammate to swap in (disabled if 0 lifelines or 0 unplayed players).
  - `frontend/src/features/live-match/ImpactPlayerModal.jsx`: One-time Impact Player substitution modal.

---

## Feature 06 (Hard): Live Event Log & Resilience

- **Backend:**
  - `backend/app/services/event_service.py`: Checks `core/cache.py` `version` first (0 DB reads on cache hit); returns new `event_logs` slice on mismatch.
  - `backend/app/api/v1/gameplay.py`: `GET /api/v1/matches/{match_id}/events?since_version=N`.
  - `backend/tests/test_events_polling.py`: Verify `changed: False` on matching version and `changed: True` after mutations.
- **Frontend:**
  - `frontend/src/pages/EventLogPage.jsx`: Dedicated chronological match audit log view.
  - `frontend/src/features/event-log/EventTimeline.jsx`: Renders tosses, turns, swaps, impact uses, and timestamps.
  - `frontend/src/features/event-log/usePollEvents.js`: 3–5 s polling hook with `since_version` and tab-visibility pause.
  - `frontend/src/components/LoadingBanner.jsx`: Friendly *"Waking up match server..."* banner for Render cold starts.
