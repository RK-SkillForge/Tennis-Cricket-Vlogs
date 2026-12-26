# Tennis Cricket Challenges — Foundation Architecture Guide

> **Source HLD:** `System-Design/High-Level-Design/Tennis_Cricket_Challenges_HLD.docx`  
> **Tech Stack:** React (Vite SPA) • FastAPI (Python) • MongoDB (Atlas)  
> **Budget Constraint:** ₹0 / $0 per month (100% free-tier hosting, no custom domain)

This document is a **learning-friendly architectural reference** for building, organizing, and deploying **Tennis Cricket Challenges** without spending money or overengineering.

---

## 1. System Overview & Constraints

**What the app does:**
- Lets users create two tennis-ball cricket teams (1–11 players each) with built-in team icons and optional match scheduling.
- Ships with **20 pre-defined challenges** across 6 categories (`Batting`, `Bowling`, `Power`, `Fielding`, `Fun`, `Team`) plus custom challenges.
- Randomly pairs 1 unplayed player from Team A, 1 unplayed player from Team B, and 1 challenge, then runs an unbiased **first-turn toss**.
- Supports **conditional swap lifelines**, **1 Impact Player per team**, and **real-time event logs**—all with **no login / no authentication**.
- Displays a voluntary **UPI ID / QR** and **WhatsApp / social links**.

**Design Targets (from HLD):**
- ~50,000 total users, ~10,000 DAU, ~200,000 req/day (~2.3 avg RPS, ~7 peak RPS).
- ~10 KB JSON per match document (~500 MB for 50,000 matches).
- Mobile-first UI for outdoor cricket-ground usage on spotty mobile networks.

---

## 2. Phase 1 — Tech Stack & HLD ↔ LLD Alignment

Your chosen stack (**React + FastAPI + MongoDB**) fits the HLD cleanly without extra paid services:

| Layer | Technology | Why It Fits This Project | Key Implementation Notes |
| :--- | :--- | :--- | :--- |
| **Frontend** | **React (Vite SPA)** | Fast static bundle, great mobile-first UX, zero server rendering cost | Store in-progress drafts and optional `host_token` in `localStorage`. Poll `/events?since_version=N` every 3–5 s. |
| **Backend** | **FastAPI (Python)** | Clean modular monolith for all 4 HLD services, auto-generated OpenAPI docs, fast JSON validation | Use `secrets.choice` for unbiased toss, `slowapi` for rate limiting, and in-memory `cachetools` for `app_config` + 20 default challenges. |
| **Database** | **MongoDB (Atlas)** | Document model matches nested `team_a`, `team_b`, `active_turn`, and `event_logs` | Single `matches` document enables atomic `find_one_and_update` so double-tapping Swap or Impact Player cannot corrupt state. |

### HLD ↔ LLD Checks to Confirm Before Coding
1. **Lifeline Rule Consistency (HLD Page 1 vs. Page 6):**
   - Page 1 mentions `11 → 3`, `4–5 → 2`, `3 → 1`.
   - Page 6 `LIFELINE_RULES` uses `6–11 → 3`, `4–5 → 2`, `3 → 1`, `1–2 → 0`.
   - *Action:* Decide whether 6–10 players get `2` or `3` lifelines and keep `app_config.lifeline_rules` as the single source of truth.
2. **Spectator vs. Host Protection (No Login):**
   - Without auth, anyone with a `match_id` link could tap Swap or Toss.
   - *Action:* Generate a random `host_token` on `POST /api/v1/matches`, save it in the creator's `localStorage`, and require `X-Host-Token` on mutating endpoints while keeping `GET` endpoints public for spectators.
3. **MongoDB Driver Consistency:**
   - Choose either `motor` (async) or `pymongo` (sync) consistently across `database.py` and `services/`.
4. **TTL Cleanup Index (512 MB Protection):**
   - Add a MongoDB TTL index on `matches.created_at` (e.g., expire after 30–90 days) so the free 512 MB tier never fills up.

---

## 3. Phase 2 — ₹0 / $0 Free-Tier Infrastructure & Cost Roadmap

