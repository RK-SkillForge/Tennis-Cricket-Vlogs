# Tech Stack Review: FastAPI, Python, and MongoDB for Tennis Cricket Challenges

> **Reviewed Against:** `ignore/Tennis Cricket Challenges.docx` (High-Level Design, 31 pages)  
> **Review Framework:** `Prompt-Template/1-Foundation/01-Tech-Stack-Review.md`  
> **Verdict:** **Yes — FastAPI, Python, and MongoDB are the right stack for this HLD**, provided they are deployed as a **single FastAPI modular monolith** (not 4 separate microservices) and paired with specific safeguards for free-tier cold starts, MongoDB's 512 MB cap, and unauthenticated write protection.

---

## 1. Phase 1 — Repository & Document Discovery

### Accessible Project Materials
- **Primary HLD:** `ignore/Tennis Cricket Challenges.docx` (31 pages covering functional/non-functional requirements, scale estimation, HLD diagram, Python deep dives, MongoDB schema, REST API contracts, bottlenecks, optimizations, and trade-offs).
- **Review Template:** `Prompt-Template/1-Foundation/01-Tech-Stack-Review.md`.
- **Supporting Docs in Workspace:** `Docs/Foundation-Architecture.md`, `Docs/How-To-Run-Frontend-And-Backend.md`, `Docs/UI-Stitch-Prompts.md`, `Feature-Based-Guide/`, `System-Design/`, and `UI/Match & Team Setup/`.
- **Coverage & Limitations:** This review evaluates **FastAPI + Python + MongoDB** directly against `ignore/Tennis Cricket Challenges.docx`. No backend application source code exists in the workspace yet to audit for runtime bugs.

---

## 2. Phase 2 — System & HLD Evaluation

### A. System Overview
- **Product:** A lightweight, mobile-first, zero-login web app for organizing live tennis-ball cricket challenge matches on the ground.
- **Core Workflows:**
  1. Create/schedule a match with 2 teams (1–11 players each) and built-in icons.
  2. Select from pre-defined challenges or add custom challenges.
  3. Randomly pair unplayed players with challenges without repeats.
  4. Spend conditional swap lifelines (atomic deduction + event logging) and 1 Impact Player substitution per team.
  5. Track live match events in real time across devices, plus view voluntary UPI support and WhatsApp/social links.
- **Scale & Constraints (HLD Page 3):**
  - **Traffic:** 50k total users, 10k DAU, 200k req/day (~7 peak RPS), 75% read / 25% write.
  - **Storage & Bandwidth:** ~10 KB per match (~500 MB total for 50k matches), ~2 GB/day bandwidth.
  - **Budget:** Strictly **$0/month** (free-tier hosting only).
  - **Latency & Consistency:** Target `< 200 ms` for core actions; strict consistency on lifeline counts, player eligibility, and chronological event logs.

### B. HLD & LLD Alignment Check
- **Architecture Style:** Page 4 shows 4 logical services (`Team, Player & Challenge`, `Random Select`, `Lifeline & Impact`, `Live Event Log`) behind an `API Gateway & Rate Limit`, backed by `Cache` and `DB`. For **7 peak RPS on a $0 budget**, these 4 services should be **modules inside one FastAPI modular monolith**, not 4 separate network services.
- **Internal HLD Discrepancies to Watch:**
  1. **Lifeline Rules (Page 1 vs. Pages 12–13):** Page 1 lists `11→3`, `4–5→2`, `3→1` (leaving sizes `1–2` and `6–10` unspecified). Pages 12–13 resolve this with `6–11→3`, `4–5→2`, `3→1`, `1–2→0`. Use the complete lookup table.
  2. **Queue vs. Unplayed Set (Pages 15–16 vs. Pages 21–23):** Deep Dive 5 uses a `collections.deque` (`player_queue`), whereas the MongoDB schema (Page 21) stores `unplayed_ids` and `players[].has_played`. Standardize on `unplayed_ids` (or an ordered array in MongoDB) as the single source of truth.
  3. **Cold Starts vs. `< 200 ms` Latency (Page 3 vs. Page 29):** Free-tier hosts like Render sleep after inactivity (20–50 s cold start), which breaks the `< 200 ms` target on the first wake-up request.

---

