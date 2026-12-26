# Feature 02 (Easy–Medium): Challenges Catalog & Custom Challenges

> **Difficulty:** Easy–Medium • **Prerequisites:** Feature 01 (`core/database.py`, `core/cache.py`)

---

## 1. HLD & LLD Summary

- **Goal:** Ship 20 default pre-defined challenges across 6 categories (`Batting`, `Bowling`, `Power`, `Fielding`, `Fun`, `Team`) with `EASY` / `MEDIUM` / `HARD` filtering, plus allow users to add custom match-specific challenges.
- **Data Flow:**
  - Read: `ChallengesPage.jsx` → `GET /api/v1/challenges?match_id=...&category=...&difficulty=...` → `challenge_service` (cached defaults + DB custom challenges).
  - Create: `CustomChallengeModal.jsx` → `POST /api/v1/challenges` → `slowapi` rate limit → Pydantic validation → insert into `challenges` collection → `201 Created`.
- **LLD Rules:**
  - Compound MongoDB index on `{ type: 1, category: 1, difficulty: 1, match_id: 1 }`.
  - Custom challenges always have `type = "CUSTOM"`, `is_default = False`, and a valid `match_id`.

---

## 2. Where to Write Code (Both Sides)

### Backend Side
| File | What to Implement |
| :--- | :--- |
| `backend/app/data/default_challenges.py` | Define the 20 built-in challenges from HLD Page 1 (`Dhurandhar Batsman`, `Yorker King`, etc.). |
| `backend/app/schemas/challenge.py` | Define `ChallengeCreate` (validate name, category, difficulty, `match_id`) and `ChallengeResponse`. |
| `backend/app/services/challenge_service.py` | Implement `seed_default_challenges()`, `list_challenges(match_id, category, difficulty)`, and `create_custom_challenge()`. |
| `backend/app/api/v1/challenges.py` | Expose `GET /api/v1/challenges` and `POST /api/v1/challenges` (with `slowapi` limit on `POST`). |

### Frontend Side
| File | What to Implement |
| :--- | :--- |
| `frontend/src/api/challengesApi.js` | Implement `fetchChallenges(filters)` and `createCustomChallenge(payload)`. |
| `frontend/src/features/challenges/useChallenges.js` | Hook managing challenge list, category/difficulty filters, and selected challenge IDs. |
| `frontend/src/features/challenges/ChallengeFilterBar.jsx` | PascalCase component for category & difficulty filter chips. |
| `frontend/src/features/challenges/ChallengeCard.jsx` | PascalCase card showing challenge title, example rule, difficulty badge, and select toggle. |
| `frontend/src/features/challenges/CustomChallengeModal.jsx` | PascalCase modal form to create a custom challenge. |
| `frontend/src/pages/ChallengesPage.jsx` | PascalCase page combining filter bar, challenge cards, custom modal, and "Start Match" CTA. |

---

## 3. Which Way to Write Code (Step-by-Step Order)

1. **Backend Seed & Index:** Put 20 challenges in `default_challenges.py` and add the compound index in `core/database.py`.
2. **Backend Schemas:** Write `ChallengeCreate` & `ChallengeResponse` in `schemas/challenge.py`.
3. **Backend Service & Route:** Implement `challenge_service.py` and `api/v1/challenges.py`; test filtering in `/docs`.
4. **Frontend API & Hook:** Write `challengesApi.js` and `useChallenges.js`.
5. **Frontend Components & Page:** Build `ChallengeFilterBar.jsx`, `ChallengeCard.jsx`, `CustomChallengeModal.jsx`, then assemble `ChallengesPage.jsx`.

---

## 4. Security, Edge Cases & Testing Checklist

- **Abuse Prevention:** Rate-limit `POST /api/v1/challenges` via `slowapi` and enforce max string lengths in `ChallengeCreate`.
- **Edge Case:** If a user deselects all challenges, prevent match start and show a clear validation message.
