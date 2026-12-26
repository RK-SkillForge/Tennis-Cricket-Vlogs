# Feature 06 (Live Event Log & Resilience) — Line-by-Line Code Explanation

> **Scope:** Explains every file implemented for **Feature 06 (Live Event Log & Free-Tier Resilience)** across `backend/` and `frontend/`.

---

## Part A — Backend (`backend/`)

### 1. [backend/app/schemas/match.py](file:///d:/System%20Design/System%20Design%20-%20Practices/Tennis%20Cricket%20Challenges/backend/app/schemas/match.py)
- **`EventLogItem`:** Defines each chronological event (`event`, `team`, `first_to_play`, `swapped_out`, `swapped_in`, `challenge_id`, `lifelines_left`, `timestamp`).
- **`EventsResponse`:** Returns `{ changed: bool, version: int, events: list[EventLogItem] }`.

### 2. [backend/app/services/event_service.py](file:///d:/System%20Design/System%20Design%20-%20Practices/Tennis%20Cricket%20Challenges/backend/app/services/event_service.py)
- **Lines 13–21 (0-DB-Read Fast Path):** Checks `match_version_cache.get(match_id)`. If `cached["version"] == since_version`, immediately returns `{"changed": False, "version": since_version, "events": []}` without querying MongoDB.
- **Lines 23–45 (Cache Miss Fallback):** Queries MongoDB with projection `{"version": 1, "event_logs": 1}`, raises `404` if missing, populates `match_version_cache`, and returns `changed: True` if newer events exist.

### 3. [backend/app/api/v1/gameplay.py](file:///d:/System%20Design/System%20Design%20-%20Practices/Tennis%20Cricket%20Challenges/backend/app/api/v1/gameplay.py)
- **`get_live_match_events`:** Exposes public `GET /api/v1/matches/{match_id}/events?since_version=0` (no `X-Host-Token` required so spectators can poll live).

### 4. [backend/tests/test_events_polling.py](file:///d:/System%20Design/System%20Design%20-%20Practices/Tennis%20Cricket%20Challenges/backend/tests/test_events_polling.py)
- Passes an `_ExplodingDB` stub that fails the test if MongoDB is touched, proving `since_version == cached["version"]` performs **0 database reads**.

---

## Part B — Frontend (`frontend/`)

### 1. [matchesApi.js](file:///d:/System%20Design/System%20Design%20-%20Practices/Tennis%20Cricket%20Challenges/frontend/src/api/matchesApi.js) & [formatters.js](file:///d:/System%20Design/System%20Design%20-%20Practices/Tennis%20Cricket%20Challenges/frontend/src/utils/formatters.js)
- **`fetchMatchEvents(matchId, sinceVersion)`:** Calls `GET /api/v1/matches/{matchId}/events?since_version=...`.
- **`formatEventTime` & `formatEventLabel`:** Formats UTC ISO timestamps into local time and maps event codes to readable labels.

### 2. [usePollEvents.js](file:///d:/System%20Design/System%20Design%20-%20Practices/Tennis%20Cricket%20Challenges/frontend/src/features/event-log/usePollEvents.js)
- Polls every `4000 ms` using a `versionRef` (avoiding interval teardown on every version bump), skips polling while `document.hidden` is true, and immediately polls when the tab becomes visible again.

### 3. [EventTimeline.jsx](file:///d:/System%20Design/System%20Design%20-%20Practices/Tennis%20Cricket%20Challenges/frontend/src/features/event-log/EventTimeline.jsx), [EventLogPage.jsx](file:///d:/System%20Design/System%20Design%20-%20Practices/Tennis%20Cricket%20Challenges/frontend/src/pages/EventLogPage.jsx), [LoadingBanner.jsx](file:///d:/System%20Design/System%20Design%20-%20Practices/Tennis%20Cricket%20Challenges/frontend/src/components/LoadingBanner.jsx), [NotFoundPage.jsx](file:///d:/System%20Design/System%20Design%20-%20Practices/Tennis%20Cricket%20Challenges/frontend/src/pages/NotFoundPage.jsx), and [App.jsx](file:///d:/System%20Design/System%20Design%20-%20Practices/Tennis%20Cricket%20Challenges/frontend/src/App.jsx)
- **`EventTimeline.jsx`:** Renders newest events first with team, swap, challenge, lifeline, and timestamp details.
- **`EventLogPage.jsx`:** Dedicated live spectator log page showing sync version.
- **`LoadingBanner.jsx` + `App.jsx`:** Shows *"Waking up match server (free tier cold start)..."* if the initial `/config` call takes longer than `3000 ms`.
