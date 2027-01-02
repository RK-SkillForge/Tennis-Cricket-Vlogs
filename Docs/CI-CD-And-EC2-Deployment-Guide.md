# Simple Step-by-Step Guide: CI/CD & AWS EC2 Auto-Deployment

This guide explains **what we built**, **why Cloudflare showed an error**, and **how to set up your credentials** so every `git push` to `main` automatically tests your code and updates your AWS EC2 server.

---

## 1. What is CI/CD? (In Simple Words)

- **CI (Continuous Integration):** Every time you push code or open a Pull Request on GitHub, GitHub automatically runs your backend tests (`pytest`) and builds your frontend (`npm run build`). If anything is broken, it stops before deploying.
- **CD (Continuous Deployment):** Once both tests pass on the `main` branch, GitHub automatically connects to your AWS EC2 server, uploads the new frontend, pulls the new backend code, and restarts your app.

---

## 2. Files Added to Your Project

| File | What It Does |
| --- | --- |
| `.github/workflows/ci-cd.yml` | The GitHub Actions pipeline: runs `pytest`, builds `frontend/dist`, and deploys to EC2 on push to `main`. |
| `deploy/ec2-setup.sh` | One-time setup script you run on a fresh Ubuntu EC2 server to install Python, Nginx, and configure the app. |
| `deploy/tennis-cricket-backend.service` | Keeps your FastAPI backend running in the background and restarts it automatically if it crashes or the server reboots. |
| `deploy/nginx.conf` | Web server config: serves the React `frontend/dist` files on port `80` and forwards `/api/` and `/health` requests to FastAPI (`127.0.0.1:8000`). |

---

## 3. Why Did Cloudflare Show an Error? (And How to Fix It)

You saw this error on GitHub:
> `Cloudflare Workers and Pages / Workers Builds: tennis-cricket-vlogs failed in 10s`

**Why it happened:**
1. Earlier, you connected your GitHub repo to **Cloudflare Workers & Pages** (`tennis-cricket-vlogs`).
2. Whenever you push to `main`, Cloudflare tries to build a Worker from the **root folder** of your repo.
3. Your root folder has **no `package.json`** and **no `wrangler.toml`** (your frontend is inside `frontend/` and your backend is Python inside `backend/`), so Cloudflare fails in 10 seconds.

**How to fix it:**
Since your app is deploying to **AWS EC2** (using GitHub Actions), you should disconnect that unused Cloudflare Workers build:
1. Open **Cloudflare Dashboard** → **Workers & Pages** → **`tennis-cricket-vlogs`**.
2. Go to **Settings** → **Build** (or **Builds & deployments**).
3. Click **Disconnect** from GitHub (or delete the unused Worker if you only use Cloudflare for DNS, SSL, and Email Routing).

---

## 4. One-Time Setup on AWS EC2

1. **Launch an Ubuntu EC2 instance** (Ubuntu 24.04 LTS, `t2.micro` or `t3.micro`).
2. **Open ports in Security Group:**
   - `22` (SSH)
   - `80` (HTTP)
   - `443` (HTTPS)
3. **Connect to EC2 via SSH** from your computer:
   ```bash
   ssh -i "path/to/your-key.pem" ubuntu@YOUR_EC2_PUBLIC_IP
   ```
4. **Run the one-time setup script:**
   ```bash
   git clone https://github.com/RK-SkillForge/Tennis-Cricket-Vlogs.git
   cd Tennis-Cricket-Vlogs
   bash deploy/ec2-setup.sh
   ```
5. **Add your production environment variables** in `backend/.env`:
   ```bash
   nano ~/Tennis-Cricket-Vlogs/backend/.env
   ```
   Set your real `MONGODB_URI`, `HOST_TOKEN_SECRET`, `ENVIRONMENT=production`, and `CORS_ORIGINS=http://YOUR_EC2_PUBLIC_IP` (or `https://yourdomain.com`).
6. **Start the backend:**
   ```bash
   sudo systemctl start tennis-cricket-backend
   curl http://127.0.0.1:8000/health
   ```
   You should see `{"status":"ok","backend":"running","database":"connected"}`.

---

## 5. One-Time Setup in GitHub (Credentials / Secrets)

Go to your GitHub repo → **Settings** → **Secrets and variables** → **Actions** → **New repository secret**, and add these **4 secrets**:

| Secret Name | What to Put | Example |
| --- | --- | --- |
| `EC2_HOST` | Your EC2 Public IPv4 address or domain | `13.200.45.12` |
| `EC2_USER` | SSH username for Ubuntu EC2 | `ubuntu` |
| `EC2_SSH_KEY` | Full text inside your `.pem` private key file (including `-----BEGIN RSA PRIVATE KEY-----` and `-----END ...-----`) | *(paste `.pem` file contents)* |
| `VITE_API_BASE_URL` | Public URL of your app/API (used when building frontend) | `http://13.200.45.12` or `https://yourdomain.com` |

---

## 6. How Your Daily Workflow Works Now

1. Make changes to `backend/` or `frontend/` on your computer.
2. Commit and push to GitHub (`git push origin main`).
3. Open the **Actions** tab in GitHub:
   - **Backend Tests (`pytest`)** runs automatically.
   - **Frontend Build (`vite build`)** runs automatically.
   - **Deploy to AWS EC2** runs automatically if both pass, updating your live website!
