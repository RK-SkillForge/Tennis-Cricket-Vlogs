# Feature 03 (Medium): Team & Match Setup

> **Difficulty:** Medium • **Prerequisites:** Features 01 & 02 (`LIFELINE_RULES`, `TeamIconPicker`, `challenges`)

---

## 1. HLD & LLD Summary

- **Goal:** Let users set up Team A (Home) and Team B (Away) with custom names, built-in icons, `1–11` player rosters, an Impact Player designation, optional match scheduling, and auto-calculated Swap Lifelines—matching [UI/Match & Team Setup/screen.png](file:///d:/System%20Design/System%20Design%20-%20Practices/Tennis%20Cricket%20Challenges/UI/Match%20%26%20Team%20Setup/screen.png).
- **Data Flow:**
  - Drafts auto-save in browser `localStorage` (`utils/storage.js`).
  - Submit: `MatchSetupPage.jsx` → `POST /api/v1/matches` → `match_service` validates `1–11` players, calculates lifelines, generates `match_id` + `host_token`, inserts into `matches` collection → returns `201 Created` with `host_token` (saved in creator's `localStorage`).
- **LLD Rules:**
  - `1–11` players per team (`400 Bad Request` if `0` or `>11`).
  - Adding a player later via `POST /api/v1/matches/{match_id}/teams/{team_key}/players` recalculates `lifelines_total` & `lifelines_remaining` if `status == "SCHEDULED"`.
  - Write operations require `X-Host-Token` header; `GET /api/v1/matches/{match_id}` is public for spectators.

---

## 2. Where to Write Code (Both Sides)

### Backend Side
| File | What to Implement |
| :--- | :--- |
| `backend/app/core/security.py` | `generate_host_token()`, token hashing, and `verify_host_token` dependency (`401`/`403` on mismatch). |
| `backend/app/schemas/match.py` | `TeamSetup`, `MatchCreate`, `PlayerAdd`, `MatchResponse` with `1–11` player validators. |
| `backend/app/services/match_service.py` | `get_lifelines_count()`, `create_match()`, `get_match()`, `add_player_to_team()`. |
| `backend/app/api/v1/matches.py` | `POST /api/v1/matches`, `GET /api/v1/matches/{match_id}`, `POST .../players`. |

### Frontend Side
| File | What to Implement |
| :--- | :--- |
| `frontend/src/utils/storage.js` | Helpers to save/load match setup drafts and `host_token` by `match_id` in `localStorage`. |
| `frontend/src/api/matchesApi.js` | `createMatch(payload)`, `getMatch(matchId)`, `addPlayer(matchId, teamKey, payload)`. |
| `frontend/src/features/match-setup/useMatchDraft.js` | Hook managing Team A/B state, live lifeline count preview, and `localStorage` auto-save. |
| `frontend/src/features/match-setup/TeamSetupCard.jsx` | PascalCase card for Team Name, `TeamIconPicker`, and `X Players • Y Swap Lifelines` badge. |
| `frontend/src/features/match-setup/PlayerRosterList.jsx` | PascalCase roster list (`1–11`), `+ Add` button, `Impact` toggle pill, and `X` remove button. |
| `frontend/src/features/match-setup/ScheduleMatchDrawer.jsx` | PascalCase collapsible drawer for optional `scheduled_at` date/time. |
| `frontend/src/pages/MatchSetupPage.jsx` | PascalCase Step 1 page combining Team A & Team B cards, schedule drawer, and sticky `Next: Select Challenges →` CTA. |

---

## 3. Which Way to Write Code (Step-by-Step Order)

1. **Backend Security & Schemas:** Implement `host_token` helpers in `core/security.py` and `MatchCreate` / `PlayerAdd` in `schemas/match.py`.
2. **Backend Service & Routes:** Implement `match_service.py` and `api/v1/matches.py`; test creating and fetching a match in `/docs`.
3. **Frontend Storage & API:** Build `utils/storage.js` and `api/matchesApi.js`.
4. **Frontend Hook & Components:** Build `useMatchDraft.js`, then `PlayerRosterList.jsx`, `TeamSetupCard.jsx`, and `ScheduleMatchDrawer.jsx`.
5. **Frontend Page:** Assemble `MatchSetupPage.jsx` matching the mobile-first Stitch UI mockup.

---

## 4. Security, Edge Cases & Testing Checklist

- **Spectator Protection:** Verify `POST .../players` rejects requests missing a valid `X-Host-Token` (`401`/`403`).
- **Boundary Checks:** Test `0` players (`400`), `1–2` (`0` lifelines), `3` (`1` lifeline), `4–5` (`2`), `6–11` (`3`), and `12` (`400`).
