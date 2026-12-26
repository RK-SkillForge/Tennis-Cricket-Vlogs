# Feature-Wise Guidance (Easy → Hard)

Welcome to the **Feature-Wise-Guidance** folder for **Tennis Cricket Challenges**.  
Each feature from your [HLD](file:///d:/System%20Design/System%20Design%20-%20Practices/Tennis%20Cricket%20Challenges/System-Design/High-Level-Design/Tennis_Cricket_Challenges_HLD.docx), [LLD](file:///d:/System%20Design/System%20Design%20-%20Practices/Tennis%20Cricket%20Challenges/System-Design/Low-Level-Design/Tennis_Cricket_Challenges_LLD.docx), and [Feature-Implementation-Map.md](file:///d:/System%20Design/System%20Design%20-%20Practices/Tennis%20Cricket%20Challenges/Docs/Feature-Implementation-Map.md) is broken into its own dedicated guide—ordered from **Easy → Hard**—showing **exact backend & frontend files** and **the exact order to write code**.

---

## 1. Shared Foundation (Implement Before Feature 01)

Before starting Feature 01, wire the shared infrastructure in this order:
1. **Backend Core:** `backend/requirements.txt` → `backend/app/core/config.py` → `backend/app/core/database.py` (MongoDB + indexes + TTL) → `backend/app/core/cache.py` → `backend/app/core/security.py` → `backend/app/main.py` (`lifespan`, CORS, `slowapi`, `/health`) → `backend/app/api/v1/router.py`.
2. **Frontend Core:** `frontend/package.json` → `frontend/src/api/client.js` (`VITE_API_BASE_URL`, `X-Host-Token` header, error normalization) → `frontend/src/components/Button.jsx`, `Modal.jsx`, `Navbar.jsx` → `frontend/src/App.jsx` (routing).

*(Remember: create `backend/.env` and `frontend/.env` locally yourself—never commit them. See [How-To-Run-Frontend-And-Backend.md](file:///d:/System%20Design/System%20Design%20-%20Practices/Tennis%20Cricket%20Challenges/Docs/How-To-Run-Frontend-And-Backend.md).)*

---

## 2. Feature Roadmap (Easy → Hard)

| Order | Difficulty | Feature Guide | Backend Side | Frontend Side (PascalCase Pages/Components) |
| :---: | :--- | :--- | :--- | :--- |
| **01** | Easy | [01-Platform-Config-And-Community.md](file:///d:/System%20Design/System%20Design%20-%20Practices/Tennis%20Cricket%20Challenges/Feature-Wise-Guidance/01-Platform-Config-And-Community.md) | `default_config.py`, `schemas/config.py`, `config_service.py`, `api/v1/config.py` | `public/icons/*`, `api/configApi.js`, `TeamIconPicker.jsx`, `UpiSupportCard.jsx` |
| **02** | Easy–Medium | [02-Challenges-Catalog-And-Custom.md](file:///d:/System%20Design/System%20Design%20-%20Practices/Tennis%20Cricket%20Challenges/Feature-Wise-Guidance/02-Challenges-Catalog-And-Custom.md) | `default_challenges.py`, `schemas/challenge.py`, `challenge_service.py`, `api/v1/challenges.py` | `ChallengesPage.jsx`, `ChallengeFilterBar.jsx`, `ChallengeCard.jsx`, `CustomChallengeModal.jsx`, `useChallenges.js` |
| **03** | Medium | [03-Team-And-Match-Setup.md](file:///d:/System%20Design/System%20Design%20-%20Practices/Tennis%20Cricket%20Challenges/Feature-Wise-Guidance/03-Team-And-Match-Setup.md) | `schemas/match.py`, `match_service.py`, `api/v1/matches.py`, `core/security.py` | `MatchSetupPage.jsx`, `TeamSetupCard.jsx`, `PlayerRosterList.jsx`, `ScheduleMatchDrawer.jsx`, `useMatchDraft.js`, `storage.js` |
| **04** | Medium–Hard | [04-Random-Pairing-And-First-Turn-Toss.md](file:///d:/System%20Design/System%20Design%20-%20Practices/Tennis%20Cricket%20Challenges/Feature-Wise-Guidance/04-Random-Pairing-And-First-Turn-Toss.md) | `gameplay_service.py` (queues + `secrets.choice` toss), `api/v1/gameplay.py`, `test_random_and_toss.py` | `LiveMatchPage.jsx`, `MatchupCard.jsx`, `TossBanner.jsx`, `useLiveMatch.js` |
| **05** | Hard | [05-Lifelines-Swap-And-Impact-Player.md](file:///d:/System%20Design/System%20Design%20-%20Practices/Tennis%20Cricket%20Challenges/Feature-Wise-Guidance/05-Lifelines-Swap-And-Impact-Player.md) | `gameplay_service.py` (atomic `find_one_and_update` + `deque`), `test_lifelines.py`, `test_impact_player.py` | `LifelineSwapModal.jsx`, `ImpactPlayerModal.jsx` |
| **06** | Hard | [06-Live-Event-Log-And-Resilience.md](file:///d:/System%20Design/System%20Design%20-%20Practices/Tennis%20Cricket%20Challenges/Feature-Wise-Guidance/06-Live-Event-Log-And-Resilience.md) | `event_service.py` (0-DB-read `version` cache), `database.py` (TTL index), `test_events_polling.py` | `EventLogPage.jsx`, `EventTimeline.jsx`, `usePollEvents.js`, `LoadingBanner.jsx` |

---

## 3. Standard Coding Order Inside Every Feature

Whenever you pick a feature (`01` → `06`), always build in this **Backend-First → Frontend-Second** sequence:
1. **Data / Seed Constants** (`backend/app/data/`)
2. **Pydantic Schemas** (`backend/app/schemas/`)
3. **Service Logic & Atomic DB Queries** (`backend/app/services/`)
4. **FastAPI Router** (`backend/app/api/v1/`) + verify in `/docs` Swagger UI
5. **Pytest Unit/API Tests** (`backend/tests/`)
6. **Frontend API Client** (`frontend/src/api/`)
7. **Hooks & Browser Utils** (`frontend/src/features/*/use*.js`, `utils/`)
8. **PascalCase Components & Pages** (`frontend/src/components/`, `features/*/*.jsx`, `pages/*.jsx`)
9. **End-to-End Check** (Frontend ↔ Backend locally with both terminals running).
