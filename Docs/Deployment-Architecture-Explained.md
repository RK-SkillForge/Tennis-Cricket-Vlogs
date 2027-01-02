# How Your App Deploys & Connects (Beginner-Friendly Guide)

This guide explains **every piece of your deployment** in simple words—how **Cloudflare**, **AWS EC2**, **Nginx**, **FastAPI**, **React**, and **MongoDB Atlas** work together, and what the commands you ran on EC2 actually do.

---

## 1. The Big Picture (How All Parts Connect)

Think of your app like a **restaurant**:

| Part | Real-World Role | What It Does |
| --- | --- | --- |
| **Cloudflare (DNS + SSL)** | **Street Address & Security Guard** | Translates your domain name (e.g., `yourdomain.com`) into your EC2 server's IP address and gives you free HTTPS (`🔒`). |
| **AWS EC2 (Ubuntu Server)** | **The Building** | The cloud computer (virtual machine) where your code lives and runs 24/7. |
| **Nginx (Port 80 / 443)** | **The Receptionist** | First thing visitors hit on EC2. Decides whether a request wants the **Website UI** or **Backend Data**. |
| **Frontend (`frontend/dist`)** | **The Menu & Dining Area** | Your built React + Vite files (`HTML`, `CSS`, `JS`). Static files served directly by Nginx. |
| **Backend (FastAPI + Uvicorn on Port 8000)** | **The Kitchen** | Runs your Python logic (`/api/v1/...`, `/health`), validates rules, and talks to the database. |
| **`systemd` (`tennis-cricket-backend.service`)** | **The Manager** | Keeps the Python backend running in the background 24/7 and restarts it if it crashes. |
| **MongoDB Atlas** | **The Storage Room** | Cloud database storing your matches, challenges, and scores. |

---

## 2. Two Ways Frontend & Backend Can Be Hosted

You mentioned being confused about **frontend in Cloudflare vs everything on EC2**. Both are valid! Here is the difference:

### Setup A: Everything on One AWS EC2 (What our CI/CD uses)
```text
User's Browser
   │
   ▼  (https://yourdomain.com or http://EC2_IP)
Cloudflare DNS / SSL  (optional, or direct to EC2 IP)
   │
   ▼  (Port 80 / 443)
EC2: Nginx
   ├──► Request is "/" or "/match/123"  ──► Serves React files (frontend/dist)
   └──► Request is "/api/..." or "/health" ──► Forwards to FastAPI (127.0.0.1:8000)
                                                  │
                                                  ▼
                                            MongoDB Atlas
```
- **Why this is simple:** One server, one domain, zero CORS headaches, and GitHub Actions updates both frontend and backend together.

### Setup B: Frontend on Cloudflare Pages + Backend on EC2 (Separate Clouds)
```text
User's Browser
   ├──► Loads UI from Cloudflare Pages (https://yourdomain.com)
   └──► React JS calls API on EC2 (https://api.yourdomain.com)
                                        │
                                        ▼
                                  EC2: Nginx ──► FastAPI (8000) ──► MongoDB Atlas
```
- Here, **Cloudflare Pages** only hosts your `frontend/dist` static files, and **EC2** only runs the Python backend.
- Because the UI (`yourdomain.com`) and API (`api.yourdomain.com`) are on different subdomains, `backend/.env` must list `CORS_ORIGINS=https://yourdomain.com`, and `frontend` must be built with `VITE_API_BASE_URL=https://api.yourdomain.com`.
- *(Note: "Cloudflare Workers" is for serverless JS backends—that's why Workers Builds failed on your repo. You only need Cloudflare for DNS/SSL/Email, or Cloudflare Pages if you want Setup B.)*

---

## 3. What Happens When a User Opens Your App (Step by Step)

1. User types your URL in their browser.
2. **Cloudflare DNS** looks up your domain and sends the request to your **EC2 Public IP**.
3. **Nginx** on EC2 receives the request on **Port 80** (HTTP) or **443** (HTTPS).
4. Because the URL is `/`, Nginx sends back `frontend/dist/index.html` and the React JavaScript bundle.
5. The user clicks **"Create Match"** in React.
6. React sends a `POST /api/v1/matches` request to your server.
7. **Nginx** sees `/api/` in the URL and forwards it internally to `127.0.0.1:8000` (FastAPI/Uvicorn).
8. **FastAPI** processes the request and connects to **MongoDB Atlas** to save the match.
9. MongoDB replies to FastAPI → FastAPI replies to Nginx → Nginx replies to the user's browser.

---

## 4. Understanding What Nginx Does on EC2

You asked what Nginx is doing and what those Linux commands mean:

- **Why not just run Uvicorn on port 80?**  
  Uvicorn is great at running Python, but Nginx is built to handle thousands of connections, serve static files (`frontend/dist`) super fast, handle HTTPS/SSL, and protect your Python app.
- **How Nginx routes traffic** (in `deploy/nginx.conf`):
  - `location / { try_files $uri $uri/ /index.html; }`  
    → Serves your React files. If the user refreshes a React page, `try_files` falls back to `index.html` so React Router doesn't give a 404.
  - `location /api/ { proxy_pass http://127.0.0.1:8000; }`  
    → Sends any `/api/...` request to your Python backend running locally on port `8000`.
- **Common Nginx folders & commands:**
  - `/etc/nginx/sites-available/` — Where you store config files.
  - `/etc/nginx/sites-enabled/` — Shortcuts (symlinks) to the configs that are actually turned ON.
  - `sudo nginx -t` — **Tests** your Nginx config for typos before applying it.
  - `sudo systemctl reload nginx` — Applies config changes without dropping active users.

---

## 5. Understanding `systemd` (Why Backend Stays Alive)

If you SSH into EC2 and run `uvicorn app.main:app`, it **stops the moment you close your terminal**.

`systemd` solves this using `deploy/tennis-cricket-backend.service`:
- **`sudo systemctl start tennis-cricket-backend`** — Starts FastAPI in the background.
- **`sudo systemctl restart tennis-cricket-backend`** — Restarts it after a code update (our CI/CD does this automatically).
- **`sudo systemctl status tennis-cricket-backend`** — Shows if it is running (`active (running)`) or crashed.
- **`sudo journalctl -u tennis-cricket-backend -n 50`** — Shows the last 50 lines of backend logs (super useful for debugging errors!).

---

## 6. MongoDB Atlas IP Allowlist (`0.0.0.0/0` vs Your EC2 IP)

In MongoDB Atlas → **Network Access**:
- **`0.0.0.0/0`** means **any computer on the internet** is allowed to try connecting to your database (still protected by username/password, but open to everyone).
- **Adding your EC2 Public IP** (e.g., `13.200.45.12/32`) is **much safer**: only your EC2 server (and your own home IP if you add it for local testing) can reach MongoDB.

> **Important Tip:** If you stop and start your EC2 instance without an **Elastic IP**, AWS gives EC2 a **new** Public IP—and MongoDB will block it until you update the IP in Atlas! Attaching a free **AWS Elastic IP** to your EC2 instance keeps your IP permanent.

---

## 7. Quick Cheat Sheet (Useful EC2 Commands)

| Goal | Command on EC2 |
| --- | --- |
| Check if backend is running | `sudo systemctl status tennis-cricket-backend` |
| View backend error logs | `sudo journalctl -u tennis-cricket-backend -n 50 --no-pager` |
| Check if Nginx config is valid | `sudo nginx -t` |
| View Nginx error logs | `sudo tail -n 30 /var/log/nginx/error.log` |
| Test backend directly on EC2 | `curl http://127.0.0.1:8000/health` |
