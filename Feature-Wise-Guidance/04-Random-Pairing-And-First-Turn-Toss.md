# Feature 04 (Medium–Hard): Random Pairing & First-Turn Toss

> **Difficulty:** Medium–Hard • **Prerequisites:** Feature 03 (`matches` collection + `X-Host-Token`)

---

## 1. HLD & LLD Summary

- **Goal:** Randomly pair 1 unplayed player from Team A, 1 unplayed player from Team B, and 1 challenge without repeats, then run a cryptographically unbiased 50/50 toss (`secrets.choice`) to decide who plays first.
- **Data Flow:**
  - `LiveMatchPage.jsx` → `POST /api/v1/matches/{match_id}/toss` (optional match-start toss) or `POST /api/v1/matches/{match_id}/turns/random` (next matchup + first-turn toss).
  - `gameplay_service` pops from pre-shuffled queues (`O(1)`), runs `secrets.choice(["team_a", "team_b"])`, updates `active_turn`, appends `TURN_SELECTED` to `event_logs`, increments `version`, and updates `core/cache.py`.
- **LLD Rules:**
  - If `challenge_queue` is empty before players finish, reshuffle `selected_challenge_ids`.
  - Respect `avoided_challenges` so a player who previously swapped out of Challenge X is not paired with Challenge X again if avoidable.
  - Transition match `status` from `"SCHEDULED"` → `"LIVE"` on first turn/toss.

---

## 2. Where to Write Code (Both Sides)

### Backend Side
| File | What to Implement |
| :--- | :--- |
| `backend/app/schemas/match.py` | Add `TossResponse` and `TurnResponse` schemas. |
| `backend/app/services/gameplay_service.py` | Implement `run_match_toss()`, `select_next_turn()` (`random.shuffle` pre-shuffled queues, `secrets.choice` toss, `avoided_challenges` check, `version` bump). |
| `backend/app/api/v1/gameplay.py` | Expose `POST /api/v1/matches/{match_id}/toss` and `POST /api/v1/matches/{match_id}/turns/random` (require `X-Host-Token`). |
| `backend/tests/test_random_and_toss.py` | Test zero duplicate players across full 11-player match, challenge reshuffle, and valid toss output. |

### Frontend Side
| File | What to Implement |
| :--- | :--- |
| `frontend/src/api/matchesApi.js` | Add `runToss(matchId)` and `selectRandomTurn(matchId)`. |
| `frontend/src/features/live-match/useLiveMatch.js` | Hook managing active matchup, toss banner state, and host-only action buttons. |
| `frontend/src/features/live-match/TossBanner.jsx` | PascalCase component displaying the coin toss winner (`team_a` vs `team_b`). |
| `frontend/src/features/live-match/MatchupCard.jsx` | PascalCase card showing Team A player vs Team B player, active challenge, and "Plays First" badge. |
| `frontend/src/pages/LiveMatchPage.jsx` | PascalCase page hosting `TossBanner`, `MatchupCard`, "Next Turn" button, and spectator read-only mode. |

---

## 3. Which Way to Write Code (Step-by-Step Order)

1. **Backend Schemas:** Add `TossResponse` & `TurnResponse` to `schemas/match.py`.
2. **Backend Service:** Implement `run_match_toss()` and `select_next_turn()` in `gameplay_service.py` (update `core/cache.py` version on write).
3. **Backend Route & Tests:** Wire `POST /toss` and `POST /turns/random` in `api/v1/gameplay.py`, then run `pytest tests/test_random_and_toss.py`.
4. **Frontend API & Hook:** Add `runToss` / `selectRandomTurn` to `matchesApi.js` and `useLiveMatch.js`.
5. **Frontend UI:** Build `TossBanner.jsx`, `MatchupCard.jsx`, and wire them into `LiveMatchPage.jsx`.

---

## 4. Security, Edge Cases & Testing Checklist

- **Unbiased Toss:** Always use Python's `secrets.choice` (not `random.choice`) for the coin toss.
- **Exhausted Players:** When `unplayed_ids` is empty for either team, return `409 Conflict` (or mark match `COMPLETED`) instead of crashing.
