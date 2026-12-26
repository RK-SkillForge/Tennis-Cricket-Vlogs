# Feature 05 (Lifelines Swap & Impact Player) — Line-by-Line Code Explanation

> **Scope:** Explains every file implemented for **Feature 05 (Lifelines Swap & Impact Player)** across `backend/` and `frontend/`.

---

## Part A — Backend (`backend/`)

### 1. [backend/app/schemas/match.py](file:///d:/System%20Design/System%20Design%20-%20Practices/Tennis%20Cricket%20Challenges/backend/app/schemas/match.py)
- **`SwapRequest` & `SwapResponse`:** Validates `{ team, old_player_id, new_player_id }` and returns updated `lifelines_remaining`, `version`, and `timestamp`.
- **`ImpactRequest` & `ImpactResponse`:** Validates `{ team, impact_player_id, replaced_player_id }` and returns `{ status: "IMPACT_PLAYER_USED", impact_used: True, version }`.

### 2. [backend/app/services/gameplay_service.py](file:///d:/System%20Design/System%20Design%20-%20Practices/Tennis%20Cricket%20Challenges/backend/app/services/gameplay_service.py)
- **`swap_player_atomic`:**
  1. Rejects self-swap (`old_player_id == new_player_id` → `400 Bad Request`) and verifies `X-Host-Token`.
  2. Executes a single atomic `find_one_and_update` where `filter` requires `lifelines_remaining > 0`, `new_player_id in unplayed_ids`, and `active_turn.{team}_player_id == old_player_id`.
  3. Atomically decrements `lifelines_remaining`, pulls `new_player_id` from `unplayed_ids`, updates `active_turn` and `has_played` flags via `array_filters`, records `challenge_id` in `avoided_challenges.{old_player_id}`, pushes `LIFELINE_SWAP` to `event_logs`, and increments `version`.
  4. If `updated is None` (e.g., double-tap race or 0 lifelines), raises `409 Conflict`.
  5. Re-queues `old_player_id` via `$addToSet` in a follow-up update to avoid MongoDB's `$pull` + `$push` conflict on the same array path.
- **`use_impact_player_atomic`:**
  1. Atomically checks `impact_used == False` in `filter`, sets `impact_used = True`, pulls `replaced_player_id`, pushes `IMPACT_PLAYER_USED` to `event_logs`, and increments `version`.
  2. Raises `409 Conflict` if `impact_used` was already `True`.
  3. Adds `impact_player_id` to `unplayed_ids` via `$addToSet` and updates `match_version_cache`.

### 3. [backend/app/api/v1/gameplay.py](file:///d:/System%20Design/System%20Design%20-%20Practices/Tennis%20Cricket%20Challenges/backend/app/api/v1/gameplay.py)
- Exposes `POST /api/v1/matches/{match_id}/lifelines/swap` and `POST /api/v1/matches/{match_id}/impact-player` (both protected by `X-Host-Token`).

### 4. [test_lifelines.py](file:///d:/System%20Design/System%20Design%20-%20Practices/Tennis%20Cricket%20Challenges/backend/tests/test_lifelines.py) & [test_impact_player.py](file:///d:/System%20Design/System%20Design%20-%20Practices/Tennis%20Cricket%20Challenges/backend/tests/test_impact_player.py)
- **`test_lifelines.py`:** Tests every roster size `1–11` and verifies `12` players raises `400`.
- **`test_impact_player.py`:** Uses an async fake MongoDB collection to prove the first Impact Player call succeeds (`impact_used == True`) and a second call returns `409 Conflict`.

---

## Part B — Frontend (`frontend/`)

### 1. [matchesApi.js](file:///d:/System%20Design/System%20Design%20-%20Practices/Tennis%20Cricket%20Challenges/frontend/src/api/matchesApi.js) & [useLiveMatch.js](file:///d:/System%20Design/System%20Design%20-%20Practices/Tennis%20Cricket%20Challenges/frontend/src/features/live-match/useLiveMatch.js)
- Adds `swapPlayer` and `useImpactPlayer` API calls plus `triggerSwap` and `triggerImpactPlayer` handlers that refresh match state even on `409 Conflict`.

### 2. [LifelineSwapModal.jsx](file:///d:/System%20Design/System%20Design%20-%20Practices/Tennis%20Cricket%20Challenges/frontend/src/features/live-match/LifelineSwapModal.jsx) & [ImpactPlayerModal.jsx](file:///d:/System%20Design/System%20Design%20-%20Practices/Tennis%20Cricket%20Challenges/frontend/src/features/live-match/ImpactPlayerModal.jsx)
- **`LifelineSwapModal.jsx`:** Displays only eligible `unplayedPlayers` and disables submit while in-flight to prevent double-taps.
- **`ImpactPlayerModal.jsx`:** Lets the host pick the Impact Player and the unplayed player being replaced.

### 3. [LiveMatchPage.jsx](file:///d:/System%20Design/System%20Design%20-%20Practices/Tennis%20Cricket%20Challenges/frontend/src/pages/LiveMatchPage.jsx)
- Displays each team's remaining lifelines and disables `"Swap Player"` (when lifelines `== 0` or no unplayed players remain) and `"Impact Player"` (when `impact_used === true`).
