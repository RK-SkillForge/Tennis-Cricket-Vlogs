# Feature 06 (Hard): Live Event Log & Free-Tier Resilience

> **Difficulty:** Hard • **Prerequisites:** Features 03–05 (`event_logs[]`, `version` field, `core/cache.py`)

---

## 1. HLD & LLD Summary

- **Goal:** Keep spectators and players updated in real time (tosses, turns, swaps, impact uses, timestamps) while staying under MongoDB Atlas M0's **10 GB/7-day egress** and **512 MB storage** limits—and handling Render's **20–50 s cold starts** gracefully.
- **Data Flow:**
  - `usePollEvents.js` polls `GET /api/v1/matches/{match_id}/events?since_version=N` every `3–5 s`.
  - `event_service` checks `core/cache.py` `version` first: if `since_version == cached_version`, returns `{ changed: False, events: [] }` with **0 MongoDB reads**.
  - On cache miss or newer version, reads from MongoDB, caches `version` + `event_logs`, and returns new events.
- **LLD Rules:**
  - **TTL Cleanup:** `core/database.py` creates a MongoDB TTL index on `matches.created_at` (`expireAfterSeconds = 30–60 days`) so old matches never fill the 512 MB Atlas M0 quota.
  - **Tab Visibility:** Frontend pauses polling when `document.hidden` is true to save battery and free-tier requests.

---

## 2. Where to Write Code (Both Sides)

### Backend Side
| File | What to Implement |
| :--- | :--- |
| `backend/app/core/database.py` | Create TTL index on `matches.created_at` during startup lifespan. |
| `backend/app/core/cache.py` | Store `{ match_id: { "version": int, "event_logs": list } }` and invalidate/update on every write in `gameplay_service.py`. |
| `backend/app/schemas/match.py` | Add `EventLogItem` and `EventsResponse` (`changed`, `version`, `events`). |
| `backend/app/services/event_service.py` | Implement `get_match_events(match_id, since_version)` with 0-DB-read cache fast path. |
| `backend/app/api/v1/gameplay.py` | Expose `GET /api/v1/matches/{match_id}/events?since_version=0`. |
| `backend/tests/test_events_polling.py` | Verify `changed: False` when `since_version == current_version` and `changed: True` after a swap/turn. |

### Frontend Side
| File | What to Implement |
| :--- | :--- |
| `frontend/src/api/matchesApi.js` | Add `fetchMatchEvents(matchId, sinceVersion)`. |
| `frontend/src/utils/formatters.js` | Format UTC ISO timestamps into local readable match times. |
| `frontend/src/features/event-log/usePollEvents.js` | `3–5 s` polling hook using `since_version` + `visibilitychange` pause. |
| `frontend/src/features/event-log/EventTimeline.jsx` | PascalCase chronological timeline rendering toss, turn, swap, and impact badges. |
| `frontend/src/pages/EventLogPage.jsx` | PascalCase dedicated live spectator log page. |
| `frontend/src/components/LoadingBanner.jsx` | PascalCase banner showing *"Waking up match server..."* if a request takes >3 s (Render cold start). |

---

## 3. Which Way to Write Code (Step-by-Step Order)

1. **Backend TTL & Cache:** Add TTL index in `core/database.py` and version cache helpers in `core/cache.py`.
2. **Backend Service & Route:** Implement `event_service.py` and `GET /events` in `api/v1/gameplay.py`; ensure `gameplay_service.py` updates cache `version` on every mutation.
3. **Backend Tests:** Run `pytest tests/test_events_polling.py`.
4. **Frontend Polling & UI:** Add `fetchMatchEvents` (`matchesApi.js`), `formatters.js`, `usePollEvents.js`, `EventTimeline.jsx`, `LoadingBanner.jsx`, and `EventLogPage.jsx`.

---

## 4. Security, Edge Cases & Testing Checklist

- **Spectator Read-Only:** `GET /events` is public (no `X-Host-Token` needed) so any player with the match link can watch live.
- **Egress Check:** Confirm `changed: False` returns an empty `events: []` list and does not hit MongoDB when nothing changed.
