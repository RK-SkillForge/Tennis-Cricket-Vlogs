# Feature 03 (Team & Match Setup) — Line-by-Line Code Explanation

> **Scope:** Explains every file implemented for **Feature 03 (Team & Match Setup)** across `backend/` and `frontend/`.

---

## Part A — Backend (`backend/`)

### 1. [backend/app/core/security.py](file:///d:/System%20Design/System%20Design%20-%20Practices/Tennis%20Cricket%20Challenges/backend/app/core/security.py)
- **Lines 8–10 (`generate_host_token`):** Uses `secrets.token_urlsafe(24)` to create a 192-bit unguessable token for the match creator.
- **Lines 13–16 (`hash_host_token`):** Computes an HMAC-SHA256 digest using `HOST_TOKEN_SECRET` so MongoDB never stores raw tokens.
- **Lines 19–32 (`verify_host_token`):** Rejects missing `X-Host-Token` (`401`) or mismatched tokens (`403`) using `hmac.compare_digest` (constant-time comparison preventing timing attacks).

### 2. [backend/app/schemas/match.py](file:///d:/System%20Design/System%20Design%20-%20Practices/Tennis%20Cricket%20Challenges/backend/app/schemas/match.py)
- **Lines 8–24 (`PlayerSetup`, `TeamSetup`):** Enforces `1–11` players per team via Pydantic `Field(min_length=1, max_length=11)` and `@field_validator`.
- **Lines 27–33 (`MatchCreate`):** Accepts `status` (`SCHEDULED` or `LIVE`), optional `scheduled_at`, both teams, and optional `selected_challenge_ids`.
- **Lines 36–63 (`PlayerAdd`, `TeamSummary`, `MatchCreatedResponse`, `PlayerAddResponse`):** Clean API contracts, returning `host_token` once upon creation.

### 3. [backend/app/services/match_service.py](file:///d:/System%20Design/System%20Design%20-%20Practices/Tennis%20Cricket%20Challenges/backend/app/services/match_service.py)
- **Lines 14–22 (`get_lifelines_count`):** Looks up `LIFELINE_RULES` (`6–11→3`, `4–5→2`, `3→1`, `1–2→0`) and raises `400 Bad Request` outside `1–11`.
- **Lines 25–58 (`_build_team_doc`):** Assigns player IDs (`a1..a11`, `b1..b11`), populates `unplayed_ids`, tracks `impact_player_id`, and calculates initial `lifelines_total` and `lifelines_remaining`.
- **Lines 61–111 (`create_match`):** Generates `match_id` and `host_token`, defaults to all 20 challenges if none provided, shuffles `challenge_queue` once (`O(n)`), inserts the match document, warms `match_version_cache`, and returns `MatchCreatedResponse`.
- **Lines 114–123 (`get_match`):** Fetches match state with projection `{"host_token_hash": 0}` so the secret hash is never leaked to spectators.
- **Lines 126–179 (`add_player_to_team`):** Verifies `X-Host-Token`, blocks `>= 11` players (`400`), appends the new player atomically via `find_one_and_update`, recalculates lifelines if `status == "SCHEDULED"`, increments `version`, and updates `match_version_cache`.

### 4. [backend/app/api/v1/matches.py](file:///d:/System%20Design/System%20Design%20-%20Practices/Tennis%20Cricket%20Challenges/backend/app/api/v1/matches.py) & [router.py](file:///d:/System%20Design/System%20Design%20-%20Practices/Tennis%20Cricket%20Challenges/backend/app/api/v1/router.py)
- Exposes `POST /api/v1/matches` (`201`), `GET /api/v1/matches/{match_id}` (`200`/`404`), and `POST /api/v1/matches/{match_id}/teams/{team_key}/players` (`201` with `X-Host-Token` header).

---

## Part B — Frontend (`frontend/`)

### 1. [frontend/src/utils/storage.js](file:///d:/System%20Design/System%20Design%20-%20Practices/Tennis%20Cricket%20Challenges/frontend/src/utils/storage.js)
- Safe `try/catch` wrappers around `window.localStorage` for `saveMatchDraft`, `loadMatchDraft`, `clearMatchDraft`, `saveHostToken`, and `getHostToken`.

### 2. [frontend/src/api/matchesApi.js](file:///d:/System%20Design/System%20Design%20-%20Practices/Tennis%20Cricket%20Challenges/frontend/src/api/matchesApi.js)
- Implements `createMatch`, `getMatch`, and `addPlayer` (forwarding `hostToken` to `apiRequest` so `X-Host-Token` is attached).

### 3. [frontend/src/features/match-setup/useMatchDraft.js](file:///d:/System%20Design/System%20Design%20-%20Practices/Tennis%20Cricket%20Challenges/frontend/src/features/match-setup/useMatchDraft.js)
- Initializes Team A (`Street Kings`), Team B (`Gully Warriors`), and `scheduledAt` from `localStorage`, auto-saves on every change via `useEffect`, and exports `calculateLifelines(playerCount)` matching the backend rules.

### 4. [PlayerRosterList.jsx](file:///d:/System%20Design/System%20Design%20-%20Practices/Tennis%20Cricket%20Challenges/frontend/src/features/match-setup/PlayerRosterList.jsx), [TeamSetupCard.jsx](file:///d:/System%20Design/System%20Design%20-%20Practices/Tennis%20Cricket%20Challenges/frontend/src/features/match-setup/TeamSetupCard.jsx), [ScheduleMatchDrawer.jsx](file:///d:/System%20Design/System%20Design%20-%20Practices/Tennis%20Cricket%20Challenges/frontend/src/features/match-setup/ScheduleMatchDrawer.jsx)
- **`PlayerRosterList.jsx`:** Enforces `1–11` cap, lets users add players, toggle 1 `Impact` player per team, and remove players.
- **`TeamSetupCard.jsx`:** Displays team header, live `X Players • Y Swap Lifelines` badge, team name input, `TeamIconPicker`, and `PlayerRosterList`.
- **`ScheduleMatchDrawer.jsx`:** Collapsible `datetime-local` input for optional pre-match scheduling.

### 5. [MatchSetupPage.jsx](file:///d:/System%20Design/System%20Design%20-%20Practices/Tennis%20Cricket%20Challenges/frontend/src/pages/MatchSetupPage.jsx) & [App.jsx](file:///d:/System%20Design/System%20Design%20-%20Practices/Tennis%20Cricket%20Challenges/frontend/src/App.jsx)
- **`MatchSetupPage.jsx`:** Step 1 screen matching the Stitch UI mockup, enabling `Next: Select Challenges →` once both teams have names and `>= 1` player.
- **`App.jsx`:** Connects Step 1 (`MatchSetupPage`) → Step 2 (`ChallengesPage`) → `createMatch()`, saves `host_token` to `localStorage`, and clears the draft.
