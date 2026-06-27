# 🚀 Deploy AJIRA SOTIK to DigitalOcean + Cloudflare Domain

## Prerequisites
- DigitalOcean account (sign up at digitalocean.com — get $200 free credit)
- Cloudflare account with your domain
- Git installed on your computer

---

## Step 1: Push Code to GitHub

```bash
cd c:\Users\pesak\Desktop\FRANKO
git init
git add .
git commit -m "AJIRA SOTIK - ready for deployment"
```

```bash
git remote add origin https://github.com/Spoilersignals/ajirasotik.git
git branch -M main
git push -u origin main
```

---

## Step 2: Create a DigitalOcean Droplet

1. Log in to https://cloud.digitalocean.com
2. Click **Create** → **Droplets**
3. Choose:
   - **Region**: Frankfurt or Amsterdam (closest to Kenya)
   - **Image**: Ubuntu 24.04 LTS
   - **Size**: Basic → Regular → **$6/month** (1 GB RAM, 1 vCPU, 25 GB SSD)
   - **Authentication**: SSH Key (recommended) or Password
4. Click **Create Droplet**
5. Note your Droplet's **IP address** (e.g., `164.92.xxx.xxx`)

---

## Step 3: Set Up the Server

SSH into your Droplet:
```bash
ssh root@46.101.252.25
```

### Install Node.js 20:
```bash
curl -fsSL https://deb.nodesource.com/setup_20.x | bash -
apt-get install -y nodejs
node -v   # should show v20.x
npm -v    # should show 10.x
```

### Install PM2 (process manager) and Nginx:
```bash
npm install -g pm2
apt-get install -y nginx
```

### Clone your project:
```bash
mkdir -p /var/www
cd /var/www
git clone https://github.com/Spoilersignals/ajirasotik.git ajira-sotik
cd ajira-sotik
```

> `/var/www` is the standard web directory on Linux servers. `mkdir -p` creates it if it doesn't exist.

### Set up environment variables:
```bash
nano .env
```

Add these lines:
```env
DATABASE_URL="file:./dev.db"
JWT_SECRET="your-super-secret-key-change-this-to-something-random"
SMTP_HOST="smtp.gmail.com"
SMTP_PORT="587"
SMTP_USER="ajirasotik@gmail.com"
SMTP_PASS="your-gmail-app-password"
NODE_ENV="production"
```

> **Gmail App Password**: Go to https://myaccount.google.com/apppasswords
> (Enable 2FA on your Gmail first, then generate an App Password)

Save: `Ctrl+X`, then `Y`, then `Enter`

### Install dependencies and build:
```bash
npm install
npx prisma generate
npx prisma db push
npm run build
```

### Seed the database:
```bash
node -e "fetch('http://localhost:3000/api/admin/seed', {method:'POST'}).then(r=>r.json()).then(console.log)"
```
Or after starting the app, visit the seed endpoint manually.

### Start with PM2:
```bash
pm2 start npm --name "ajira-sotik" -- start
pm2 startup
pm2 save
```

Your app is now running on port 3000.

---

## Step 4: Configure Nginx (Reverse Proxy)

```bash
nano /etc/nginx/sites-available/ajira-sotik
```

Paste this:
```nginx
server {
    listen 80;
    server_name ajirasotik.com www.ajirasotik.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
```

Enable the site:
```bash
ln -s /etc/nginx/sites-available/ajira-sotik /etc/nginx/sites-enabled/
rm /etc/nginx/sites-enabled/default
nginx -t          # test config
systemctl restart nginx
```

---

## Step 5: Connect Your Domain (ajirasotik.com on Cloudflare)

Since you bought the domain directly on Cloudflare, DNS is already managed there — no nameserver changes needed.

### In Cloudflare Dashboard:

1. Log in to https://dash.cloudflare.com
2. Click on **ajirasotik.com**
3. Go to **DNS** → **Records**
4. Delete any existing A or CNAME records if present
5. Click **Add Record** and add these two:

| Type | Name | Content | Proxy | TTL |
|------|------|---------|-------|-----|
| A | `@` | `46.101.252.25` | ☁️ Proxied | Auto |
| A | `www` | `46.101.252.25` | ☁️ Proxied | Auto |

> Replace `46.101.252.25` with your actual Droplet IP if it's different.

6. Go to **SSL/TLS** → **Overview** → Set encryption mode to **Full**
7. Go to **SSL/TLS** → **Edge Certificates** → Enable **Always Use HTTPS**

### That's it for SSL!