## 3. Phase 3 — Why FastAPI, Python, and MongoDB Are Correct

### 1. Python + FastAPI (Backend & API Layer)
- **Role in This Project:** Hosts the REST API (`/api/v1/...`), enforces game rules (lifeline counts, Impact Player limit, random selection), runs `slowapi` rate limiting (Page 29), and maintains an in-memory cache (`cachetools` / `dict`) for `app_config`, pre-defined challenges, and match `version` checks (Pages 17–18).
- **Why It Fits the HLD:**
  - Every algorithm in the HLD (Fisher-Yates shuffle, `deque` re-queueing, `LIFELINE_RULES` lookup, versioned polling) is designed in **Python** (Pages 5–20).
  - FastAPI gives **Pydantic request/response validation** out of the box, which cleanly enforces `1–11` player limits, `team_a`/`team_b` enums, and `400`/`409` error contracts (Pages 24–29).
  - Auto-generated OpenAPI/Swagger docs speed up frontend integration.
  - Handles **7 peak RPS** easily on a single free-tier instance when hot reads (`GET /config`, `GET /events?since_version=N`) are served from in-memory cache.
- **Critical Implementation Note (Sync vs. Async):**
  - The HLD examples use synchronous PyMongo syntax (`matches_col.find_one_and_update`). In FastAPI, **never call synchronous PyMongo inside an `async def` route** (it blocks the event loop). Either use an async driver (**Motor** / **PyMongo Async**) with `async def`, or use sync `def` route handlers so FastAPI runs them in its threadpool.

### 2. MongoDB (Database)
- **Role in This Project:** Stores the 3 HLD collections (`matches`, `challenges`, `app_config`) in MongoDB Atlas (M0 Free Tier, 512 MB).
- **Why It Fits the HLD:**
  - **1-Document Atomic Consistency:** Embedding `team_a`, `team_b`, `active_turn`, `avoided_challenges`, and `event_logs` inside a single `matches` document (Pages 21–23) lets you use `find_one_and_update` with preconditions (`lifelines_remaining > 0`, `unplayed_ids` contains replacement, `impact_used == false`). This prevents **double-tap race conditions** in a single atomic round-trip without distributed transactions (Pages 10–11, 19–20).
  - **1-Query Match Reads:** Loading a match or polling for events requires only a single document lookup by `_id`.
  - **Schema Flexibility:** Nested `event_logs[]` with different event types (`TURN_SELECTED`, `LIFELINE_SWAP`, `IMPACT_PLAYER_USED`, `TURN_COMPLETED`) maps naturally to BSON documents without multi-table joins.
  - **Built-in Storage Control:** MongoDB **TTL indexes** automatically expire completed matches after 30–90 days (Page 30), keeping total data well under the 512 MB free-tier limit.

---

## 4. Phase 4 — Viable Alternatives Comparison

| Option | Advantages for This Project | Disadvantages & Risks | Security & Reliability | Cost & Ops Complexity | Verdict |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **FastAPI + Python + MongoDB** *(Your Choice)* | Matches HLD 1:1; atomic single-doc `find_one_and_update`; Pydantic validation; fast development; free Atlas M0 + Render/Railway. | Render free tier has 20–50 s cold starts; Atlas M0 caps at 512 MB; in-memory cache clears on restart. | Needs `slowapi` rate limiting, CORS lock-down, `host_token` for writes, and TTL index to prevent 512 MB overflow. | **Low ($0)** / **Low ops** (modular monolith). | **Recommended (Keep)** |
| **Node.js (Express/Fastify) + PostgreSQL (Supabase/Neon)** | Strong relational integrity; Supabase includes built-in Realtime/Auth if ever needed later. | Requires multi-table joins + explicit SQL transactions (`SELECT FOR UPDATE`) for swaps/logs; diverges from HLD's Python code & MongoDB doc model. | Row-level security or transaction isolation needed; free Postgres tiers also have connection/sleep limits. | **Low ($0)** / **Medium ops** (migrations + ORM). | Viable alternative, but unnecessary rewrite. |
| **Serverless BaaS only (Firebase Firestore / Supabase) without FastAPI** | Zero cold-start backend to manage; real-time listeners out of the box. | Business rules (random pairing, conditional lifelines, Impact Player) must live in client code (easily tampered with) or paid/complex Cloud Functions. | Without a backend, unauthenticated clients could directly mutate match state and bypass lifeline rules. | **Low ($0)** / **Low–Medium ops**. | Worse for rule integrity without auth. |

