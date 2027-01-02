# Step-by-Step Guide: Deploy on AWS EC2 + Cloudflare (Subdomain & Free Professional Email)

> **Frontend Guide:** [How-To-Run-Frontend-Step-By-Step.md](<file:///d:/System%20Design/System%20Design%20-%20Practices/Tennis%20Cricket%20Challenges/Docs/How-To-Run-Frontend-Step-By-Step.md>)
> **Local Dev Guide:** [How-To-Run-Frontend-And-Backend.md](<file:///d:/System%20Design/System%20Design%20-%20Practices/Tennis%20Cricket%20Challenges/Docs/How-To-Run-Frontend-And-Backend.md>)
> **Render/Pages Alternative:** [Free-Deployment-Step-By-Step-Guide.md](<file:///d:/System%20Design/System%20Design%20-%20Practices/Tennis%20Cricket%20Challenges/Docs/Free-Deployment-Step-By-Step-Guide.md>)

This guide walks you through deploying **Tennis Cricket Challenges** (`backend/` FastAPI + `frontend/` React Vite + MongoDB Atlas) using:

- **GoDaddy** (where you bought your domain)
- **Cloudflare** (DNS, Subdomains, Free SSL, and Free Professional Email Routing)
- **AWS EC2** (using AWS Free Tier / AWS Promotional Credits)

---

## Architecture Overview

| Part                               | Where It Runs                                | URL Example                                                  |
| ---------------------------------- | -------------------------------------------- | ------------------------------------------------------------ |
| **Domain & DNS**             | GoDaddy domain → Cloudflare DNS             | `yourdomain.com`                                           |
| **Professional Email**       | Cloudflare Email Routing (Free)              | `contact@yourdomain.com`, `admin@yourdomain.com`         |
| **Frontend (`frontend/`)** | Cloudflare Pages (Free) *or* EC2 Nginx     | `https://yourdomain.com` or `https://app.yourdomain.com` |
| **Backend (`backend/`)**   | AWS EC2 (`t2.micro` / `t3.micro` Ubuntu) | `https://api.yourdomain.com`                               |
| **Database**                 | MongoDB Atlas M0 (Free 512 MB)               | Cloud connection string in `backend/.env`                  |

---

## Part 1: Verify GoDaddy Domain is Active in Cloudflare

If you already added your GoDaddy domain to Cloudflare, make sure the nameservers are connected:

1. Log in to **Cloudflare** → select your domain.
2. Check the status shows **Active** (green).
   - If it says **Pending Nameserver Update**, copy the two Cloudflare nameservers shown (e.g., `ada.ns.cloudflare.com`, `bob.ns.cloudflare.com`).
   - Go to **GoDaddy** → **My Products** → **DNS** → **Nameservers** → **Change Nameservers** → paste the two Cloudflare nameservers and save.
   - Wait 5–30 minutes for Cloudflare to show **Active**.

---

## Part 2: Create Free Professional Emails in Cloudflare

Cloudflare **Email Routing** lets you create unlimited custom email addresses on your domain (e.g., `contact@yourdomain.com`, `support@yourdomain.com`, `admin@yourdomain.com`) for **free**, forwarding all incoming mail to your existing Gmail/Outlook inbox.

> **Important Note on AWS Accounts & Credits:** Keep your AWS account setup compliant with AWS Terms of Service (AWS requires valid identity/billing verification for credits). Use professional emails for your project branding, support, and admin notifications.

### Step 2.1: Enable Email Routing

1. Open your domain in **Cloudflare Dashboard**.
2. In the left sidebar, click **Email** → **Email Routing**.
3. Click **Get started** (or **Enable Email Routing**).
4. Cloudflare will ask to add **MX** and **TXT (SPF)** DNS records automatically. Click **Add records and enable**.

### Step 2.2: Add Your Destination Inbox (e.g., your Gmail)

1. Go to **Email Routing** → **Destination addresses** tab.
2. Click **Add destination address** and enter your personal email (e.g., `yourname@gmail.com`).
3. Open your Gmail inbox, find the verification email from Cloudflare, and click **Verify email address**.

### Step 2.3: Create Custom Professional Email Addresses

1. Go to **Email Routing** → **Routing rules** tab.
2. Click **Create address**.
3. Under **Custom address**, type the prefix you want:
   - Example 1: `contact` → creates `contact@yourdomain.com`
   - Example 2: `admin` → creates `admin@yourdomain.com`
   - Example 3: `support` → creates `support@yourdomain.com`
4. Under **Action**, select **Send to an email**.
5. Under **Destination**, pick your verified Gmail address.
6. Click **Save**.

### Step 2.4: Test Your New Email

Send an email from another account to `contact@yourdomain.com`. Within a few seconds, it will arrive in your Gmail inbox.

> **Tip (Sending *from* your custom email):** Cloudflare Email Routing is for *receiving/forwarding* emails. If you also want to *reply* from `contact@yourdomain.com` inside Gmail, you can either configure Gmail's **"Send mail as"** using a free SMTP relay (like Brevo/Resend free tier) or use **Zoho Mail Free** (free for 1 domain, up to 5 users) instead of Cloudflare Email Routing.

---

## Part 3: Set Up MongoDB Atlas (Free Database)

1. Go to [mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas) and create a free **M0** cluster.
2. Under **Database Access**, create a database user (username + password — save these).
3. Under **Network Access**, click **Add IP Address** → **Allow Access from Anywhere** (`0.0.0.0/0`) — or later restrict it to your EC2 Elastic IP.
4. Click **Connect** → **Drivers** → copy the connection string:
   ```text
   mongodb+srv://<username>:<password>@<cluster>.mongodb.net/tennis_cricket?retryWrites=true&w=majority
   ```

---

## Part 4: Launch Your AWS EC2 Instance

1. Log in to **AWS Console** and search for **EC2**.
2. Choose a region close to your users (e.g., **Asia Pacific (Mumbai) `ap-south-1`** for India).
3. Click **Launch instance**:
   - **Name:** `tennis-cricket-backend`
   - **OS / AMI:** **Ubuntu Server 24.04 LTS** (64-bit x86, Free tier eligible)
   - **Instance type:** `t2.micro` or `t3.micro` (1–2 vCPU, 1 GB RAM — covered by Free Tier / $200 credits)
   - **Key pair:** Click **Create new key pair** → Name it `tennis-cricket-key`, type **RSA**, format **`.pem`** → Download and save it safely (e.g., `C:\Users\yourname\.ssh\tennis-cricket-key.pem`).
4. **Network settings (Security Group):**
   - Allow **SSH (port 22)** from **My IP** (recommended) or Anywhere (`0.0.0.0/0`).
   - Check **Allow HTTPS traffic from the internet** (port **443**).
   - Check **Allow HTTP traffic from the internet** (port **80**).
5. **Storage:** 20 GB `gp3` (within 30 GB Free Tier limit).
6. Click **Launch instance**.

### Step 4.1: Attach a Static IP (Elastic IP) — Optional but Recommended

If you stop/start EC2, its public IP changes unless you attach an Elastic IP:

1. In EC2 left sidebar → **Network & Security** → **Elastic IPs** → **Allocate Elastic IP address**.
2. Select the allocated IP → **Actions** → **Associate Elastic IP address** → select your `tennis-cricket-backend` instance.
3. Copy this **Public IPv4 address** (e.g., `13.200.xx.xx`).

---

## Part 5: Create Subdomains in Cloudflare

1. Open **Cloudflare Dashboard** → select your domain → **DNS** → **Records**.
2. Click **Add record** for your **Backend API subdomain** (`api.yourdomain.com`):
   - **Type:** `A`
   - **Name:** `api` (this creates `api.yourdomain.com`)
   - **IPv4 address:** Paste your EC2 Public IP (e.g., `13.200.xx.xx`)
   - **Proxy status:** **Proxied** (orange cloud ON — gives free SSL & DDoS protection)
   - Click **Save**.

> **Want another subdomain for the frontend?** (e.g., `app.yourdomain.com` or `play.yourdomain.com`):
>
> - If hosting frontend on **Cloudflare Pages**, Cloudflare Pages automatically creates the `CNAME` record when you add `app.yourdomain.com` in Pages → Custom Domains.
> - If hosting frontend on **the same EC2 server**, add another `A` record with **Name:** `app` (or `@` for root `yourdomain.com`) pointing to the same EC2 IP, with **Proxied** ON.

---

## Part 6: Connect to EC2 and Deploy the Backend Code

### Step 6.1: SSH into Your EC2 Server (from Windows PowerShell)

```powershell
ssh -i "C:\path\to\tennis-cricket-key.pem" ubuntu@<YOUR_EC2_PUBLIC_IP>
```

*(If Windows complains about permissions on the `.pem` file, right-click the file → Properties → Security → Advanced → Disable inheritance → Remove all users except your Windows user with Read access.)*

### Step 6.2: Install System Packages on Ubuntu

Run these commands inside your EC2 terminal:

```bash
sudo apt update && sudo apt upgrade -y
sudo apt install -y python3 python3-pip python3-venv nginx git
```

*(Optional but helpful for 1 GB RAM instances: add 1 GB swap so `pip` / builds never run out of memory:)*

```bash
sudo fallocate -l 1G /swapfile
sudo chmod 600 /swapfile
sudo mkswap /swapfile
sudo swapon /swapfile
echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab
```

### Step 6.3: Clone Your Project Repository

```bash
cd /home/ubuntu
git clone https://github.com/<your-username>/<your-repo-name>.git tennis-cricket
cd tennis-cricket/backend
```

*(If your repo is private, use a GitHub Personal Access Token or deploy key.)*

### Step 6.4: Set Up Python Virtual Environment & Dependencies

```bash
python3 -m venv .venv
source .venv/bin/activate
pip install --upgrade pip
pip install -r requirements.txt
```

### Step 6.5: Create Production `backend/.env`

```bash
nano /home/ubuntu/tennis-cricket/backend/.env
```

Paste and fill in your real values:

```env
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/tennis_cricket?retryWrites=true&w=majority
DATABASE_NAME=tennis_cricket
ENVIRONMENT=production
CORS_ORIGINS=https://yourdomain.com,https://app.yourdomain.com
HOST_TOKEN_SECRET=replace-with-a-long-random-secret-string
CONFIG_CACHE_TTL_SECONDS=3600
POLL_CACHE_TTL_SECONDS=300
MATCH_TTL_DAYS=60
RATE_LIMIT_STORAGE_URI=memory://
```

Save and exit `nano`: press `Ctrl + O`, `Enter`, then `Ctrl + X`.

> **Tip:** Generate a strong `HOST_TOKEN_SECRET` right in the terminal with:
> `python3 -c "import secrets; print(secrets.token_urlsafe(32))"`

### Step 6.6: Test the Backend Manually

```bash
cd /home/ubuntu/tennis-cricket/backend
source .venv/bin/activate
uvicorn app.main:app --host 127.0.0.1 --port 8000 --workers 1
```

Open a second SSH tab (or press `Ctrl+C` after checking) and test:

```bash
curl http://127.0.0.1:8000/health
```

You should see:

```json
{"status":"ok","backend":"running","database":"connected"}
```

Press `Ctrl + C` to stop the manual run.

### Step 6.7: Keep Backend Running 24/7 with `systemd`

Create a service file:

```bash
sudo nano /etc/systemd/system/tennis-backend.service
```

Paste:

```ini
[Unit]
Description=Tennis Cricket Challenges FastAPI Backend
After=network.target

[Service]
User=ubuntu
Group=ubuntu
WorkingDirectory=/home/ubuntu/tennis-cricket/backend
Environment="PATH=/home/ubuntu/tennis-cricket/backend/.venv/bin"
ExecStart=/home/ubuntu/tennis-cricket/backend/.venv/bin/uvicorn app.main:app --host 127.0.0.1 --port 8000 --workers 1
Restart=always
RestartSec=3

[Install]
WantedBy=multi-user.target
```

Enable and start it:

```bash
sudo systemctl daemon-reload
sudo systemctl enable tennis-backend
sudo systemctl start tennis-backend
sudo systemctl status tennis-backend
```

It should say **active (running)**.

---

## Part 7: Connect `api.yourdomain.com` with Nginx + Cloudflare SSL

### Step 7.1: Create a Cloudflare Origin Certificate (Free 15-Year SSL)

This encrypts traffic between Cloudflare and your EC2 server:

1. In **Cloudflare Dashboard** → **SSL/TLS** → **Overview** → set encryption mode to **Full (strict)**.
2. Go to **SSL/TLS** → **Origin Server** → click **Create Certificate**.
3. Keep defaults (15 years, covers `*.yourdomain.com` and `yourdomain.com`) → click **Create**.
4. Copy the **Origin Certificate** and **Private Key**.

On your EC2 server, save both files:

```bash
sudo mkdir -p /etc/ssl/cloudflare
sudo nano /etc/ssl/cloudflare/cert.pem
# Paste Origin Certificate, save & exit

sudo nano /etc/ssl/cloudflare/key.pem
# Paste Private Key, save & exit

sudo chmod 600 /etc/ssl/cloudflare/key.pem
```

### Step 7.2: Configure Nginx Reverse Proxy for `api.yourdomain.com`

```bash
sudo nano /etc/nginx/sites-available/tennis-api
```

Paste (replace `api.yourdomain.com` with your actual subdomain):

```nginx
server {
    listen 80;
    server_name api.yourdomain.com;
    return 301 https://$host$request_uri;
}

server {
    listen 443 ssl;
    server_name api.yourdomain.com;

    ssl_certificate     /etc/ssl/cloudflare/cert.pem;
    ssl_certificate_key /etc/ssl/cloudflare/key.pem;

    location / {
        proxy_pass http://127.0.0.1:8000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

Enable the site and reload Nginx:

```bash
sudo ln -s /etc/nginx/sites-available/tennis-api /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

### Step 7.3: Verify Live HTTPS Backend!

From your local Windows browser or PowerShell, open:

```text
https://api.yourdomain.com/health
```

You should see `{"status":"ok","backend":"running","database":"connected"}` with a valid HTTPS padlock!

---

## Part 8: Deploy the Frontend

You have two free options for the frontend (`frontend/`):

- **Option A (Recommended): Cloudflare Pages (Free, Unlimited Bandwidth, Auto-Deploys from GitHub)**
- **Option B: Serve `frontend/dist/` on the same AWS EC2 Nginx server**

For full step-by-step instructions on running and deploying the frontend, see:
👉 **[How-To-Run-Frontend-Step-By-Step.md](<file:///d:/System%20Design/System%20Design%20-%20Practices/Tennis%20Cricket%20Challenges/Docs/How-To-Run-Frontend-Step-By-Step.md>)**

---

## Part 9: How to Update Your Code Later

Whenever you push new changes to GitHub, SSH into EC2 and run:

```bash
cd /home/ubuntu/tennis-cricket
git pull origin main
cd backend
source .venv/bin/activate
pip install -r requirements.txt
sudo systemctl restart tennis-backend
```

Check logs anytime if something goes wrong:

```bash
sudo journalctl -u tennis-backend -n 50 --no-pager
```