Cloudflare handles HTTPS automatically. Visitors go to `https://ajirasotik.com` → Cloudflare encrypts it → forwards to your Nginx on port 80. No certificates needed on your server.

---

## Step 6: Set Up Firewall

```bash
ufw allow OpenSSH
ufw allow 'Nginx Full'
ufw enable
```

---

## Step 7: Seed the Database (after app is running)

```bash
curl -X POST http://localhost:3000/api/admin/seed
```

---

## 🎉 Done! Your site is live at your domain!

---

## Useful Commands

### Check app status:
```bash
pm2 status
pm2 logs ajira-sotik
```

### Restart app:
```bash
pm2 restart ajira-sotik
```

### Update the app (after pushing code to GitHub):
```bash
cd /var/www/ajira-sotik
git pull
npm install
npx prisma generate
npx prisma db push
npm run build
pm2 restart ajira-sotik
```

### View Nginx logs:
```bash
tail -f /var/log/nginx/error.log
tail -f /var/log/nginx/access.log
```

---

## Automatic Log Cleanup (Every 5 Days)

Since the droplet has limited 25GB SSD and runs multiple systems, logs can fill up disk fast. Set up automatic cleanup:

### Create the cleanup script:
```bash
nano /usr/local/bin/cleanup-logs.sh
```

Paste this:
```bash
#!/bin/bash
# Clean logs older than 5 days across all systems

LOG_FILE="/var/log/cleanup-logs.log"
echo "$(date): Starting log cleanup..." >> "$LOG_FILE"

# 1. PM2 logs (all apps)
pm2 flush
echo "$(date): PM2 logs flushed" >> "$LOG_FILE"

# 2. Nginx logs - rotate and truncate
truncate -s 0 /var/log/nginx/access.log
truncate -s 0 /var/log/nginx/error.log
echo "$(date): Nginx logs truncated" >> "$LOG_FILE"

# 3. System journal - keep only last 2 days
journalctl --vacuum-time=2d
echo "$(date): Journal vacuumed" >> "$LOG_FILE"

# 4. Delete old log files across the system (older than 5 days)
find /var/log -name "*.log.*" -mtime +5 -delete 2>/dev/null
find /var/log -name "*.gz" -mtime +5 -delete 2>/dev/null
find /var/log -name "*.old" -mtime +5 -delete 2>/dev/null
echo "$(date): Old rotated logs deleted" >> "$LOG_FILE"

# 5. Clean PM2 log files directly (all apps)
find /root/.pm2/logs -name "*.log" -exec truncate -s 0 {} \; 2>/dev/null
echo "$(date): PM2 log files truncated" >> "$LOG_FILE"

# 6. Clean logs inside all /var/www/ projects
find /var/www -name "*.log" -mtime +5 -delete 2>/dev/null
find /var/www -name "*.log.*" -mtime +5 -delete 2>/dev/null
echo "$(date): /var/www project logs cleaned" >> "$LOG_FILE"

# 7. Clean apt cache
apt-get clean -y 2>/dev/null
echo "$(date): Apt cache cleaned" >> "$LOG_FILE"

# 8. Clean npm cache
npm cache clean --force 2>/dev/null
echo "$(date): npm cache cleaned" >> "$LOG_FILE"

# 9. Keep cleanup log itself small (last 50 lines only)
tail -50 "$LOG_FILE" > "$LOG_FILE.tmp" && mv "$LOG_FILE.tmp" "$LOG_FILE"

echo "$(date): Cleanup complete. Disk usage:" >> "$LOG_FILE"
df -h / >> "$LOG_FILE"
```

### Make it executable and set up cron:
```bash
chmod +x /usr/local/bin/cleanup-logs.sh

# Add cron job to run every 5 days at 3 AM
crontab -e
```

Add this line at the bottom:
```cron
0 3 */5 * * /usr/local/bin/cleanup-logs.sh
```

### Run it manually the first time to free space now:
```bash
/usr/local/bin/cleanup-logs.sh
df -h /
```

### Check cleanup history:
```bash
cat /var/log/cleanup-logs.log
```

---

## Login Credentials (after seeding)

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@ajirasotik.co.ke | Frank2026@ajira |
| Manager | manager@ajirasotik.co.ke | Frank2026@ajira |

⚠️ **IMPORTANT**: Change these passwords immediately after first login!

---

## Monthly Cost

| Item | Cost |
|------|------|
| DigitalOcean Droplet | $6/month |
| Cloudflare (DNS + SSL) | Free |
| Domain (ajirasotik.com via Cloudflare) | ~$10/year |
| **Total** | **~$82/year (KSh ~10,600/year)** |
