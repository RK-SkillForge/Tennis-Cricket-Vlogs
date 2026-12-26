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

---

## Alternative: Always-On Hybrid Setup (Cloudflare Domain & Frontend + AWS Backend)

If you want to avoid **Render Free's 15-minute inactivity sleep** (cold starts) and you have **AWS credits (e.g., $200 credit)** or **AWS Free Tier**, running your **Frontend + Custom Domain on Cloudflare** and your **Backend on AWS** is a strong, production-grade hybrid architecture.

### Why This Approach Works Well
- **No Cold Starts:** Unlike Render Free, an AWS backend (EC2 / App Runner / Lightsail) stays **always-on 24/7**, so API requests respond immediately.
- **Best of Cloudflare:** Cloudflare Pages gives you **unlimited static bandwidth ($0)** for the React/Vite frontend, and Cloudflare DNS gives you **free SSL, DDoS protection, and custom domain routing** (`yourdomain.com` for frontend, `api.yourdomain.com` for backend).
- **Low Latency with MongoDB Atlas:** Because MongoDB Atlas M0 also runs on AWS (e.g., Mumbai `ap-south-1`), placing your AWS backend in the **same region (`ap-south-1`)** keeps database queries very fast.
- **Survives Months on $200 Credits:** A small instance like EC2 `t3.micro` / `t2.micro` or Lightsail costs roughly ~$5–$10/month, meaning $200 in AWS credits can easily cover **12+ months** if monitored properly.

### Hybrid Architecture Overview
1. **Domain & DNS:** **Cloudflare** (`yourdomain.com` → Frontend, `api.yourdomain.com` → AWS Backend)
2. **Frontend (`frontend/`):** **Cloudflare Pages (Free)**
3. **Backend (`backend/`):** **AWS EC2 (`t3.micro` / `t2.micro` Ubuntu)** *(or AWS App Runner)* running FastAPI + Uvicorn behind Nginx
4. **Database:** **MongoDB Atlas M0 (Free)** in the same AWS region (e.g., `ap-south-1`)

---

### Step A: Deploy the Backend on AWS (EC2 Example)

1. **Launch an EC2 Instance:**
   - Go to **AWS Console → EC2 → Launch Instance**.
   - **OS:** Ubuntu Server 24.04 LTS (or 22.04 LTS).
   - **Instance Type:** `t3.micro` or `t2.micro` (Free Tier eligible / low credit burn).
   - **Region:** Same as your MongoDB Atlas cluster (e.g., `ap-south-1` Mumbai).
   - **Security Group (Firewall):** Allow inbound ports:
     - `22` (SSH — restrict to your IP if possible)
     - `80` (HTTP) and `443` (HTTPS) from `0.0.0.0/0` (or Cloudflare IP ranges)
2. **Install Python, Git & Nginx on EC2:**
   ```bash
   sudo apt update && sudo apt install -y python3-pip python3-venv git nginx
   ```
3. **Clone Repo & Set Up Virtual Environment:**
   ```bash
   git clone https://github.com/<your-username>/<your-repo>.git
   cd <your-repo>/backend
   python3 -m venv .venv
   source .venv/bin/activate
   pip install -r requirements.txt
   ```
4. **Create Production `.env` File in `backend/`:**
   ```env
   MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/tennis_cricket?retryWrites=true&w=majority
   DATABASE_NAME=tennis_cricket
   ENVIRONMENT=production
   CORS_ORIGINS=https://yourdomain.com,https://www.yourdomain.com
   HOST_TOKEN_SECRET=<your-generated-random-secret>
   ```
5. **Run FastAPI as a Background Service (`systemd`) so It Stays Always-On:**
   Create `/etc/systemd/system/tennis-cricket-api.service`:
   ```ini
   [Unit]
   Description=Tennis Cricket Challenges FastAPI Backend
   After=network.target

   [Service]
   User=ubuntu
   WorkingDirectory=/home/ubuntu/<your-repo>/backend
   EnvironmentFile=/home/ubuntu/<your-repo>/backend/.env
   ExecStart=/home/ubuntu/<your-repo>/backend/.venv/bin/uvicorn app.main:app --host 127.0.0.1 --port 8000
   Restart=always

   [Install]
   WantedBy=multi-user.target
   ```
   Enable and start the service:
   ```bash
   sudo systemctl daemon-reload
   sudo systemctl enable --now tennis-cricket-api
   ```
6. **Configure Nginx Reverse Proxy:**
   Point `/etc/nginx/sites-available/tennis-cricket-api` to `http://127.0.0.1:8000` for `server_name api.yourdomain.com;`, enable it, and reload Nginx (`sudo systemctl reload nginx`).

---

### Step B: Connect Your Cloudflare Domain & Frontend

1. **Frontend Custom Domain (Cloudflare Pages):**
   - In **Cloudflare Dashboard → Workers & Pages → your project → Custom domains**, add `yourdomain.com` (and optionally `www.yourdomain.com`).
   - Update `VITE_API_BASE_URL` in Cloudflare Pages environment variables to:
     ```text
     https://api.yourdomain.com
     ```
   - Trigger a **new deployment** so Vite bakes in the `api.yourdomain.com` URL.
2. **Backend Subdomain DNS (Cloudflare DNS):**
   - In **Cloudflare Dashboard → DNS → Records**, add an **A record**:
     - **Name:** `api`
     - **IPv4 address:** `<your-aws-ec2-public-ip>` (use an **Elastic IP** on AWS so the IP doesn't change on reboot)
     - **Proxy status:** Proxied (orange cloud)
3. **SSL/TLS Mode:**
   - In **Cloudflare → SSL/TLS**, use **Full (strict)** and install a **Cloudflare Origin Certificate** (free, valid up to 15 years) on your EC2 Nginx config on port `443` so traffic between Cloudflare and AWS is encrypted end-to-end.
4. **Update `CORS_ORIGINS` on AWS:**
   - Ensure `CORS_ORIGINS` in `backend/.env` matches your exact Cloudflare frontend domain (e.g., `https://yourdomain.com` without a trailing slash), then restart the service:
     ```bash
     sudo systemctl restart tennis-cricket-api
     ```

---

### Step C: AWS Credit & Billing Safety Tips
- **Set a Billing Alarm:** In **AWS Billing and Cost Management → Budgets**, create a **$5 / $10 Zero-Spend or Credit Alert** so you get an email if anything unexpected starts accruing charges.
- **Use an Elastic IP:** Attach an AWS Elastic IP to your EC2 instance (free while attached to a running instance) so your `api.yourdomain.com` DNS record never breaks after a server restart.
- **Monitor Credit Expiry:** Note the expiration date of your $200 AWS credits so you can either renew, downgrade, or switch back to Render/Fly/Cloudflare before your card is billed.
