# Learning Resources & Implementation Coach (No-Code Mentor Guide)

> **Mentor Framework:** [06-Learning-Coach.md](file:///d:/System%20Design/System%20Design%20-%20Practices/Tennis%20Cricket%20Challenges/Prompt-Template/2-Design-And-Learn/06-Learning-Coach.md)  
> **Project:** Tennis Cricket Challenges (`React + Vite` • `FastAPI + Python` • `MongoDB Atlas M0`)  
> **Rule:** This guide teaches you **what to learn, where to read, how to think, and how to verify**—without giving copy-paste implementation code. You write the code yourself across the scaffolded files in `frontend/` and `backend/`.

---

## 1. Project & Feature Understanding

You are building **Tennis Cricket Challenges** across **6 progressive features** ([Feature-Wise-Guidance](file:///d:/System%20Design/System%20Design%20-%20Practices/Tennis%20Cricket%20Challenges/Feature-Wise-Guidance/README.md)):
1. **Feature 01 (Easy):** Platform Config & Community (icons, `LIFELINE_RULES`, UPI, WhatsApp)
2. **Feature 02 (Easy–Medium):** Challenges Catalog & Custom Challenges (20 defaults + filters + custom)
3. **Feature 03 (Medium):** Team & Match Setup (`1–11` players, Impact toggle, schedule, `localStorage` drafts, `host_token`)
4. **Feature 04 (Medium–Hard):** Random Pairing & First-Turn Toss (`O(1)` queues + `secrets.choice`)
5. **Feature 05 (Hard):** Lifelines Swap & Impact Player (atomic `find_one_and_update` + `deque` + `409 Conflict`)
6. **Feature 06 (Hard):** Live Event Log & Resilience (`since_version` polling, 0-DB-read cache, TTL index, cold-start UX)

---

## 2. Relevant Stack & Layers

| Layer | Technology | Scaffolded Location | Core Responsibility |
| :--- | :--- | :--- | :--- |
| **Frontend UI** | React 18+ & Vite 5+ | `frontend/src/pages/`, `components/`, `features/` | Mobile-first UI, `localStorage` drafts, `3–5 s` polling |
| **Backend API** | Python 3.11+ & FastAPI | `backend/app/api/v1/`, `schemas/`, `services/` | REST endpoints, Pydantic v2 validation, game rules |
| **Database** | MongoDB Atlas M0 | `backend/app/core/database.py` | Document persistence, atomic updates, compound & TTL indexes |
| **Security & Cache** | `slowapi`, `cachetools`, `secrets` | `backend/app/core/cache.py`, `security.py` | IP rate limits, hot-read cache, `X-Host-Token`, unbiased toss |
| **Testing** | `pytest` + `httpx` | `backend/tests/` | Rule boundary tests, `409` concurrency tests, polling tests |

---

## 3. Concepts to Learn (By Priority)

### Prerequisites (Understand First)
- **REST & HTTP Status Codes:** Why `200`, `201`, `400`, `401/403`, `404`, `409`, and `429` mean different things.
- **Python Virtual Environments & `VITE_` Env Vars:** Why `backend/.env` stays private while `VITE_` vars are public in the browser bundle.
- **Async vs. Sync Execution in FastAPI:** Why blocking I/O (like sync PyMongo) inside `async def` freezes the server.

### Core (Directly Needed for Features 01–06)
- **Pydantic v2 Validation & `BaseSettings`:** Enforcing `1–11` player counts and loading `.env` safely.
- **FastAPI Lifespan & `Depends`:** Connecting MongoDB once at startup, creating indexes, and injecting `X-Host-Token` checks.
- **MongoDB Atomic Updates (`find_one_and_update`) & Compound Indexes:** Preventing double-tap race conditions and speeding up filtered queries.
- **React Custom Hooks & `localStorage`:** Isolating polling (`usePollEvents.js`) and draft persistence (`useMatchDraft.js`) outside JSX components.

### Advanced (Production Hardening on $0 Budget)
- **MongoDB TTL Indexes:** Auto-expiring old matches after 30–60 days to stay under Atlas M0's 512 MB cap.
- **Versioned Polling & In-Memory Cache:** Returning `changed: false` with 0 DB reads to stay under Atlas M0's 10 GB/7-day egress limit.
- **Pytest Fixtures & `slowapi` Resetting:** Preventing rate-limit state from leaking across tests.

---

## 4. Best Verified Learning Resources

| Resource | Type / Publisher | Why It Is Relevant | What to Study | Priority |
| :--- | :--- | :--- | :--- | :---: |
| [FastAPI Official Tutorial & Lifespan Events](https://fastapi.tiangolo.com/advanced/events/) | Official Docs / FastAPI | Teaches startup/shutdown DB connections and `Annotated` dependencies | `lifespan` context manager, `Depends`, `CORSMiddleware` | **Essential** |
| [Pydantic v2 Settings Management](https://docs.pydantic.dev/latest/concepts/pydantic_settings/) | Official Docs / Pydantic | Powers `backend/app/core/config.py` and `schemas/*.py` | `BaseSettings`, `SettingsConfigDict`, `Field` validators | **Essential** |
| [MongoDB `findOneAndUpdate` & Atomic Operations](https://www.mongodb.com/docs/manual/reference/method/db.collection.findOneAndUpdate/) | Official Docs / MongoDB | Core pattern for Feature 05 (preventing double-tap lifeline bugs) | Filter preconditions + `$inc`, `$pull`, `$set`, `$push` | **Essential** |
| [MongoDB TTL Indexes](https://www.mongodb.com/docs/manual/core/index-ttl/) | Official Docs / MongoDB | Mandatory for Feature 06 to stay within 512 MB free Atlas M0 | `expireAfterSeconds` on `created_at` (`datetime` field) | **Essential** |
| [PyMongo Async / Motor Documentation](https://pymongo.readthedocs.io/en/stable/async-tutorial.html) | Official Docs / MongoDB | Keeps FastAPI `async def` routes non-blocking | `AsyncMongoClient` / `await collection.find_one_and_update` | **Essential** |
| [FastAPI Testing with `TestClient`](https://fastapi.tiangolo.com/tutorial/testing/) | Official Docs / FastAPI | Powers `backend/tests/` using `pytest` + `httpx` | `TestClient(app)`, `app.dependency_overrides` | **Essential** |
| [SlowAPI (FastAPI Rate Limiting)](https://slowapi.readthedocs.io/en/latest/) | Official Docs / SlowAPI | Protects `$0` backend from spam (`429 Too Many Requests`) | `Limiter`, `app.state.limiter`, resetting storage in `pytest` | **Core** |
| [React: Reusing Logic with Custom Hooks](https://react.dev/learn/reusing-logic-with-custom-hooks) | Official Docs / React | Guides `useMatchDraft.js`, `useChallenges.js`, `usePollEvents.js` | Extracting `fetch`, `localStorage`, and `setInterval` cleanup | **Essential** |
| [Vite Env Variables and Modes](https://vite.dev/guide/env-and-mode) | Official Docs / Vite | Explains `import.meta.env.VITE_API_BASE_URL` in `api/client.js` | `VITE_` prefix rule and restarting dev server on `.env` edits | **Essential** |
| [Python `secrets` Module](https://docs.python.org/3/library/secrets.html) | Official Docs / Python | Powers unbiased 50/50 toss & unguessable `host_token` | `secrets.choice()` and `secrets.token_urlsafe()` | **Core** |

---

## 5. Recommended Learning Order

1. **Step 1 — Understand the Concept:** Read [Tech-Stack-Review.md](file:///d:/System%20Design/System%20Design%20-%20Practices/Tennis%20Cricket%20Challenges/Docs/Tech-Stack-Review.md) and [01-Platform-Config-And-Community.md](file:///d:/System%20Design/System%20Design%20-%20Practices/Tennis%20Cricket%20Challenges/Feature-Wise-Guidance/01-Platform-Config-And-Community.md) to see how data flows before touching code.
2. **Step 2 — Read Official Docs (Backend Core):** Study FastAPI `lifespan`, Pydantic `BaseSettings`, and PyMongo/Motor connection setup.
3. **Step 3 — Build & Test Foundation + Feature 01–02:** Wire `core/` + `config` + `challenges` and verify every endpoint in FastAPI's `/docs` Swagger UI.
4. **Step 4 — Study Atomic Updates & Security:** Read MongoDB `findOneAndUpdate`, TTL indexes, and Python `secrets` before building Features 03–05.
5. **Step 5 — Read React Custom Hooks & Vite Env Docs:** Study how `usePollEvents.js` and `useMatchDraft.js` keep UI components clean.
6. **Step 6 — Build Frontend & Verify End-to-End:** Build `pages/` and `components/` feature-by-feature and test against your running FastAPI server.

---

## 6. Implementation Guidance Without Code (Step-by-Step Hints)

| Step | What You Should Do | Hint / Question to Consider | How You Can Verify It |
| :---: | :--- | :--- | :--- |
| **1** | Wire `core/config.py`, `core/database.py`, `main.py` | *Hint:* Are you using async (`motor`/`AsyncMongoClient` + `async def`) or sync (`pymongo` + `def`)? Pick one consistently. | `GET /health` returns `200 OK` and MongoDB connects cleanly at startup. |
| **2** | Implement Feature 01 (`config_service` + `TeamIconPicker.jsx`) | *Hint:* Check `core/cache.py` before querying `app_config`. Why should icons live in `frontend/public/icons/`? | Second call to `GET /api/v1/config` hits cache with 0 DB reads. |
| **3** | Implement Feature 02 (`challenges` seed, filter, custom add) | *Hint:* Create the compound index `{ type, category, difficulty, match_id }` at startup, not per request. | `GET /api/v1/challenges?category=Bowling&difficulty=MEDIUM` filters accurately. |
| **4** | Implement Feature 03 (`matches` setup + `X-Host-Token`) | *Hint:* Store only a hash of `host_token` in MongoDB; return the raw token once on `POST /matches` for `localStorage`. | `POST .../players` without `X-Host-Token` returns `401`/`403`. |
| **5** | Implement Feature 04 (`MatchSelector` + `secrets.choice` toss) | *Hint:* Shuffle players/challenges once at match start (`O(1)` pop) instead of scanning lists every turn. | Running 11 turns never picks the same player twice. |
| **6** | Implement Feature 05 (Atomic Swap + Impact Player) | *Hint:* Put `lifelines_remaining > 0` and `unplayed_ids` inside MongoDB's `filter`, not an `if` statement in Python. | Two simultaneous swap requests result in one `200` and one `409 Conflict`. |
| **7** | Implement Feature 06 (`since_version` polling + TTL index) | *Hint:* Every write in `gameplay_service` must bump both `matches.version` in MongoDB and `core/cache.py`. | Polling with current `version` returns `changed: false` with 0 DB reads. |

---

## 7. Alternatives & Trade-Offs to Understand

- **Versioned Polling (`3–5 s`) vs. Server-Sent Events (SSE) / WebSockets:** Polling is stateless and survives Render free-tier restarts cleanly; SSE gives `<100 ms` push but holds open connections on a 512 MB free instance. *Start with polling; upgrade to SSE only at Stage 2.*
- **In-Memory Cache (`cachetools`) vs. Upstash Redis:** In-memory cache has zero network latency and `$0` setup for 1 backend instance, but resets on sleep. *Switch to Redis only when scaling beyond 1 instance.*
- **Sync PyMongo (`def` routes) vs. Async Motor (`async def` routes):** Both work in FastAPI; async scales better under concurrent polling, while sync `def` is simpler to debug. *Never mix sync PyMongo inside `async def`.*

---

## 8. Testing & Security Checklist

- [ ] **No secrets in Git:** `backend/.env` and `frontend/.env` are created locally by you and ignored by `.gitignore`.
- [ ] **Rate limiting active:** `slowapi` returns `429` on spam; `conftest.py` resets/disables limiter cleanly during `pytest`.
- [ ] **Spectator vs. Host boundary:** `GET` endpoints work without tokens; mutating gameplay endpoints reject missing/wrong `X-Host-Token`.
- [ ] **Atomic `409` tests pass:** `test_lifelines.py` and `test_impact_player.py` prove lifelines cannot go negative and Impact Player cannot be used twice.
- [ ] **TTL index verified:** `matches` has a TTL index on `created_at` (30–60 days) to protect the 512 MB Atlas M0 limit.

---

## 9. Your Next Task (Do This Independently)

1. Create your local `backend/.env` and `frontend/.env` following [How-To-Run-Frontend-And-Backend.md](file:///d:/System%20Design/System%20Design%20-%20Practices/Tennis%20Cricket%20Challenges/Docs/How-To-Run-Frontend-And-Backend.md).
2. Read the **FastAPI Lifespan** and **Pydantic Settings** official docs from Section 4.
3. Implement **Shared Foundation + Feature 01** (`core/config.py`, `core/database.py`, `core/cache.py`, `data/default_config.py`, `schemas/config.py`, `services/config_service.py`, `api/v1/config.py`, `main.py`) and verify `GET /api/v1/config` in `/docs`.

---

## 10. Knowledge-Check Questions

1. Why does putting `if team["lifelines_remaining"] > 0:` in Python fail under a double-tap, whereas putting it in MongoDB's `find_one_and_update` `filter` succeeds?
2. Why would calling synchronous `pymongo` inside a FastAPI `async def` route hurt all other users polling `/events`?
3. How does returning `{ "changed": false, "events": [] }` from `core/cache.py` help you stay under MongoDB Atlas M0's **10 GB / 7-day** transfer limit?
4. Why does Vite require client environment variables to start with `VITE_`?
