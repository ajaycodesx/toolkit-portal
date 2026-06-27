# MarketBytes Toolkit - Hostinger VPS Deployment Guide

This document details the step-by-step instructions for deploying the MarketBytes Toolkit full-stack SaaS platform on a single Hostinger Linux VPS (Ubuntu 22.04 LTS or 24.04 LTS).

---

## System Prerequisites

Connect to your VPS via SSH and install the system-level packages:

```bash
sudo apt update && sudo apt upgrade -y

# 1. Install Node.js (v20 LTS) & NPM
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs

# 2. Install Python 3.12, Virtualenv & pip
sudo apt install -y python3.12 python3.12-venv python3.12-dev build-essential

# 3. Install MySQL Server
sudo apt install -y mysql-server

# 4. Install FFmpeg (Required for Video/Audio processing)
sudo apt install -y ffmpeg

# 5. Install LibreOffice Headless (Required for Document-to-PDF conversions)
sudo apt install -y libreoffice-writer libreoffice-calc libreoffice-impress

# 6. Install Tesseract OCR (Required for PDF OCR tool)
sudo apt install -y tesseract-ocr

# 7. Install Nginx (Reverse Proxy) & PM2 (Next.js Process Manager)
sudo apt install -y nginx
sudo npm install -g pm2
```

---

## Database Setup

1. Log into MySQL shell:
   ```bash
   sudo mysql
   ```

2. Create database and configure the credentials (matching `.env` specifications):
   ```sql
   CREATE DATABASE toolkit_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
   
   CREATE USER 'root'@'localhost' IDENTIFIED BY 'Gatsbymarketbytes@9633';
   GRANT ALL PRIVILEGES ON toolkit_db.* TO 'root'@'localhost';
   FLUSH PRIVILEGES;
   EXIT;
   ```

---

## Backend Deployment (FastAPI)

1. Clone or copy the project files to `/var/www/marketbytes-toolkit`.
2. Move into the backend folder, initialize virtual environment, and install requirements:
   ```bash
   cd /var/www/marketbytes-toolkit/backend
   python3.12 -m venv venv
   source venv/bin/activate
   pip install --upgrade pip
   pip install -r requirements.txt
   ```

3. Ensure storage folders have the correct write permissions:
   ```bash
   mkdir -p storage/{pdf,images,videos,audio,qr,temp,logs,thumbnails}
   chmod -R 775 storage
   sudo chown -R www-data:www-data storage
   ```

4. Create Systemd Service `/etc/systemd/system/marketbytes-backend.service`:
   ```ini
   [Unit]
   Description=MarketBytes FastAPI Backend
   After=network.target

   [Service]
   User=www-data
   WorkingDirectory=/var/www/marketbytes-toolkit/backend
   ExecStart=/var/www/marketbytes-toolkit/backend/venv/bin/uvicorn app.main:app --host 127.0.0.1 --port 8000 --workers 4
   Restart=always
   EnvironmentFile=/var/www/marketbytes-toolkit/backend/.env

   [Install]
   WantedBy=multi-user.target
   ```

5. Start and enable the backend service:
   ```bash
   sudo systemctl daemon-reload
   sudo systemctl start marketbytes-backend
   sudo systemctl enable marketbytes-backend
   ```

---

## Frontend Deployment (Next.js)

1. Move to the frontend folder and install npm dependencies:
   ```bash
   cd /var/www/marketbytes-toolkit/frontend
   npm install
   ```

2. Create a production environment file `.env.production` in the frontend root:
   ```env
   NEXT_PUBLIC_API_URL=http://localhost/api/v1
   ```

3. Compile the production static build:
   ```bash
   npm run build
   ```

4. Start Next.js with PM2 so that it runs in the background and restarts on crash:
   ```bash
   pm2 start npm --name "marketbytes-frontend" -- start -- -p 3000
   pm2 save
   pm2 startup
   ```

---

## Nginx Reverse Proxy Setup

Nginx routes internet traffic to our local micro-servers: Next.js on port 3000 and FastAPI on port 8000. It also enforces a maximum upload size of 500MB.

1. Write the Nginx configuration to `/etc/nginx/sites-available/marketbytes.conf` (see the generated [nginx.conf](file:///d:/MarketBytes/web-works/marketbytes-toolkit/nginx.conf) for details).
2. Enable the site and restart Nginx:
   ```bash
   sudo ln -s /etc/nginx/sites-available/marketbytes.conf /etc/nginx/sites-enabled/
   sudo rm -f /etc/nginx/sites-enabled/default
   sudo nginx -t
   sudo systemctl restart nginx
   ```
