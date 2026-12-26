# Scale, Load & Free-Deploy Capacity Analysis

> **Scope:** Based on the actual implementation in `backend/` and `frontend/` and the **$0/month free-tier deployment stack** documented in [Cloud-And-Free-Deploy-Costs.md](file:///d:/System%20Design/System%20Design%20-%20Practices/Tennis%20Cricket%20Challenges/Docs/Cloud-And-Free-Deploy-Costs.md).

---

## 1. Executive Summary: How Much Can Your App Handle for $0?

Your application is well-engineered for a **$0/month free deployment** (Cloudflare Pages Free + Render Free + MongoDB Atlas M0 Free). Because static assets are offloaded to a CDN and live polling uses an in-memory version cache (`match_version_cache`), **most requests never touch MongoDB**.

| Metric | Comfortable Free-Tier Capacity | Hard / Burst Ceiling (Before Degradation) | Primary Bottleneck |
| :--- | :--- | :--- | :--- |
| **Daily Active Users (DAU)** | **1,000 – 5,000 DAU** | **~10,000 DAU** (spread across the day) | Render Free CPU (`0.1 vCPU`) & Atlas M0 egress |
| **Concurrent Live Spectators** | **80 – 150 concurrent viewers** | **~200 – 250 concurrent viewers** | Render Free `0.1 vCPU` + `4s` polling (`0.25 RPS/viewer`) |
| **Concurrent Active Matches** | **50 – 150 live matches** | **512 matches** (in-memory cache cap) | `match_version_cache` (`maxsize=512`) |
| **Matches Stored (60-Day TTL)** | **Up to 600 – 800 matches/day** | **~45,000 – 50,000 active matches** | Atlas M0 `512 MB` storage cap |
| **API Requests / Day** | **50,000 – 200,000 req/day** | **~500,000+ req/day** (if mostly cached) | Render Free `0.1 vCPU` (~20–40 cached RPS) |
| **Users on Same Wi-Fi / Hotspot** | **Up to 3 live-polling users/IP** | **4 users/IP** (hits `429` at `60 req/min`) | `slowapi` global `60/minute` per-IP limit |

---

## 2. Free-Tier Infrastructure Limits (Your Deployment Stack)

1. **Frontend — Cloudflare Pages (Free) or Vercel Hobby ($0)**
   - **Cloudflare Pages Free:** Unlimited static requests and unlimited bandwidth for your React + Vite SPA (`frontend/`).
   - **Vercel Hobby:** `100 GB/month` bandwidth, non-commercial use only.
   - **Impact on Scale:** Frontend page loads, UI assets, and icons cost **0 backend CPU** and **0 database reads**.

2. **Backend — Render Free Web Service ($0)**
   - **Specs:** `0.1 vCPU`, `512 MB RAM`, `750 free hours/month` across the workspace (enough for 1 service 24/7 = 744 hours).
   - **Sleep Behavior:** Spins down after **15 minutes of zero traffic**; next request takes **~20–50 seconds** to cold-start.
   - **Impact on Scale:** Single Python/FastAPI process. Async FastAPI handles I/O well, but `0.1 vCPU` caps sustained throughput to roughly **20–40 RPS** for cached JSON endpoints and **5–15 RPS** for uncached DB queries.

3. **Database — MongoDB Atlas M0 Free Tier ($0)**
   - **Specs:** `512 MB` storage, `500` max concurrent connections, `100 ops/sec` throughput cap, `10 GB / 7 days` data transfer (egress) cap.
   - **Inactivity Rule:** Pauses after **30 days** of zero database activity.
   - **Impact on Scale:** Because Motor's default `AsyncIOMotorClient` uses up to `100` connections per backend instance, your single Render instance will never hit the `500` connection limit. The real limits are `512 MB` storage, `100 ops/sec`, and `10 GB/week` egress.

---

## 3. Codebase-Level Scale & Bottleneck Breakdown

### A. In-Memory Caching (`backend/app/core/cache.py`)
Your backend uses `cachetools.TTLCache` to keep MongoDB Atlas M0 reads near zero:
- **`config_cache`** (`maxsize=4`, `ttl=3600s` / 1 hour): Serves `GET /api/v1/config` from RAM (**0 DB reads**).
- **`challenges_cache`** (`maxsize=32`, `ttl=3600s` / 1 hour): Serves the 20 predefined challenges in `GET /api/v1/challenges` from RAM (**0 DB reads**). Note: passing `?match_id=...` queries MongoDB for custom challenges.
- **`match_version_cache`** (`maxsize=512`, `ttl=300s` / 5 minutes): Serves `GET /api/v1/matches/{match_id}/events?since_version=N` from RAM (**0 DB reads**).
  - **Capacity:** 512 matches × ~5–10 KB = **~2.5–5 MB RAM** (less than 1% of Render's 512 MB RAM).
  - **Limit:** If more than **512 matches** are actively polled within a 5-minute window, older matches are evicted and fall back to a MongoDB `find_one`.

### B. Live Event Polling (`frontend/src/features/event-log/usePollEvents.js`)
- Each open Event Log tab polls `GET /api/v1/matches/{match_id}/events` every **`4000 ms` (4 seconds)** = **`15 requests/minute` (`0.25 RPS`) per viewer**.
- **Smart Optimization Already Built In:** Polling automatically pauses when `document.hidden` is true (tab minimized or phone screen off), and immediately polls once when the user returns.
- **Scale Math:**
  - `10` concurrent live viewers = `2.5 RPS`
  - `80` concurrent live viewers = `20 RPS` (comfortable on Render Free)
  - `150` concurrent live viewers = `37.5 RPS` (near Render Free `0.1 vCPU` ceiling)

### C. Rate Limiter Caveat (`backend/app/main.py`)
- `slowapi` is configured with `default_limits=["60/minute"]` keyed by client IP (`get_remote_address`).
- **Important Ground-Level Bottleneck:** At a local tennis cricket match, if **4 or more friends share the same mobile hotspot or ground Wi-Fi** (same public IP) and all watch the live Event Log (`15 req/min` each), their combined traffic is `4 × 15 = 60 req/min` — **hitting `429 Too Many Requests`**.
- **Easy Fix (if needed):** Exempt `GET /matches/{match_id}/events` from the `60/minute` global limit (or give it a higher limit like `300/minute` per IP) while keeping `60/minute` (or stricter) on `POST` write routes.

### D. Uncached Match Reads (`backend/app/services/match_service.py` & `useLiveMatch.js`)
- `get_match()` (`GET /api/v1/matches/{match_id}`) always queries MongoDB directly (it does not read from `match_version_cache`).
- In `useLiveMatch.js`, the host triggers `refreshMatch()` on page load and after every turn, swap, or impact player action.
- **Impact:** For normal match play (11–22 turns per match), this is only ~15–25 DB reads per match—negligible. However, if many spectators repeatedly reload `LiveMatchPage`, each reload does 1 MongoDB read (~5–10 KB). Atlas M0's `10 GB / 7 days` egress allows ~140,000 full match fetches/day.

### E. Database Storage & Auto-Cleanup (`backend/app/core/database.py`)
- `ensure_indexes()` creates a **TTL index on `matches.created_at`** with `match_ttl_days = 60` (`60 days`).
- **Storage Math:**
  - Average match document (2 teams of up to 11 players + event logs) ≈ `5–15 KB` (avg `~10 KB`).
  - `512 MB` Atlas M0 capacity ÷ `10 KB` ≈ **~45,000–50,000 stored matches** (after accounting for indexes and `challenges`).
  - With 60-day auto-deletion, your app can sustain **~600–800 new matches every single day** indefinitely without hitting the `512 MB` limit.

---

## 4. Real-World Scenarios: What Can You Run on $0?

| Scenario | Traffic Profile | Works Smoothly on $0 Free Tier? | Notes |
| :--- | :--- | :--- | :--- |
| **Friend Group / Weekend Matches** | 5–20 matches/day, 10–30 concurrent viewers | **Yes — Effortless** | Only watch out for Render's 15-min cold start (20–50s wake-up) and >3 viewers on the same hotspot IP. |
| **Local Club / Weekend Tournament** | 50–100 matches/day, 50–120 concurrent viewers | **Yes — Comfortable** | Raise/exempt `slowapi` limit on `/events` if spectators share ground Wi-Fi. |
| **City-Wide / Viral Community Launch** | 500 matches/day, 150–300+ concurrent viewers | **At the Limit** | Render `0.1 vCPU` will throttle above ~35–40 RPS; upgrade Render Free → **Starter ($7/mo)** to remove cold starts and get `0.5 vCPU`. |

---

## 5. Top 3 Free Optimizations to Maximize Capacity (No Paid Upgrade Needed)

1. **Exempt or Raise Rate Limit on `GET /events` (`backend/app/main.py`):**
   Currently `60/minute` per IP blocks `4+` spectators sharing one hotspot/Wi-Fi. Increasing `/events` to `300/minute` per IP (while keeping `POST` endpoints at `30–60/minute`) prevents false `429` errors at the ground.
2. **Keep `GET /matches/{match_id}` Cached or Polled Only on Version Change:**
   `LiveMatchPage` can rely on `usePollEvents` version changes to know when to call `refreshMatch()`, avoiding redundant full-document MongoDB reads.
3. **Warm Up Render Before a Match:**
   Because Render Free sleeps after 15 minutes of inactivity, opening the app ~1 minute before the toss wakes the backend so players don't wait 20–50 seconds during the toss.
