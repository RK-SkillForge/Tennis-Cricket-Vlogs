# Step-by-Step Guide: How to Run & Deploy the Frontend

> **AWS EC2 + Cloudflare Backend Guide:** [AWS-EC2-Cloudflare-Subdomain-Email-Deploy-Guide.md](file:///d:/System%20Design/System%20Design%20-%20Practices/Tennis%20Cricket%20Challenges/Docs/AWS-EC2-Cloudflare-Subdomain-Email-Deploy-Guide.md)  
> **Local Full-Stack Guide:** [How-To-Run-Frontend-And-Backend.md](file:///d:/System%20Design/System%20Design%20-%20Practices/Tennis%20Cricket%20Challenges/Docs/How-To-Run-Frontend-And-Backend.md)

This guide explains **how to run the React + Vite frontend (`frontend/`)** on your own computer for development, how to build it, and how to host it live with your AWS EC2 backend.

---

## 1. Prerequisites (Install Once)

- **Node.js 18+** (comes with `npm`) — download from [nodejs.org](https://nodejs.org/)
- Verify installation in PowerShell:
  ```powershell
  node -v
  npm -v
  ```

---

## 2. Run Frontend Locally (Development Mode)

### Step 2.1: Open the `frontend` folder
```powershell
cd "d:\System Design\System Design - Practices\Tennis Cricket Challenges\frontend"
```

### Step 2.2: Install Dependencies (First Time Only)
```powershell
npm install
```

### Step 2.3: Configure `frontend/.env`
The frontend needs to know the URL of your backend API (`VITE_API_BASE_URL`).

Check `frontend/.env` (or copy from `frontend/.env.example`):
- **If running backend locally:**
  ```env
  VITE_API_BASE_URL=http://localhost:8000
  ```
- **If connecting to your live AWS EC2 backend:**
  ```env
  VITE_API_BASE_URL=https://api.yourdomain.com
  ```

> **Note:** Never put a trailing slash `/` at the end of `VITE_API_BASE_URL`.

### Step 2.4: Start the Dev Server
```powershell
npm run dev
```
You will see output like:
```text
  VITE v5.x.x  ready in 300 ms

  ➜  Local:   http://localhost:5173/
```
Open **`http://localhost:5173/`** in your browser.

---

## 3. Build the Frontend for Production

When you are ready to deploy, Vite compiles your React app into static HTML/CSS/JS files inside `frontend/dist/`:

```powershell
cd frontend
npm run build
```

You can preview the production build locally before deploying:
```powershell
npm run preview
```

---

## 4. Host the Frontend Live (Choose Option A or Option B)

### Option A: Cloudflare Pages (Recommended — Free & Automatic)

1. Log in to **Cloudflare Dashboard** → **Workers & Pages** → **Create** → **Pages** → **Connect to Git**.
2. Select your GitHub repository.
3. Configure the build settings:
   - **Framework preset:** `Vite` (or `None`)
   - **Root directory:** `frontend`
   - **Build command:** `npm run build`
   - **Build output directory:** `dist`
4. Add **Environment variable** (Production & Preview):
   - **Variable name:** `VITE_API_BASE_URL`
   - **Value:** `https://api.yourdomain.com` *(your EC2 backend subdomain)*
5. Click **Save and Deploy**.
6. **Connect Your Subdomain / Domain:**
   - Once deployed, go to your Pages project → **Custom domains** → **Set up a custom domain**.
   - Enter `yourdomain.com` or `app.yourdomain.com`.
   - Cloudflare automatically configures the DNS `CNAME` and HTTPS certificate.

---

### Option B: Host Frontend on the Same AWS EC2 Server (Nginx)

If you prefer serving both frontend and backend from your EC2 instance:

1. SSH into your EC2 server and install Node.js 20 LTS:
   ```bash
   curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
   sudo apt install -y nodejs
   ```

2. Build the frontend on EC2:
   ```bash
   cd /home/ubuntu/tennis-cricket/frontend
   echo "VITE_API_BASE_URL=https://api.yourdomain.com" > .env
   npm install
   npm run build
   ```
   This creates `/home/ubuntu/tennis-cricket/frontend/dist/`.

3. Create an Nginx config for your frontend domain/subdomain (e.g., `app.yourdomain.com` or `yourdomain.com`):
   ```bash
   sudo nano /etc/nginx/sites-available/tennis-frontend
   ```
   Paste:
   ```nginx
   server {
       listen 80;
       server_name app.yourdomain.com;
       return 301 https://$host$request_uri;
   }

   server {
       listen 443 ssl;
       server_name app.yourdomain.com;

       ssl_certificate     /etc/ssl/cloudflare/cert.pem;
       ssl_certificate_key /etc/ssl/cloudflare/key.pem;

       root /home/ubuntu/tennis-cricket/frontend/dist;
       index index.html;

       location / {
           try_files $uri $uri/ /index.html;
       }
   }
   ```

4. Enable and reload Nginx:
   ```bash
   sudo ln -s /etc/nginx/sites-available/tennis-frontend /etc/nginx/sites-enabled/
   sudo nginx -t
   sudo systemctl reload nginx
   ```

5. Make sure in **Cloudflare DNS**, `app` (or `@`) has an `A` record pointing to your EC2 IP with **Proxied** (orange cloud) ON.

---

## 5. Make Sure Backend Allows Your Frontend URL (CORS)

In `backend/.env` on EC2 (or locally), `CORS_ORIGINS` **must** include the exact URL where your frontend runs:

```env
CORS_ORIGINS=https://yourdomain.com,https://app.yourdomain.com
```
If you change `backend/.env` on EC2, restart the backend service:
```bash
sudo systemctl restart tennis-backend
```

---

## 6. Common Frontend Issues & Fixes

| Problem | Cause | Fix |
|---|---|---|
| **Network Error / CORS blocked in browser** | `CORS_ORIGINS` in `backend/.env` doesn't match frontend URL | Add exact frontend URL (with `https://`, no trailing `/`) to `CORS_ORIGINS` and restart backend |
| **Still calling `localhost:8000` after deploy** | `VITE_API_BASE_URL` wasn't set before `npm run build` | Set `VITE_API_BASE_URL` in Cloudflare Pages env vars (or `.env`) and **re-run `npm run build`** |
| **404 Not Found on page refresh** | Nginx missing SPA fallback | Ensure `try_files $uri $uri/ /index.html;` is in your Nginx `location /` block |
| **Port 5173 already in use locally** | Another Vite dev server is running | Close the old terminal or run `npm run dev -- --port 5174` |
