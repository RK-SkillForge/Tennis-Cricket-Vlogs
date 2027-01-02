#!/usr/bin/env bash
set -euo pipefail

# One-time setup script for Ubuntu 22.04 / 24.04 EC2 instance
REPO_URL="${1:-https://github.com/RK-SkillForge/Tennis-Cricket-Vlogs.git}"
APP_DIR="$HOME/Tennis-Cricket-Vlogs"

echo "1. Updating system packages and installing Python, Nginx, Git, rsync..."
sudo apt-get update -y
sudo apt-get install -y python3 python3-venv python3-pip nginx git rsync curl

echo "2. Cloning repository (if not already present)..."
if [ ! -d "$APP_DIR" ]; then
  git clone "$REPO_URL" "$APP_DIR"
else
  cd "$APP_DIR" && git pull origin main
fi

echo "3. Setting up Python virtual environment for backend..."
cd "$APP_DIR/backend"
python3 -m venv .venv
source .venv/bin/activate
pip install --upgrade pip
pip install -r requirements.txt

if [ ! -f "$APP_DIR/backend/.env" ]; then
  cp "$APP_DIR/backend/.env.example" "$APP_DIR/backend/.env"
  echo "IMPORTANT: Edit $APP_DIR/backend/.env with your production MONGODB_URI, HOST_TOKEN_SECRET, and CORS_ORIGINS!"
fi

echo "4. Installing systemd service..."
sudo cp "$APP_DIR/deploy/tennis-cricket-backend.service" /etc/systemd/system/tennis-cricket-backend.service
sudo systemctl daemon-reload
sudo systemctl enable tennis-cricket-backend

echo "5. Installing Nginx config..."
sudo cp "$APP_DIR/deploy/nginx.conf" /etc/nginx/sites-available/tennis-cricket
sudo ln -sf /etc/nginx/sites-available/tennis-cricket /etc/nginx/sites-enabled/tennis-cricket
sudo rm -f /etc/nginx/sites-enabled/default
sudo nginx -t
sudo systemctl enable nginx
sudo systemctl restart nginx

echo "Setup complete! Next steps:"
echo "  1) Edit $APP_DIR/backend/.env with your real MongoDB URI and secrets."
echo "  2) Start backend: sudo systemctl start tennis-cricket-backend"
echo "  3) Allow passwordless sudo for systemctl restart/reload in visudo if needed, or ensure ubuntu user has sudo NOPASSWD."
