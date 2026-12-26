# Feature 02 (Challenges Catalog & Custom) — Line-by-Line Code Explanation

> **Scope:** Explains every file implemented for **Feature 02 (Challenges Catalog & Custom Challenges)** across `backend/` and `frontend/`.

---

## Part A — Backend (`backend/`)

### 1. [backend/app/data/default_challenges.py](file:///d:/System%20Design/System%20Design%20-%20Practices/Tennis%20Cricket%20Challenges/backend/app/data/default_challenges.py)
- **Lines 4–25 (`DEFAULT_CHALLENGES`):** Defines all 20 built-in challenges across the 6 HLD categories (`Batting`, `Bowling`, `Power`, `Fielding`, `Fun`, `Team`) with `difficulty` (`EASY`/`MEDIUM`/`HARD`), `is_default: True`, `type: "PREDEFINED"`, and `match_id: None`.
- **Lines 28–31 (`get_seed_challenges`):** Stamps each challenge with a UTC `created_at` timestamp at seed time without mutating the base `DEFAULT_CHALLENGES` list.

### 2. [backend/app/schemas/challenge.py](file:///d:/System%20Design/System%20Design%20-%20Practices/Tennis%20Cricket%20Challenges/backend/app/schemas/challenge.py)
- **Lines 4–6 (`ChallengeCategory`, `ChallengeDifficulty`, `ChallengeType`):** Strict `Literal` enums ensuring only valid categories, difficulties, and types enter or leave the API.
- **Lines 9–16 (`ChallengeCreate`):** Validates `POST /api/v1/challenges` inputs (`name` 2–80 chars, `example` 2–200 chars, `match_id` required).
- **Lines 19–34 (`ChallengeResponse`, `ChallengesListResponse`):** Serializes MongoDB documents cleanly into `{ id, category, name, example, difficulty, is_default, type, match_id }`.

### 3. [backend/app/services/challenge_service.py](file:///d:/System%20Design/System%20Design%20-%20Practices/Tennis%20Cricket%20Challenges/backend/app/services/challenge_service.py)
- **Lines 12–23 (`_to_response_dict`):** Converts MongoDB's `_id` into `id` for API responses.
- **Lines 26–37 (`seed_default_challenges`):** Checks if `PREDEFINED` challenges exist; if empty, inserts all 20 via `insert_many` and caches them in `challenges_cache["predefined_challenges"]`.
- **Lines 40–65 (`list_challenges`):**
  1. Reads the 20 predefined challenges from `challenges_cache` (0 DB reads on cache hit).
  2. If `match_id` is passed, queries `type == "CUSTOM"` for that `match_id` using the compound index `{ type, category, difficulty, match_id }`.
  3. Applies optional `category` and `difficulty` filters and returns the combined list.
- **Lines 68–84 (`create_custom_challenge`):** Generates a unique `c_custom_<hex>` `_id`, strips whitespace, sets `is_default=False` and `type="CUSTOM"`, inserts into MongoDB, and returns the normalized dictionary.

### 4. [backend/app/api/v1/challenges.py](file:///d:/System%20Design/System%20Design%20-%20Practices/Tennis%20Cricket%20Challenges/backend/app/api/v1/challenges.py), [router.py](file:///d:/System%20Design/System%20Design%20-%20Practices/Tennis%20Cricket%20Challenges/backend/app/api/v1/router.py), and [main.py](file:///d:/System%20Design/System%20Design%20-%20Practices/Tennis%20Cricket%20Challenges/backend/app/main.py)
- **`challenges.py` Lines 18–32 (`get_challenges`):** Exposes `GET /api/v1/challenges` with optional `match_id`, `category`, and `difficulty` query parameters.
- **`challenges.py` Lines 35–46 (`post_custom_challenge`):** Exposes `POST /api/v1/challenges` returning `201 Created`, protected by `SlowAPIMiddleware` rate limiting.
- **`router.py` & `main.py`:** Mounts `challenges.router` under `/api/v1` and runs `await seed_default_challenges(db)` during startup `lifespan`.

---

## Part B — Frontend (`frontend/`)

### 1. [frontend/src/api/challengesApi.js](file:///d:/System%20Design/System%20Design%20-%20Practices/Tennis%20Cricket%20Challenges/frontend/src/api/challengesApi.js)
- **`fetchChallenges(filters)`:** Builds `URLSearchParams` for `match_id`, `category`, and `difficulty` and calls `GET /api/v1/challenges`.
- **`createCustomChallenge(payload)`:** Sends `POST /api/v1/challenges` with JSON body.

### 2. [frontend/src/features/challenges/useChallenges.js](file:///d:/System%20Design/System%20Design%20-%20Practices/Tennis%20Cricket%20Challenges/frontend/src/features/challenges/useChallenges.js)
- **Lines 12–40 (`useEffect`):** Re-fetches challenges whenever `matchId`, `category`, or `difficulty` changes (with an `active` cleanup flag), and pre-selects all `is_default` challenges on initial load.
- **Lines 42–48 (`toggleChallenge`):** Adds or removes a challenge ID from `selectedIds`.
- **Lines 50–58 (`addCustomChallenge`):** Calls `createCustomChallenge()`, appends the new challenge to state, and auto-selects it.

### 3. [frontend/src/components/Modal.jsx](file:///d:/System%20Design/System%20Design%20-%20Practices/Tennis%20Cricket%20Challenges/frontend/src/components/Modal.jsx)
- Reusable accessible dialog (`role="dialog"`, `aria-modal="true"`) with backdrop overlay and close button.

### 4. [ChallengeFilterBar.jsx](file:///d:/System%20Design/System%20Design%20-%20Practices/Tennis%20Cricket%20Challenges/frontend/src/features/challenges/ChallengeFilterBar.jsx), [ChallengeCard.jsx](file:///d:/System%20Design/System%20Design%20-%20Practices/Tennis%20Cricket%20Challenges/frontend/src/features/challenges/ChallengeCard.jsx), and [CustomChallengeModal.jsx](file:///d:/System%20Design/System%20Design%20-%20Practices/Tennis%20Cricket%20Challenges/frontend/src/features/challenges/CustomChallengeModal.jsx)
- **`ChallengeFilterBar.jsx`:** Horizontally scrollable category chips (`Batting`–`Team`) and difficulty chips (`EASY`/`MEDIUM`/`HARD`).
- **`ChallengeCard.jsx`:** Selectable card (`aria-pressed`) showing category, custom tag, color-coded difficulty badge, title, and rule example.
- **`CustomChallengeModal.jsx`:** Controlled form inside `Modal` validating `name` and `example` (min 2 chars) before calling `onCreate`.

### 5. [frontend/src/pages/ChallengesPage.jsx](file:///d:/System%20Design/System%20Design%20-%20Practices/Tennis%20Cricket%20Challenges/frontend/src/pages/ChallengesPage.jsx) & [App.jsx](file:///d:/System%20Design/System%20Design%20-%20Practices/Tennis%20Cricket%20Challenges/frontend/src/App.jsx)
- **`ChallengesPage.jsx`:** Combines `ChallengeFilterBar`, `ChallengeCard` list, `+ Custom` modal trigger, and `Confirm X Challenges →` button (disabled when 0 selected).
- **`App.jsx`:** Adds a clean `01. Config` / `02. Challenges` tab switcher so both implemented features can be previewed immediately.
