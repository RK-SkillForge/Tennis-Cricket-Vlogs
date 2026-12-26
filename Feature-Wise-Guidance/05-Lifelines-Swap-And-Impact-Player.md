# Feature 05 (Hard): Lifelines Swap & Impact Player

> **Difficulty:** Hard • **Prerequisites:** Feature 04 (`active_turn` + `unplayed_ids` + `X-Host-Token`)

---

## 1. HLD & LLD Summary

- **Goal:** Allow a team to spend 1 swap lifeline to replace their active player with an unplayed teammate, or use their single Impact Player substitution—with **zero double-tap race conditions**.
- **Data Flow:**
  - `LifelineSwapModal.jsx` / `ImpactPlayerModal.jsx` → `POST /lifelines/swap` or `POST /impact-player` → `gameplay_service` executes a **single atomic MongoDB `find_one_and_update`** → updates `version` in `core/cache.py` → returns `200 OK` (or `409 Conflict` if preconditions fail).
- **LLD Rules (Atomic Consistency):**
  - **Lifeline Swap Preconditions:** `lifelines_remaining > 0` AND `new_player_id in unplayed_ids` AND `active_turn.{team}_player_id == old_player_id`.
  - **Swapped-Out Player Fate:** Re-queue `old_player_id` (via `deque` / append) and record `active_challenge_id` in `avoided_challenges[old_player_id]`.
  - **Impact Player Preconditions:** `{team}.impact_used == False` (strictly 1 per team per match).

---

## 2. Where to Write Code (Both Sides)

### Backend Side
| File | What to Implement |
| :--- | :--- |
| `backend/app/schemas/match.py` | Add `SwapRequest`, `SwapResponse`, `ImpactRequest`, `ImpactResponse`. |
| `backend/app/services/gameplay_service.py` | Implement `swap_player_atomic()` and `use_impact_player_atomic()` using `find_one_and_update` + `$inc`, `$pull`, `$set`, `$push`. |
| `backend/app/api/v1/gameplay.py` | Expose `POST /api/v1/matches/{match_id}/lifelines/swap` and `POST /api/v1/matches/{match_id}/impact-player` (returning `409 Conflict` on failure). |
| `backend/tests/test_lifelines.py` | Test valid swap, `0` lifelines `409`, already-played replacement `409`, and simulated double-tap `409`. |
| `backend/tests/test_impact_player.py` | Test 1st Impact Player succeeds (`200`), 2nd attempt fails (`409`). |

### Frontend Side
| File | What to Implement |
| :--- | :--- |
| `frontend/src/api/matchesApi.js` | Add `swapPlayer(matchId, payload)` and `useImpactPlayer(matchId, payload)`. |
| `frontend/src/features/live-match/LifelineSwapModal.jsx` | PascalCase modal listing only eligible `unplayed_ids` (disabled if `lifelines_remaining === 0` or no unplayed teammates). |
| `frontend/src/features/live-match/ImpactPlayerModal.jsx` | PascalCase modal for one-time Impact Player substitution (disabled once `impact_used === true`). |
| `frontend/src/pages/LiveMatchPage.jsx` | Wire Swap and Impact buttons to modals and handle `409 Conflict` gracefully by refreshing match state. |

---

## 3. Which Way to Write Code (Step-by-Step Order)

1. **Backend Schemas:** Add `SwapRequest`/`Response` and `ImpactRequest`/`Response` to `schemas/match.py`.
2. **Backend Atomic Service:** Write `swap_player_atomic()` and `use_impact_player_atomic()` in `gameplay_service.py`—never read-then-write in Python; put all checks inside MongoDB's `filter`.
3. **Backend Routes & Tests:** Add routes in `api/v1/gameplay.py`, then run `pytest tests/test_lifelines.py tests/test_impact_player.py`.
4. **Frontend API & Modals:** Add API calls in `matchesApi.js`, build `LifelineSwapModal.jsx` and `ImpactPlayerModal.jsx`, and connect them in `LiveMatchPage.jsx`.

---

## 4. Security, Edge Cases & Testing Checklist

- **Double-Tap Protection:** Disable the submit button while the request is in-flight on the frontend, AND enforce atomic `find_one_and_update` on the backend.
- **No Unplayed Players:** Both UI and backend must block a swap if `unplayed_ids` is empty.