You do **not** need a custom domain or paid servers. Use provider-supplied free subdomains with automatic HTTPS:

| Layer | Provider & Free Plan | Free URL / Limits | Stage 0 & 1 Cost | When to Upgrade (Stage 2+) |
| :--- | :--- | :--- | :--- | :--- |
| **Frontend + Icons** | **Vercel Hobby** *(or Cloudflare Pages)* | `*.vercel.app` (100 GB/mo bandwidth) • *(CF Pages `*.pages.dev`: unlimited bandwidth)* | **$0 / ₹0** | Exceeding 100 GB/mo on Vercel → move static site to Cloudflare Pages (still $0). |
| **Backend API** | **Render Free Web Service** | `*.onrender.com` • 750 hrs/mo, sleeps after 15 min idle (20–50 s cold start) | **$0 / ₹0** | Cold starts hurt live matches → Render Starter (~$7/mo ≈ ₹600/mo*). |
| **Database** | **MongoDB Atlas M0 Free** | 512 MB storage, shared RAM/vCPU, max 500 connections, no card needed | **$0 / ₹0** | Storage >400 MB even with 30-day TTL → Atlas Flex / M10. |
| **Cache & Rate Limit** | **In-Memory Python (`cachetools` + `slowapi`)** | Runs inside FastAPI process; zero external cost | **$0 / ₹0** | Scaling >1 backend instance → Upstash Redis Free Tier. |
| **Domain** | **None** | Use free `*.vercel.app` / `*.onrender.com` subdomains | **$0 / ₹0** | Branding need → buy `.in` / `.com` (~₹500–₹1,000/yr). |

*\*INR values are approximate (~₹85–₹86/USD). Always verify live provider pricing before upgrading.*

### Essential ₹0 Launch Controls
- **Cold-Start UX:** Render's free tier sleeps after 15 min idle. Show a clear *"Waking up match server..."* state on the first request, or open the app 1 minute before the match toss.
- **Zero-DB-Read Polling:** Store `{match_id: version}` in FastAPI's in-memory cache. When `/events?since_version=N` matches the cached version, return `changed: false` immediately without querying MongoDB.
- **Rate Limiting:** Protect free compute and DB writes using `slowapi` (e.g., 30–60 req/min per IP on write routes).
- **Team Size:** **1 full-stack developer** can build and maintain Stage 0–1 (~1–2 hours/week for dependency updates and checking Atlas storage).

---

## 4. Phase 3 — Recommended Folder Structure & Learning Guide

The repository uses a **monorepo** with two independent apps (`frontend/` and `backend/`) plus `System-Design/` and `Docs/`:

```text
Tennis-Cricket-Challenges/
├── .gitignore
├── Docs/
│   └── Foundation-Architecture.md   # This architecture & learning guide
├── System-Design/                   # HLD & LLD design documents
├── frontend/                        # React + Vite SPA (deploy to Vercel / CF Pages)
│   ├── public/
│   │   └── icons/                   # Built-in team SVG icons (served via CDN)
│   └── src/
│       ├── api/                     # HTTP client, base URL, X-Host-Token header, error handling
│       ├── components/              # Reusable UI primitives (Modal, Button, UpiSupportCard)
│       ├── features/
│       │   ├── match-setup/         # Create teams, 1–11 roster, schedule match, drafts
│       │   ├── challenges/          # 20 default + custom challenges, category/difficulty filter
│       │   ├── live-match/          # Random player/challenge pick, toss, lifeline swap, impact
│       │   └── event-log/           # Versioned polling hook & chronological match timeline
│       └── utils/                   # localStorage helpers (drafts, host_token), formatters
└── backend/                         # FastAPI + Python (deploy to Render)
    ├── app/
    │   ├── core/                    # Settings/env vars, MongoDB connection/indexes, memory cache
    │   ├── api/
    │   │   └── v1/                  # HTTP route handlers only (config, challenges, matches)
    │   ├── schemas/                 # Pydantic request/response validation models
    │   ├── services/                # Business logic & atomic MongoDB operations
    │   └── data/                    # 20 default pre-defined challenges & app_config seed data
    └── tests/                       # Unit & API tests (lifelines, selector, match flows)
```

