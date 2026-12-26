# Tennis Cricket Challenges

A lightweight, mobile-first, zero-login web application for organizing and running interactive tennis-ball cricket challenge matches—with random player/challenge pairing, unbiased first-turn toss, conditional swap lifelines, Impact Player substitutions, and real-time event tracking on a **$0/month free-tier architecture**.

---

## 1. Architecture & Design Documents

| Document | Purpose | Link |
| :--- | :--- | :--- |
| **High-Level Design (HLD)** | Requirements, scale estimation, 4-service architecture, DB/API design, trade-offs | [Tennis_Cricket_Challenges_HLD.docx](file:///d:/System%20Design/System%20Design%20-%20Practices/Tennis%20Cricket%20Challenges/System-Design/High-Level-Design/Tennis_Cricket_Challenges_HLD.docx) |
| **Low-Level Design (LLD)** | Feature-wise LLD (Easy → Hard), MongoDB indexes, API error codes, file mapping | [Tennis_Cricket_Challenges_LLD.docx](file:///d:/System%20Design/System%20Design%20-%20Practices/Tennis%20Cricket%20Challenges/System-Design/Low-Level-Design/Tennis_Cricket_Challenges_LLD.docx) |
| **Tech Stack Review** | Why React + FastAPI + Python + MongoDB fits the HLD & safeguards | [Tech-Stack-Review.md](file:///d:/System%20Design/System%20Design%20-%20Practices/Tennis%20Cricket%20Challenges/Docs/Tech-Stack-Review.md) |
| **Cloud & $0 Cost Plan** | Stage 0–3 cost model (USD & INR), Atlas/Render/Cloudflare limits & triggers | [Cloud-And-Free-Deploy-Costs.md](file:///d:/System%20Design/System%20Design%20-%20Practices/Tennis%20Cricket%20Challenges/Docs/Cloud-And-Free-Deploy-Costs.md) |
| **Folder Structure Guide** | Monorepo conventions, dependency rules, PascalCase frontend & Python backend | [Folder-Structure-Guide.md](file:///d:/System%20Design/System%20Design%20-%20Practices/Tennis%20Cricket%20Challenges/Docs/Folder-Structure-Guide.md) |
| **Feature-to-File Code Map** | Exact guide showing which code belongs in every scaffolded file | [Feature-Implementation-Map.md](file:///d:/System%20Design/System%20Design%20-%20Practices/Tennis%20Cricket%20Challenges/Docs/Feature-Implementation-Map.md) |
| **How to Run Locally & Deploy** | Terminal setup, `.env` variables (you create locally), CORS fixes, `$0` deploy | [How-To-Run-Frontend-And-Backend.md](file:///d:/System%20Design/System%20Design%20-%20Practices/Tennis%20Cricket%20Challenges/Docs/How-To-Run-Frontend-And-Backend.md) |
| **UI Mockups** | Mobile-first Match & Team Setup reference screen | [UI/Match & Team Setup/screen.png](file:///d:/System%20Design/System%20Design%20-%20Practices/Tennis%20Cricket%20Challenges/UI/Match%20%26%20Team%20Setup/screen.png) |

---

## 2. Tech Stack ($0 Free-Tier)

- **Frontend:** React + Vite SPA (`frontend/`) → Deploy to **Cloudflare Pages** (unlimited static bandwidth) or **Vercel Hobby** (`$0`).
- **Backend:** Python + FastAPI modular monolith (`backend/`) → Deploy to **Render Free Web Service** (`$0`).
- **Database:** MongoDB Atlas **M0 Free Tier** (`512 MB`, `500` connections, `$0`).
- **Cache & Rate Limit:** In-memory Python cache (`cachetools`) + `slowapi` middleware (`$0`).

---

## 3. Feature Roadmap (Easy → Hard)

| Order | Difficulty | Feature | Guide |
| :---: | :--- | :--- | :--- |
| **01** | Easy | Platform Config & Community (icons, UPI, WhatsApp, `LIFELINE_RULES`) | [01-Platform-Config-And-Community.md](file:///d:/System%20Design/System%20Design%20-%20Practices/Tennis%20Cricket%20Challenges/Feature-Based-Guide/01-Platform-Config-And-Community.md) |
| **02** | Easy–Medium | Challenges Catalog & Custom (20 default challenges + filters + custom add) | [02-Challenges-Catalog-And-Custom.md](file:///d:/System%20Design/System%20Design%20-%20Practices/Tennis%20Cricket%20Challenges/Feature-Based-Guide/02-Challenges-Catalog-And-Custom.md) |
| **03** | Medium | Team & Match Setup (1–11 players, Impact toggle, schedule, `localStorage` drafts) | [03-Team-And-Match-Setup.md](file:///d:/System%20Design/System%20Design%20-%20Practices/Tennis%20Cricket%20Challenges/Feature-Based-Guide/03-Team-And-Match-Setup.md) |
| **04** | Medium–Hard | Random Pairing & First-Turn Toss (`O(1)` queues + `secrets.choice` toss) | [04-Random-Pairing-And-First-Turn-Toss.md](file:///d:/System%20Design/System%20Design%20-%20Practices/Tennis%20Cricket%20Challenges/Feature-Based-Guide/04-Random-Pairing-And-First-Turn-Toss.md) |
| **05** | Hard | Lifelines Swap & Impact Player (atomic `find_one_and_update` + `deque` + `409`) | [05-Lifelines-Swap-And-Impact-Player.md](file:///d:/System%20Design/System%20Design%20-%20Practices/Tennis%20Cricket%20Challenges/Feature-Based-Guide/05-Lifelines-Swap-And-Impact-Player.md) |
| **06** | Hard | Live Event Log & Resilience (versioned polling, 0-DB-read cache, TTL index) | [06-Live-Event-Log-And-Resilience.md](file:///d:/System%20Design/System%20Design%20-%20Practices/Tennis%20Cricket%20Challenges/Feature-Based-Guide/06-Live-Event-Log-And-Resilience.md) |

---

## 4. Naming & Scaffolding Conventions

- **Frontend (`frontend/src/`):**
  - `pages/` and `components/` and feature UI `.jsx` files use **PascalCase** (capital first letter), e.g., `MatchSetupPage.jsx`, `TeamIconPicker.jsx`, `TeamSetupCard.jsx`.
  - Hooks, API clients, and utilities use **camelCase**, e.g., `useMatchDraft.js`, `matchesApi.js`, `storage.js`.
- **Backend (`backend/app/`):**
  - Standard Python **snake_case** modules (`config_service.py`, `gameplay_service.py`, `test_lifelines.py`).
- **Environment Files:** No `.env` files are committed or pre-created; create `backend/.env` and `frontend/.env` locally following [How-To-Run-Frontend-And-Backend.md](file:///d:/System%20Design/System%20Design%20-%20Practices/Tennis%20Cricket%20Challenges/Docs/How-To-Run-Frontend-And-Backend.md).