---

## 5. Phase 5 — Security, Reliability & Resilience Assessment

| Risk | Affected Component | Impact | Recommended Mitigation | Priority |
| :--- | :--- | :--- | :--- | :--- |
| **Unauthenticated Write Abuse** | `POST /matches`, `/turns/random`, `/lifelines/swap`, `/impact-player` | Anyone who guesses or views a `match_id` can trigger swaps or exhaust lifelines. | Generate unguessable match IDs (e.g., `secrets.token_urlsafe(8)`) + issue a per-match `host_token` (stored in creator's `localStorage`, sent via header on writes). | **High** |
| **API Spam / Bot Flooding** | FastAPI Public Endpoints | Exhausts free-tier CPU, Atlas connections, and 512 MB storage. | Enforce `slowapi` IP rate limiting (e.g., stricter limits on `POST` match/challenge creation than `GET` polling) + tight CORS origins. | **High** |
| **512 MB Storage Exhaustion** | MongoDB Atlas M0 (`matches` collection) | Database rejects writes once ~50k matches accumulate. | Create a **TTL index** on `created_at` or `completed_at` (e.g., 30–90 days) and cap `event_logs` / custom challenges per match. | **High** |
| **Cold Starts (20–50 s)** | Render Free Tier (FastAPI) | Violates `< 200 ms` latency NFR on first request after idle period. | Save match setup drafts in `localStorage` on the frontend; show a clear "Waking server..." state; optionally ping `/health` on app open. | **Medium** |
| **Double-Tap Race Conditions** | Swap & Impact Player endpoints | Same lifeline spent twice or 2 Impact Players used. | Keep the HLD's atomic `find_one_and_update` filter + increment `version` atomically on every write. | **High** |
| **In-Memory Cache Loss** | FastAPI `cachetools` / `dict` | Cache resets on server sleep/restart, causing brief DB read spike. | Treat cache strictly as a read-through optimization; always fall back cleanly to MongoDB on cache miss. | **Low** |

---

## 6. Phase 6 — Cost & Deployment Strategy ($0 Budget)

- **MVP / Early Stage ($0/month):**
  - **Frontend:** Static React (Vite) SPA on **Vercel / Cloudflare Pages / Netlify** (serves UI, built-in icons, and static fallback config over CDN).
  - **Backend:** Single **FastAPI** modular monolith on **Render** (or similar free container/web host) with `slowapi` + in-memory cache.
  - **Database:** **MongoDB Atlas M0** (512 MB, shared cluster) with indexes on `{ status: 1, scheduled_at: 1 }`, `{ type: 1, match_id: 1 }`, and a TTL index for auto-cleanup.
- **Signals to Upgrade (Growth Stage):**
  - Cold starts hurting live match UX → Move FastAPI to an always-on low-cost instance (~$5–$7/mo).
  - Scaling beyond 1 backend worker/instance → Replace in-memory cache with **Upstash Redis** (free tier) so `version` cache is shared.
  - Need `< 100 ms` spectator updates → Upgrade versioned polling (`3–5 s`) to **Server-Sent Events (SSE)**.

---

## 7. Phase 7 — Final Architecture Summary & Next Steps

1. **Verdict:** **Keep FastAPI + Python + MongoDB.** It is 100% consistent with your HLD's algorithms, atomic update patterns, REST API, and `$0` budget.
2. **Required Architecture Shape:** Deploy as a **single FastAPI modular monolith** (4 internal router/service modules: `config`, `matches`, `challenges`, `gameplay/events`)—not 4 separate microservices.
3. **Immediate Pre-Code Checklist:**
   - Choose **Motor / PyMongo Async** (for `async def` routes) or sync PyMongo (with `def` routes).
   - Add **TTL index** + **query indexes** on MongoDB startup/migration.
   - Implement **per-match `host_token`** for write endpoints so spectators with a read link cannot hijack a match.
   - Standardize on the complete `LIFELINE_RULES` table (`6–11→3`, `4–5→2`, `3→1`, `1–2→0`) and `unplayed_ids` as the single source of truth.
