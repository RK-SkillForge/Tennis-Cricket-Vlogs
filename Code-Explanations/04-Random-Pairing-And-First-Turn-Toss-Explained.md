# Feature 04 (Random Pairing & First-Turn Toss) — Line-by-Line Code Explanation

> **Scope:** Explains every file implemented for **Feature 04 (Random Pairing & First-Turn Toss)** across `backend/` and `frontend/`.

---

## Part A — Backend (`backend/`)

### 1. [backend/app/schemas/match.py](file:///d:/System%20Design/System%20Design%20-%20Practices/Tennis%20Cricket%20Challenges/backend/app/schemas/match.py)
- **`TossResponse`:** Serializes `POST /api/v1/matches/{match_id}/toss` with `toss_winner`, `event="TOSS_COMPLETED"`, `version`, and UTC `timestamp`.
- **`TurnPlayerInfo`, `TurnChallengeInfo`, `TurnDetail`, `TurnResponse`:** Serializes `POST /api/v1/matches/{match_id}/turns/random` with both paired players, challenge metadata, `first_to_play`, `first_player`, and `version`.

### 2. [backend/app/services/gameplay_service.py](file:///d:/System%20Design/System%20Design%20-%20Practices/Tennis%20Cricket%20Challenges/backend/app/services/gameplay_service.py)
- **Lines 12–16 (`toss_first_player`):** Uses `secrets.choice(["team_a", "team_b"])` for a cryptographically unbiased 50/50 toss.
- **Lines 19–35 (`_pick_challenge_for_players`):** Pops the next challenge from `challenge_queue`; if empty, reshuffles `selected_challenge_ids`. Scans from the end to avoid any challenge in `avoided_set` when possible.
- **Lines 38–78 (`run_match_toss`):** Verifies `X-Host-Token`, records `toss_winner`, sets `status="LIVE"`, appends `TOSS_COMPLETED` to `event_logs`, increments `version`, and updates `match_version_cache`.
- **Lines 81–194 (`select_next_turn`):**
  1. Verifies `X-Host-Token` and checks that both teams have unplayed players (`409 Conflict` if empty).
  2. Picks 1 unplayed player from each team via `secrets.choice`, loads challenge metadata, and runs `toss_first_player`.
  3. Uses atomic `find_one_and_update` with `array_filters` (`$[pa]`, `$[pb]`) to mark `has_played=True`, pull both IDs from `unplayed_ids`, set `active_turn`, push `TURN_SELECTED` to `event_logs`, and increment `version`.
  4. Updates `match_version_cache` so polling clients receive the new event immediately.

### 3. [backend/app/api/v1/gameplay.py](file:///d:/System%20Design/System%20Design%20-%20Practices/Tennis%20Cricket%20Challenges/backend/app/api/v1/gameplay.py) & [router.py](file:///d:/System%20Design/System%20Design%20-%20Practices/Tennis%20Cricket%20Challenges/backend/app/api/v1/router.py)
- Exposes `POST /api/v1/matches/{match_id}/toss` and `POST /api/v1/matches/{match_id}/turns/random`, requiring the creator's `X-Host-Token` header.

### 4. [backend/tests/test_random_and_toss.py](file:///d:/System%20Design/System%20Design%20-%20Practices/Tennis%20Cricket%20Challenges/backend/tests/test_random_and_toss.py)
- Unit tests proving `toss_first_player` returns a valid team/player pair and `_pick_challenge_for_players` reshuffles when empty while skipping avoided challenges.

---

## Part B — Frontend (`frontend/`)

### 1. [frontend/src/api/matchesApi.js](file:///d:/System%20Design/System%20Design%20-%20Practices/Tennis%20Cricket%20Challenges/frontend/src/api/matchesApi.js)
- Adds `runToss(matchId, hostToken)` and `selectRandomTurn(matchId, hostToken)`, passing `X-Host-Token` through `apiRequest`.

### 2. [frontend/src/features/live-match/useLiveMatch.js](file:///d:/System%20Design/System%20Design%20-%20Practices/Tennis%20Cricket%20Challenges/frontend/src/features/live-match/useLiveMatch.js)
- Loads match state via `getMatch(matchId)`, checks `getHostToken(matchId)` to set `isHost`, and exposes `triggerToss` and `triggerNextTurn`.

### 3. [TossBanner.jsx](file:///d:/System%20Design/System%20Design%20-%20Practices/Tennis%20Cricket%20Challenges/frontend/src/features/live-match/TossBanner.jsx), [MatchupCard.jsx](file:///d:/System%20Design/System%20Design%20-%20Practices/Tennis%20Cricket%20Challenges/frontend/src/features/live-match/MatchupCard.jsx), and [LiveMatchPage.jsx](file:///d:/System%20Design/System%20Design%20-%20Practices/Tennis%20Cricket%20Challenges/frontend/src/pages/LiveMatchPage.jsx)
- **`TossBanner.jsx`:** Highlights the coin-toss winner when `toss_winner` is set.
- **`MatchupCard.jsx`:** Renders Team A vs Team B challengers, active challenge card, and `"First: <Player>"` badge.
- **`LiveMatchPage.jsx`:** Shows Spectator Read-Only notice when `!isHost`, or `"Run Coin Toss"` / `"Pick Next Turn"` controls when `isHost` is true.
