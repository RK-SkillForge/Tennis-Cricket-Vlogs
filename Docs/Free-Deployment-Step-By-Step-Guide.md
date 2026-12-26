# Step-by-Step Guide: 100% Free ($0 / ₹0) Website Deployment

> **Cost & Architecture Reference:** [Cloud-And-Free-Deploy-Costs.md](file:///d:/System%20Design/System%20Design%20-%20Practices/Tennis%20Cricket%20Challenges/Docs/Cloud-And-Free-Deploy-Costs.md)  
> **Local Dev Reference:** [How-To-Run-Frontend-And-Backend.md](file:///d:/System%20Design/System%20Design%20-%20Practices/Tennis%20Cricket%20Challenges/Docs/How-To-Run-Frontend-And-Backend.md)  
> **Deployment Log:** [deployment-log.md](file:///d:/System%20Design/System%20Design%20-%20Practices/Tennis%20Cricket%20Challenges/logs/deployment-log.md)

This guide walks you through deploying **Tennis Cricket Challenges** (`frontend/` + `backend/` + database) completely **free ($0 / ₹0 per month)** with **no credit card required** on the core free-tier stack defined in `Docs/Cloud-And-Free-Deploy-Costs.md`.

---

## Architecture Overview (What You Are Deploying)

1. **Database:** **MongoDB Atlas M0 (Free)** — 512 MB storage, 500 connections.
2. **Backend (`backend/`):** **Render Free Web Service** — FastAPI + Uvicorn (`0.1 CPU`, `512 MB RAM`, 750 free hours/month).
3. **Frontend (`frontend/`):** **Cloudflare Pages (Free)** *(recommended for unlimited static bandwidth & commercial flexibility)* or **Vercel Hobby (Free)**.

---

## Step 0: Prepare Your GitHub Repository

1. Make sure your project is pushed to a **GitHub** repository (public or private).
2. Confirm your `.gitignore` excludes `.env`, `backend/.venv/`, and `frontend/node_modules/` so secrets and heavy dependencies are never pushed.
3. Verify the folder layout at your repo root:
   - `backend/requirements.txt` and `backend/app/main.py`
   - `frontend/package.json` and `frontend/vite.config.js`

---

## Step 1: Set Up the Free Database (MongoDB Atlas M0)

1. Go to [mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas) and sign up / log in.
2. Click **Create** → choose **M0 (Free)** ($0/month).
3. Select **AWS** and the region closest to your users (e.g., **Mumbai `ap-south-1`** for India).
4. Name your cluster (e.g., `tennis-cricket-free`) and click **Create Deployment**.
5. **Create Database User:**
   - Go to **Database Access** → **Add New Database User**.
   - Choose **Password** authentication, enter a username (e.g., `tc_app_user`) and a strong password.
   - Grant **Read and write to any database** (or scope `readWrite` to `tennis_cricket`).
   - *Tip:* Avoid special characters like `@`, `#`, `:`, `/` in the password, or URL-encode them later.
6. **Allow Network Access:**
   - Go to **Network Access** → **Add IP Address**.
   - Click **Allow Access from Anywhere** (`0.0.0.0/0`) so Render's dynamic IP addresses can connect.
7. **Copy Your Connection String:**
   - Go to **Database** → **Connect** → **Drivers** (Python).
   - Copy the URI, e.g.:
     ```text
     mongodb+srv://<username>:<password>@<cluster>.mongodb.net/tennis_cricket?retryWrites=true&w=majority
     ```
   - Replace `<username>` and `<password>` with your actual credentials.
   - Note: On first startup, `backend/app/main.py` automatically connects, creates indexes, and seeds the default config and 20 challenges via `seed_default_config` and `seed_default_challenges`.

---

## Step 2: Deploy the Backend (Render Free Web Service)

1. Go to [render.com](https://render.com/) and sign up / log in with **GitHub**.
2. Click **New +** → **Web Service**.
3. Connect your GitHub repository.
4. Configure the service settings:
   - **Name:** `tennis-cricket-api` (or any name you like)
   - **Region:** Choose the closest region to your MongoDB Atlas cluster (e.g., **Singapore** if Atlas is in Mumbai).
   - **Root Directory:** `backend`
   - **Runtime:** `Python 3`
   - **Build Command:**
     ```bash
     pip install -r requirements.txt
     ```
   - **Start Command:**
     ```bash
     uvicorn app.main:app --host 0.0.0.0 --port $PORT
     ```
   - **Instance Type:** **Free** ($0/month, 750 hours/month).
5. **Add Environment Variables** (under **Environment** tab):
   - `MONGODB_URI` = `mongodb+srv://<username>:<password>@<cluster>.mongodb.net/tennis_cricket?retryWrites=true&w=majority`
   - `DATABASE_NAME` = `tennis_cricket`
   - `ENVIRONMENT` = `production`
   - `CORS_ORIGINS` = `http://localhost:5173` *(temporary; you will update this with your live frontend URL in Step 4)*
   - `HOST_TOKEN_SECRET` = any long random secret string (e.g., generated via `python -c "import secrets; print(secrets.token_urlsafe(32))"`)
6. Click **Deploy Web Service**.
7. **Verify Backend:**
   - Once the deploy shows **Live**, open `https://<your-render-service>.onrender.com/health` in your browser.
   - You should see: `{"status":"ok"}`.
   - You can also open `https://<your-render-service>.onrender.com/docs` to inspect the Swagger API docs.

---

## Step 3: Deploy the Frontend (Cloudflare Pages Free — Recommended)

> **Why Cloudflare Pages?** As noted in [Cloud-And-Free-Deploy-Costs.md](file:///d:/System%20Design/System%20Design%20-%20Practices/Tennis%20Cricket%20Challenges/Docs/Cloud-And-Free-Deploy-Costs.md), Cloudflare Pages Free has **unlimited static bandwidth** and allows future commercial use (unlike Vercel Hobby).

### Option A: Cloudflare Pages (Recommended)
1. Go to [dash.cloudflare.com](https://dash.cloudflare.com/) and sign up / log in.
2. In the left sidebar, go to **Workers & Pages** → **Create** → **Pages** → **Connect to Git**.
3. Select your GitHub repository.
4. Configure build settings:
   - **Production branch:** `main` (or your default branch)
   - **Framework preset:** `Vite` (or `None`)
   - **Root directory:** `frontend`
   - **Build command:**
     ```bash
     npm run build
     ```
   - **Build output directory:** `dist`
5. **Add Environment Variable:**
   - `VITE_API_BASE_URL` = `https://<your-render-service>.onrender.com` *(no trailing `/`)*
6. Click **Save and Deploy**.
7. Copy your live frontend URL (e.g., `https://tennis-cricket-challenges.pages.dev`).

### Option B: Vercel Hobby (Alternative)
1. Go to [vercel.com](https://vercel.com/) → **Add New Project** → import your GitHub repo.
2. Set **Root Directory** to `frontend`, **Build Command** to `npm run build`, **Output Directory** to `dist`.
3. Add `VITE_API_BASE_URL` = `https://<your-render-service>.onrender.com` (no trailing `/`).
4. Deploy and copy your `https://<your-app>.vercel.app` URL.

---

## Step 4: Connect Frontend & Backend (Update CORS)

Browsers block API requests if the backend does not explicitly allow your frontend's domain.

1. Go back to **Render** → your `tennis-cricket-api` service → **Environment**.
2. Update `CORS_ORIGINS` to your live frontend URL (no trailing slash):
   ```text
   https://tennis-cricket-challenges.pages.dev
   ```
   *(If you want both local dev and production to work, use a comma-separated list: `https://tennis-cricket-challenges.pages.dev,http://localhost:5173`)*
3. Save changes and wait ~1–2 minutes for Render to redeploy with the new variable.

---

## Step 5: End-to-End Verification Checklist

1. Open your live frontend URL (`https://...pages.dev` or `https://...vercel.app`).
2. Open Browser DevTools (`F12`) → **Network** & **Console** tabs.
3. Verify there are **no CORS errors** or `404` network errors.
4. Create a test match / run a toss / load challenges and confirm data persists across a page refresh.
5. Record your deployed URLs, status, and any notes in [logs/deployment-log.md](file:///d:/System%20Design/System%20Design%20-%20Practices/Tennis%20Cricket%20Challenges/logs/deployment-log.md).

---

## Step 6: Optional Free Uptime & Wake-Up Setup

- **UptimeRobot (Free):** Monitor `https://<your-render-service>.onrender.com/health` every 5–14 minutes if you want uptime alerts.
- **Note on Render Free Sleep:** Render's free tier sleeps after 15 minutes of inactivity and takes ~20–50 seconds to cold-start on the first request. Keep **only 1 free web service** in your Render account so the 750 free hours/month cover the whole month.

---

## Common Troubleshooting

| Issue | Likely Cause | Fix |
| :--- | :--- | :--- |
| **CORS blocked in browser** | `CORS_ORIGINS` on Render doesn't match exact frontend URL (or has a trailing `/`) | Set `CORS_ORIGINS` to exact `https://your-site.pages.dev` without trailing `/` and redeploy Render |
| **Frontend calls `localhost:8000`** | `VITE_API_BASE_URL` wasn't set before building | Add `VITE_API_BASE_URL` in Cloudflare/Vercel env vars and trigger a **new build/deploy** |
| **Render build/start fails** | Wrong Root Directory or missing dependency | Confirm Root Directory is `backend` and Start Command is `uvicorn app.main:app --host 0.0.0.0 --port $PORT` |
| **MongoDB connection timeout** | Atlas IP allowlist missing `0.0.0.0/0` or unencoded password | Add `0.0.0.0/0` in Atlas **Network Access** and URL-encode special characters in `MONGODB_URI` |
