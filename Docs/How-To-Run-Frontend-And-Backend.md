# How to Run Frontend & Backend (Local + Free ₹0 Deployment)

This guide explains **how to run both `frontend/` (React + Vite) and `backend/` (FastAPI + Python + MongoDB)** together, **why common connection issues happen**, and **how to fix them**.

---

## 1. Prerequisites (Install Once)

- **Python 3.11+** (for FastAPI backend)
- **Node.js 18+ & npm** (for React + Vite frontend)
- **MongoDB Atlas M0 Free Account** (free 512 MB cloud database — no credit card required)

---

## 2. Running Locally (Two Terminals Side-by-Side)

Because React and FastAPI are two separate servers during development, **you must run them in two separate terminals**:

### Terminal 1 — Backend (`FastAPI` on `http://localhost:8000`)

```powershell
cd backend

# 1. Create and activate a virtual environment (Windows PowerShell)
python -m venv .venv
.\.venv\Scripts\Activate.ps1

# 2. Install dependencies (once requirements.txt is created)
pip install -r requirements.txt

# 3. Run the FastAPI server with auto-reload
uvicorn app.main:app --reload --port 8000
```

- **Verify backend:** Open `http://localhost:8000/docs` in your browser to see FastAPI's interactive Swagger UI.

### Terminal 2 — Frontend (`React + Vite` on `http://localhost:5173`)

```powershell
cd frontend

# 1. Install npm packages (once package.json is created)
npm install

# 2. Start the Vite dev server
npm run dev
```

- **Verify frontend:** Open `http://localhost:5173` in your browser.

---

## 3. Environment Variables (`.env`) Required to Connect Both

Create `.env` files locally (never commit `.env` to Git; only commit `.env.example`):

**`backend/.env`**

```env
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/tennis_cricket?retryWrites=true&w=majority
CORS_ORIGINS=http://localhost:5173
ENVIRONMENT=development
```

**`frontend/.env`**

```env
VITE_API_BASE_URL=http://localhost:8000
```

---

## 4. Why Things Break When Running Both & How to Fix Them

| Problem You Might Hit                                                                | Why It Happens                                                                                                                                                                                                          | How to Fix It                                                                                                                                                                                        |
| :----------------------------------------------------------------------------------- | :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **1. CORS Error in Browser Console** (`Access-Control-Allow-Origin` blocked) | Frontend runs on `http://localhost:5173` (or `*.vercel.app`) and backend runs on `http://localhost:8000` (or `*.onrender.com`). Browsers block cross-origin requests unless the backend explicitly allows them. | In `backend/app/main.py`, configure FastAPI `CORSMiddleware` using `CORS_ORIGINS` from `.env` (include `http://localhost:5173` locally and `https://your-app.vercel.app` in production). |
| **2. `404` or `Network Error` on API Calls**                               | `VITE_API_BASE_URL` is missing, has a trailing slash (`/`), or Vite wasn't restarted after editing `.env`.                                                                                                        | Ensure `VITE_API_BASE_URL=http://localhost:8000` (no trailing slash) and **restart `npm run dev`** whenever you change `frontend/.env`.                                                  |
| **3. MongoDB `ServerSelectionTimeoutError`**                                 | MongoDB Atlas blocks unknown IPs by default, or `<password>` contains special characters (`@`, `#`, `:`) that aren't URL-encoded.                                                                               | In MongoDB Atlas → **Network Access**, allow your IP (or `0.0.0.0/0` for Render's dynamic IPs). URL-encode special characters in the password.                                              |
| **4. PowerShell `Activate.ps1` Execution Policy Error**                      | Windows PowerShell blocks local `.ps1` scripts by default.                                                                                                                                                            | Run `Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned` once, then run `.\.venv\Scripts\Activate.ps1`.                                                                        |
| **5. `20–50s` Delay on First Load (Production)**                            | Render's ₹0 Free Web Service puts the backend to sleep after 15 minutes of inactivity.                                                                                                                                 | This is normal on the free tier. Show the Phase 4 *"Waking up match server..."* banner, or open the app 1 minute before the match toss.                                                            |
| **6. `ModuleNotFoundError: No module named 'app'`**                          | `uvicorn` was launched from the project root instead of inside `backend/`.                                                                                                                                          | Always `cd backend` first before running `uvicorn app.main:app --reload`.                                                                                                                        |

---

## 5. Free ₹0 Production Deployment Summary

1. **Database (MongoDB Atlas M0):** Create a free cluster → copy connection string → add `0.0.0.0/0` in Network Access.
2. **Backend (Render Free Web Service):** Connect your GitHub repo → set **Root Directory** to `backend` → Build Command: `pip install -r requirements.txt` → Start Command: `uvicorn app.main:app --host 0.0.0.0 --port $PORT` → add `MONGODB_URI` & `CORS_ORIGINS` env vars.
3. **Frontend (Vercel Hobby or Cloudflare Pages):** Connect your GitHub repo → set **Root Directory** to `frontend` → Build Command: `npm run build` → Output Directory: `dist` → add `VITE_API_BASE_URL=https://your-api.onrender.com`.
4. **Update Backend CORS:** Copy your live `https://your-app.vercel.app` URL into Render's `CORS_ORIGINS` environment variable and redeploy.
