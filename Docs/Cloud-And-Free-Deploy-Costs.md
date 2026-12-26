# Cloud, Infrastructure & $0 Free-Deploy Cost Architecture

> **Source HLD:** [Tennis_Cricket_Challenges_HLD.docx](file:///d:/System%20Design/System%20Design%20-%20Practices/Tennis%20Cricket%20Challenges/System-Design/High-Level-Design/Tennis_Cricket_Challenges_HLD.docx)  
> **Framework:** [02-Cloud-AI-Costs.md](file:///d:/System%20Design/System%20Design%20-%20Practices/Tennis%20Cricket%20Challenges/Prompt-Template/1-Foundation/02-Cloud-AI-Costs.md)  
> **Pricing & FX Checked:** December 25, 2026 (`1 USD ≈ ₹92.90 INR`)  
> **Target:** **$0 / ₹0 per month** for Prototype & Early Production (Stage 0–1)

---

## A. Executive Recommendation

You **can deploy Tennis Cricket Challenges 100% free ($0 / ₹0 per month)** on day one using a **3-component free-tier stack**:

1. **Frontend (Static React SPA + Assets):** **Cloudflare Pages (Free)** *(recommended over Vercel Hobby for unlimited static bandwidth)* or **Vercel Hobby ($0)**.
2. **Backend (Single FastAPI Modular Monolith):** **Render Free Web Service ($0)** (750 hrs/mo, 0.1 CPU, 512 MB RAM).
3. **Database:** **MongoDB Atlas M0 Free Tier ($0)** (512 MB storage, 500 connections, 100 ops/sec).
4. **AI APIs:** **None ($0 / ₹0)** — all matchmaking, 20 default challenges, and unbiased tosses (`secrets.choice`) run deterministically/pseudo-randomly in Python without LLM calls.

### What NOT to Build Yet
- Do **not** deploy 4 separate microservices, Kubernetes, AWS NAT Gateways, managed Redis, or WebSocket clusters at Stage 0–1.
- Do **not** add user file/media uploads (`50 GB` media would immediately break every free tier).

### Critical $0-Budget FinOps Warnings
1. **Atlas M0 10 GB / 7-Day Egress Cap:** Your HLD estimates `200k req/day × 10 KB = 2 GB/day` (`14 GB/week`). If every poll hits MongoDB directly, you will **exceed Atlas M0's 10 GB/7-day transfer limit**. Serving `app_config` + the 20 default challenges statically and using FastAPI's in-memory `version` cache on `/events?since_version=N` is **mandatory** to cut DB egress by ~75–85%.
2. **Atlas M0 512 MB Storage Cap:** `50,000 matches × 10 KB ≈ 500 MB` (plus indexes). A **MongoDB TTL index** (auto-deleting completed matches after 30–60 days) is mandatory.
3. **Render 15-Minute Sleep:** Free web services spin down after 15 minutes of zero traffic and take ~20–50 seconds to cold-start.

---

## B. Architecture Overview ($0 Free-Tier Flow)

```mermaid
flowchart LR
    U["Mobile User / Browser<br/>(localStorage Drafts)"] -->|HTTPS Static + Assets| CDN["Cloudflare Pages / Vercel<br/>($0 Static CDN)"]
    U -->|HTTPS REST + 3-5s Versioned Poll| API["Render Free Web Service<br/>FastAPI Modular Monolith + slowapi<br/>(0.1 CPU, 512 MB RAM)"]
    API -->|Cache Hit: config, challenges, version| MEM["In-Memory Cache<br/>(cachetools / dict, $0)"]
    API -->|Cache Miss / Atomic Writes| DB["MongoDB Atlas M0<br/>(512 MB, 500 Conns, $0)"]
```

- **Trust Boundaries:** Public internet → CDN/FastAPI (`slowapi` rate limit + CORS + per-match `host_token` on writes) → MongoDB Atlas (TLS + IP/credential auth).
- **Synchronous vs. Asynchronous:** All gameplay actions (`/turns/random`, `/lifelines/swap`, `/impact-player`) are synchronous REST calls with atomic `find_one_and_update`. Live updates use stateless **versioned polling** (`GET /events?since_version=N`).

---

## C. Stage-by-Stage Service Matrix

| Layer | Service & Provider | Purpose | Stage 0 (Prototype) | Stage 1 (Early Prod) | Stage 2 (Growth) | Stage 3 (Large Scale) | Adoption Trigger | Simpler Alternative |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Frontend CDN** | **Cloudflare Pages** (Free) | Host React SPA, icons, static config | **Required ($0)** | **Required ($0)** | **Keep ($0)** | **Keep / Pro ($0–$20)** | Day 1 | Vercel Hobby ($0, 100 GB cap, non-commercial) |
| **Backend Compute** | **Render Web Service** (Free → Starter → Pro) | Host FastAPI modular monolith + `slowapi` | **Required ($0)** | **Required ($0)** | **Upgrade ($7/mo)** | **Scale ($25–$110/mo)** | Cold starts hurt UX or >7 RPS | Railway / Fly.io / Koyeb |
| **Database** | **MongoDB Atlas** (M0 → Flex → M10) | Store `matches`, `challenges`, `app_config` | **Required ($0)** | **Required ($0)** | **Upgrade ($8–$30/mo)** | **Upgrade (~$58/mo)** | >400 MB data, >100 ops/s, or >8 GB/wk DB egress | PostgreSQL (Neon/Supabase) |
| **Cache** | **In-Memory Python** (`cachetools`) → **Upstash Redis** | Cache `app_config`, 20 challenges, `version` | **In-Memory ($0)** | **In-Memory ($0)** | **Upstash ($0–$10/mo)** | **Managed Redis ($10–$15/mo)** | Scaling to >1 backend instance | In-memory only (single instance) |
| **Rate Limit / WAF** | **`slowapi`** (FastAPI) + Cloudflare | Prevent bot spam & abuse | **Required ($0)** | **Required ($0)** | **Keep ($0)** | **Cloudflare WAF ($20/mo)** | Sustained DDoS / bot floods | FastAPI middleware only |
| **Monitoring / Logs** | Render Logs + Atlas Metrics + UptimeRobot Free | Health checks, error & quota alerts | **Required ($0)** | **Required ($0)** | **Add Sentry Free ($0)** | **Paid APM ($26+/mo)** | Need error traces / SLO alerts | Console logs only |
| **AI Services** | None | N/A (Deterministic / `secrets.choice`) | **Not Needed ($0)** | **Not Needed ($0)** | **Not Needed ($0)** | **Not Needed ($0)** | Only if AI commentary/summary added | N/A |

---

## D. Monthly Cost Model (USD & INR)

> **Exchange Rate:** `1 USD = ₹92.90 INR` (checked Dec 25, 2026). Taxes (e.g., 18% GST on foreign SaaS/cloud cards in India) and bank FX markups (~1–3.5%) are excluded from base provider prices.

### 1. Workload Scenarios (from HLD Page 2 & 16)
- **Low (Stage 0 Prototype):** 100 DAU, ~2,000 req/day (~0.02 avg RPS, <1 peak RPS), ~5 MB DB storage, ~0.02 GB/day bandwidth.
- **Expected (Stage 1 Free-Tier Target):** 10,000 DAU, ~200,000 req/day (~2.3 avg RPS, ~7 peak RPS), ~100–400 MB active DB storage (with 30-day TTL), ~2 GB/day bandwidth (~60 GB/mo; ~75% served by CDN/cache).
- **High (Stage 2 Growth — Triggers Paid Tier):** 25,000+ DAU, >500,000 req/day (>15–20 peak RPS), >512 MB DB storage or >10 GB/wk DB egress, zero cold-start tolerance.

### 2. Itemized Monthly Cost by Stage

| Line Item | Provider & Plan | Stage 0 (Low) | Stage 1 (Expected Free) | Stage 2 (Growth) | Stage 3 (Large Scale) | Pricing Type & Source |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Frontend + CDN** | Cloudflare Pages Free | **$0** (₹0) | **$0** (₹0) | **$0** (₹0) | **$0–$20** (₹0–₹1,858) | Free unlimited static bandwidth |
| **Backend Compute** | Render Web Service | **$0** (Free, 750h) | **$0** (Free, 750h) | **$7** (Starter, 0.5c/512MB) | **$50–$110** (Pro $25 + compute) | Fixed monthly + bandwidth overage ($0.15/GB) |
| **Database** | MongoDB Atlas | **$0** (M0, 512MB) | **$0** (M0, 512MB) | **$8–$30** (Flex, 5GB) | **$58** (M10, 2GB RAM/10GB) | M0 free; Flex ~$0.011/hr ($30 cap); M10 ~$0.08/hr |
| **Shared Cache** | In-Memory → Upstash Redis | **$0** | **$0** | **$0–$10** (Upstash) | **$15** (Managed Redis) | Free tier up to limits; pay-as-you-go |
| **Observability** | Render/Atlas + Sentry Free | **$0** | **$0** | **$0** | **$26** (Sentry Team) | Free tiers for early stages |
| **AI APIs** | None | **$0** | **$0** | **$0** | **$0** | No AI features in HLD |
| **Monthly Total (USD)** | | **$0 / mo** | **$0 / mo** | **$15–$47 / mo** | **$149–$229 / mo** | |
| **Monthly Total (INR)** | | **₹0 / mo** | **₹0 / mo** | **₹1,394–₹4,366 / mo** | **₹13,842–₹21,274 / mo** | At `₹92.90/USD` (excl. GST) |
| **Annual Total** | | **$0 (₹0)** | **$0 (₹0)** | **$180–$564 (₹16.7k–₹52.4k)** | **$1,788–$2,748 (₹166k–₹255k)** | |

### 3. Unit Economics (Stage 1 vs. Stage 2)
- **Stage 1 (10k DAU, 6M req/month):** **$0.00 / 1,000 requests**, **$0.00 / active user**.
- **Stage 2 (at $20/mo example — Render $7 + Atlas Flex $13):** **~$0.80 per 1,000 DAU** (at 25k DAU), **~$0.0013 per 1,000 API requests** (at 15M req/mo).
- **Biggest Bill Drivers if Uncontrolled:** (1) Uncached `/events` polling hitting MongoDB, (2) storing completed matches forever without TTL, (3) adding user-uploaded images/videos.

---

## E. Team & Maintenance Plan

| Stage | Team Size | Roles / Ownership | Operational Workload | Skills Required |
| :--- | :--- | :--- | :--- | :--- |
| **Stage 0–1 (Free)** | **1 person** (Part-time) | Solo full-stack developer (shared dev, deploy, DB monitoring) | **~1–2 hrs/week** (check Atlas 512 MB usage, Render logs, dependency updates) | Python/FastAPI, React/Vite, MongoDB Atlas basics |
| **Stage 2 (Growth)** | **1–2 people** | Full-stack dev + part-time DevOps/DB tuning | **~3–5 hrs/week** (index tuning, cache hit monitoring, Render/Atlas alerts) | Redis caching, MongoDB indexing, HTTP profiling |
| **Stage 3 (Scale)** | **2–4 people** | Backend/Platform, Frontend, shared SRE/Security | **~10–15 hrs/week** (on-call alerts, load testing, backup drills) | Multi-instance scaling, observability, WAF/security |

**Automation before hiring:** Automate CI/CD deploys (GitHub → Cloudflare Pages & Render), MongoDB TTL cleanup, and free uptime/storage alerts.

---

## F. Security & Reliability Plan ($0 Baseline)

- **Essential on Day 1 (Stage 1):**
  - **No-Auth Write Protection:** Generate unguessable `match_id` (`secrets.token_urlsafe(8)`) + return a `host_token` stored in the creator's `localStorage`, required on `POST` gameplay/swap/impact endpoints.
  - **Rate Limiting:** `slowapi` per-IP limits (stricter on `POST /matches` and `POST /challenges` than `GET /events`).
  - **Atomic Consistency:** Keep `find_one_and_update` preconditions on swaps and Impact Player to prevent double-tap corruption.
  - **Storage & Backup:** Add a **TTL index** on `created_at` / `completed_at` (e.g., 30–60 days). Note: Atlas M0 does **not** include automated cloud backups—export `challenges` and `app_config` seed JSON in Git so platform data is always recoverable.
  - **Ground Resilience:** Save match setup drafts in browser `localStorage` so Render cold starts or spotty 4G don't lose data.

---

## G. Implementation & Free-Deploy Sequence

1. **MongoDB Atlas M0 ($0):**
   - Create 1 M0 cluster in the region closest to your users (e.g., AWS `ap-south-1` Mumbai for Indian tennis cricket users).
   - Create DB user with least privilege (`readWrite` on `tennis_cricket` DB only), enable TLS, and restrict network access.
   - Seed `app_config` (`global_config`) and the 20 default `challenges`; create indexes `{ status: 1, scheduled_at: 1 }`, `{ type: 1, category: 1, difficulty: 1, match_id: 1 }`, and a TTL index on `matches`.
2. **Render Free Web Service ($0):**
   - Connect GitHub repo, deploy FastAPI (`uvicorn app.main:app --host 0.0.0.0 --port $PORT`).
   - Set `MONGODB_URI`, `CORS_ORIGINS`, and `APP_ENV` in Render Environment Variables (never commit secrets).
   - Expose `/health` endpoint for cold-start wake-up checks.
3. **Cloudflare Pages ($0) — or Vercel Hobby ($0):**
   - Connect GitHub repo, build React Vite SPA (`npm run build`, output `dist/`).
   - Set `VITE_API_BASE_URL` to your Render service URL.
   - Keep static assets (team icons, fallback config) in `public/` so CDN serves them at `$0` backend cost.

### Official Documentation & Pricing Sources (Checked Dec 25, 2026)
- Cloudflare Pages Limits & Pricing: https://developers.cloudflare.com/pages/platform/limits/
- Vercel Hobby Plan Limits: https://vercel.com/docs/limits/overview
- Render Free Tier & Compute Pricing: https://render.com/docs/free
- MongoDB Atlas M0 & Flex Limits/Pricing: https://www.mongodb.com/docs/atlas/reference/free-shared-limitations/

---

## H. Scaling & Migration Roadmap

| Current Limitation | Metric to Monitor | Trigger Threshold | Next Step | Added Cost | Migration Effort |
| :--- | :--- | :--- | :--- | :--- | :--- |
| Render 20–50 s cold starts | p95 first-request latency | Users complain of toss/match delays | Upgrade Render Free → **Starter** | **+$7/mo** (~₹650) | Zero code change (1-click) |
| Atlas M0 512 MB / 10 GB/wk egress | Atlas storage & data transfer | >400 MB used or >8 GB/wk egress | Tighten TTL (14–30d) → **Atlas Flex** | **+$8–$30/mo** (~₹743–₹2,787) | Zero code change (in-place tier change) |
| Single-instance in-memory cache | CPU >80% or >15 peak RPS | Need >1 FastAPI worker/instance | Add **Upstash Redis** for `version` cache | **$0–$10/mo** (~₹0–₹929) | Low (swap cache adapter) |
| 3–5 s polling delay | User feedback on live lag | Need `<100 ms` spectator push | Switch `/events` to **SSE** | **$0** (on paid Render) | Medium (FastAPI `StreamingResponse` + `EventSource`) |

---

## I. Risks & Open Questions

1. **Commercial Use Policy:** If you ever add ads, sponsorships, or paid features later, **Vercel Hobby** prohibits commercial use—**Cloudflare Pages Free** is safer for future flexibility.
2. **Atlas M0 Inactivity Pause:** Atlas pauses M0 clusters after **30 days of zero activity** (manual resume in dashboard). Regular weekly matches prevent this.
3. **Render 750-Hour Pool:** Keep **only 1 free web service** in your Render workspace so 750 hours covers a full 24/7 month (744 hours).
4. **Open Question:** Will matches be played mostly in **India** (choose Mumbai `ap-south-1` for Atlas + closest Render region like Singapore/Frankfurt) or globally? Regional placement keeps latency `< 200 ms`.