### What Belongs Where (Folder Ownership Table)

| Folder | Responsibility | What Belongs Here | What Must NOT Go Here |
| :--- | :--- | :--- | :--- |
| `frontend/public/icons/` | Static team icons | SVG/PNG icons referenced by `icon_id` | Source code or dynamic user uploads |
| `frontend/src/api/` | Backend communication | `fetch` wrapper, `VITE_API_BASE_URL`, `X-Host-Token` injection | React components or UI state |
| `frontend/src/components/` | Shared UI building blocks | Generic buttons, modals, mobile nav, `UpiSupportCard` | Match business logic or API calls |
| `frontend/src/features/*` | Feature-scoped UI & hooks | Screens, forms, and hooks specific to one feature | Cross-feature spaghetti imports |
| `frontend/src/utils/` | Pure browser helpers | `localStorage` read/write, date/time formatting | API calls or JSX components |
| `backend/app/core/` | App infrastructure | Env config (`BaseSettings`), MongoDB client & TTL indexes, TTL cache | Route handlers or cricket rules |
| `backend/app/api/v1/` | HTTP boundary | FastAPI routers, query/path params, status codes (`200`, `201`, `409`) | Direct MongoDB queries or `find_one_and_update` |
| `backend/app/schemas/` | Data contracts | Pydantic models for request validation & response serialization | Database calls or business logic |
| `backend/app/services/` | Domain & DB logic | Pre-shuffled queues, `secrets.choice` toss, atomic lifeline swap, impact player | HTTP `Request`/`Response` objects |
| `backend/app/data/` | Seed constants | The 20 default challenges, `LIFELINE_RULES`, default `app_config` | Runtime state or secrets |
| `backend/tests/` | Automated verification | `pytest` tests for lifeline buckets, double-tap 409, unbiased toss | Production credentials |

### Architecture & Dependency Rules (How Data Flows)

```text
React Feature UI  ──▶  frontend/src/api/  ──(HTTPS JSON)──▶  backend/app/api/v1/
                                                                    │
                                                                    ▼ (validates via schemas/)
                                                             backend/app/services/
                                                                    │
                                                    ┌───────────────┴───────────────┐
                                                    ▼                               ▼
                                            core/cache.py                    core/database.py
                                      (in-memory hot reads)            (MongoDB Atlas M0)
```

1. **Unidirectional Dependencies:**
   - **Backend:** `api/v1/` → `schemas/` & `services/` → `core/` & `data/`. Services never import routers.
   - **Frontend:** `features/*` → `api/` & `components/` & `utils/`. Features stay independent of each other.
2. **Never Commit Secrets:**
   - Keep `MONGODB_URI`, `CORS_ORIGINS`, and `HOST_TOKEN_SECRET` in `.env` locally (ignored by `.gitignore`) and in Vercel/Render environment dashboards in production. Only commit `.env.example` templates.

---

## 5. Recommended Next Steps

1. **Decide the 2 open HLD items:**
   - Confirm lifeline count for 6–10 players (`2` vs `3`).
   - Confirm whether to include `X-Host-Token` spectator protection.
2. **Initialize the apps inside the created folders:**
   - `frontend/`: initialize Vite + React (`npm create vite@latest . -- --template react`).
   - `backend/`: create a Python virtual environment, add `fastapi`, `uvicorn`, `motor` (or `pymongo`), `pydantic-settings`, `slowapi`, `cachetools`, and `pytest`.
3. **Follow the build order:**
   - Step 1: `backend/app/core/` + `data/default_challenges.py` (connect Atlas M0 + seed 20 challenges + TTL index).
   - Step 2: `backend/app/services/` + `tests/` (unit-test lifeline rules, toss, and atomic swap).
   - Step 3: `backend/app/api/v1/` (expose REST endpoints + test via `/docs` Swagger UI).
   - Step 4: `frontend/src/features/` (build mobile-first UI + `localStorage` drafts + versioned polling).
   - Step 5: Deploy `backend/` to Render Free and `frontend/` to Vercel/Cloudflare Pages.
