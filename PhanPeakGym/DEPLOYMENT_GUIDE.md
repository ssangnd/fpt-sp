# 🚀 Hướng Dẫn Deploy NestJS lên VPS Ubuntu

## 📋 Mục Lục
1. [Chuẩn Bị](#chuẩn-bị)
2. [Cài Đặt Dependencies](#cài-đặt-dependencies)
3. [Setup Database](#setup-database)
4. [Deploy Code](#deploy-code)
5. [Setup PM2](#setup-pm2)
6. [Setup Nginx](#setup-nginx)
7. [Setup SSL với Let's Encrypt](#setup-ssl-với-lets-encrypt)
8. [Firewall Configuration](#firewall-configuration)
9. [Environment Variables](#environment-variables)
10. [Monitoring & Maintenance](#monitoring--maintenance)

---

## 🔧 Chuẩn Bị

### 1. Kết Nối VPS
```bash
ssh root@your-vps-ip
# hoặc
ssh your-username@your-vps-ip
```

### 2. Update System
```bash
sudo apt update
sudo apt upgrade -y
```

---

## 📦 Cài Đặt Dependencies

### 1. Cài Node.js (v20 LTS)
```bash
# Cài NodeSource repository
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -

# Cài Node.js
sudo apt install -y nodejs

# Verify
node --version  # Should be v20.x.x
npm --version
```

### 2. Cài PostgreSQL
```bash
# Cài PostgreSQL
sudo apt install -y postgresql postgresql-contrib

# Start và enable PostgreSQL
sudo systemctl start postgresql
sudo systemctl enable postgresql

# Verify
sudo systemctl status postgresql
```

### 3. Cài Nginx
```bash
sudo apt install -y nginx

# Start và enable Nginx
sudo systemctl start nginx
sudo systemctl enable nginx

# Verify
sudo systemctl status nginx
```

### 4. Cài PM2 (Process Manager)
```bash
sudo npm install -g pm2

# Verify
pm2 --version
```

### 5. Cài Certbot (SSL)
```bash
sudo apt install -y certbot python3-certbot-nginx
```

### 6. Cài Git (nếu chưa có)
```bash
sudo apt install -y git
```

---

## 🗄️ Setup Database

### 1. Tạo Database và User
```bash
# Switch to postgres user
sudo -u postgres psql

# Trong PostgreSQL shell:
CREATE DATABASE phanpeak_db;
CREATE USER phanpeak_user WITH PASSWORD 'your_strong_password_here';
ALTER ROLE phanpeak_user SET client_encoding TO 'utf8';
ALTER ROLE phanpeak_user SET default_transaction_isolation TO 'read committed';
ALTER ROLE phanpeak_user SET timezone TO 'UTC';
GRANT ALL PRIVILEGES ON DATABASE phanpeak_db TO phanpeak_user;
\q
```

### 2. Import Schema
```bash
# Copy schema file lên server (hoặc clone repo)
cd /var/www
sudo git clone https://github.com/your-repo/phanpeak.git
# hoặc upload file schema.sql

# Import schema
sudo -u postgres psql -d phanpeak_db -f /var/www/phanpeak/Database/schema.sql
```

### 3. Run Migrations (nếu có)
```bash
cd /var/www/phanpeak
# Chạy các migration files
sudo -u postgres psql -d phanpeak_db -f Database/migration-add-meal-types.sql
sudo -u postgres psql -d phanpeak_db -f Database/migration-add-meal-time.sql
sudo -u postgres psql -d phanpeak_db -f Database/migration-add-sodium-column.sql
sudo -u postgres psql -d phanpeak_db -f Database/migration-add-serving-column.sql
sudo -u postgres psql -d phanpeak_db -f Database/migration-add-payment-status.sql
sudo -u postgres psql -d phanpeak_db -f Database/migration-add-payment-image.sql
```

---

## 📥 Deploy Code

### 1. Tạo Directory
```bash
sudo mkdir -p /var/www/phanpeak
sudo chown -R $USER:$USER /var/www/phanpeak
```

### 2. Clone Repository (hoặc upload code)
```bash
cd /var/www/phanpeak
git clone https://github.com/your-repo/phanpeak.git .
# hoặc
# Upload code qua SCP/SFTP
```

### 3. Install Dependencies
```bash
cd /var/www/phanpeak
npm install --production
```

### 4. Build Project
```bash
npm run build
```

---

## ⚙️ Environment Variables

### 1. Tạo .env File
```bash
cd /var/www/phanpeak
nano .env
```

### 2. Nội dung .env
```env
# Server
NODE_ENV=production
PORT=3000

# Database
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=phanpeak_user
DB_PASSWORD=your_strong_password_here
DB_DATABASE=phanpeak_db

# JWT
JWT_SECRET=your_super_secret_jwt_key_here_min_32_chars
JWT_EXPIRES_IN=7d

# Firebase Storage
FIREBASE_PROJECT_ID=your-project-id
FIREBASE_CLIENT_EMAIL=firebase-adminsdk@your-project.iam.gserviceaccount.com
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
FIREBASE_STORAGE_BUCKET=your-project.appspot.com

# Mail (SMTP)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
SMTP_FROM_NAME=Phan Peak Gym
SMTP_FROM_EMAIL=your-email@gmail.com

# CORS
CORS_ORIGIN=https://yourdomain.com,https://www.yourdomain.com
```

### 3. Set Permissions
```bash
chmod 600 .env
```

---

## 🔄 Setup PM2

### 1. Tạo PM2 Ecosystem File
```bash
cd /var/www/phanpeak
nano ecosystem.config.js
```

### 2. Nội dung ecosystem.config.js
```javascript
module.exports = {
  apps: [
    {
      name: 'phanpeak-api',
      script: 'dist/main.js',
      instances: 2, // Số instances (hoặc 'max' để dùng tất cả CPU cores)
      exec_mode: 'cluster',
      env: {
        NODE_ENV: 'production',
        PORT: 3000,
      },
      error_file: './logs/pm2-error.log',
      out_file: './logs/pm2-out.log',
      log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
      merge_logs: true,
      autorestart: true,
      max_memory_restart: '1G',
      watch: false,
    },
  ],
};
```

### 3. Tạo Logs Directory
```bash
mkdir -p logs
```

### 4. Start với PM2
```bash
pm2 start ecosystem.config.js
pm2 save
pm2 startup
# Copy và chạy command được PM2 generate
```

### 5. PM2 Commands
```bash
# Xem status
pm2 status

# Xem logs
pm2 logs phanpeak-api

# Restart
pm2 restart phanpeak-api

# Stop
pm2 stop phanpeak-api

# Reload (zero downtime)
pm2 reload phanpeak-api

# Monitor
pm2 monit
```

---

## 🌐 Setup Nginx

### 1. Tạo Nginx Config
```bash
sudo nano /etc/nginx/sites-available/phanpeak
```

### 2. Nội dung Nginx Config
```nginx
server {
    listen 80;
    server_name yourdomain.com www.yourdomain.com;

    # Redirect HTTP to HTTPS (sẽ enable sau khi có SSL)
    # return 301 https://$server_name$request_uri;

    # Tạm thời proxy đến backend (trước khi có SSL)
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

    # Increase timeouts for large file uploads
    client_max_body_size 10M;
    proxy_read_timeout 300s;
    proxy_connect_timeout 300s;
    proxy_send_timeout 300s;
}
```

### 3. Enable Site
```bash
sudo ln -s /etc/nginx/sites-available/phanpeak /etc/nginx/sites-enabled/
sudo nginx -t  # Test config
sudo systemctl reload nginx
```

---

## 🔒 Setup SSL với Let's Encrypt

### 1. Đảm Bảo Domain Trỏ Về VPS
- DNS A record: `yourdomain.com` → VPS IP
- DNS A record: `www.yourdomain.com` → VPS IP

### 2. Update Nginx Config (Uncomment HTTPS redirect)
```bash
sudo nano /etc/nginx/sites-available/phanpeak
```

Uncomment dòng:
```nginx
return 301 https://$server_name$request_uri;
```

### 3. Tạo SSL Certificate
```bash
sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com
```

Certbot sẽ:
- Tự động cấu hình SSL
- Tự động renew certificate
- Update Nginx config

### 4. Verify Auto-Renewal
```bash
sudo certbot renew --dry-run
```

### 5. Final Nginx Config (sau khi có SSL)
```nginx
server {
    listen 80;
    server_name yourdomain.com www.yourdomain.com;
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name yourdomain.com www.yourdomain.com;

    ssl_certificate /etc/letsencrypt/live/yourdomain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/yourdomain.com/privkey.pem;
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers HIGH:!aNULL:!MD5;
    ssl_prefer_server_ciphers on;

    # Security headers
    add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-XSS-Protection "1; mode=block" always;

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

    # Increase timeouts for large file uploads
    client_max_body_size 10M;
    proxy_read_timeout 300s;
    proxy_connect_timeout 300s;
    proxy_send_timeout 300s;
}
```

### 6. Reload Nginx
```bash
sudo nginx -t
sudo systemctl reload nginx
```

---

## 🔥 Firewall Configuration

### 1. Setup UFW (Uncomplicated Firewall)
```bash
# Allow SSH
sudo ufw allow 22/tcp

# Allow HTTP
sudo ufw allow 80/tcp

# Allow HTTPS
sudo ufw allow 443/tcp

# Enable firewall
sudo ufw enable

# Check status
sudo ufw status
```

### 2. PostgreSQL chỉ listen localhost (mặc định đã đúng)
```bash
# Verify
sudo nano /etc/postgresql/*/main/postgresql.conf
# Đảm bảo: listen_addresses = 'localhost'
```

---

## 📝 Environment Variables (Chi Tiết)

### 1. Database Connection
```env
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=phanpeak_user
DB_PASSWORD=your_strong_password_here
DB_DATABASE=phanpeak_db
```

### 2. JWT Configuration
```env
JWT_SECRET=generate_strong_secret_here_min_32_characters
JWT_EXPIRES_IN=7d
```

Generate JWT secret:
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### 3. Firebase Storage
```env
FIREBASE_PROJECT_ID=your-project-id
FIREBASE_CLIENT_EMAIL=firebase-adminsdk@your-project.iam.gserviceaccount.com
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
FIREBASE_STORAGE_BUCKET=your-project.appspot.com
```

### 4. SMTP Configuration
```env
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
SMTP_FROM_NAME=Phan Peak Gym
SMTP_FROM_EMAIL=your-email@gmail.com
```

**Lưu ý Gmail:**
- Cần tạo App Password: https://myaccount.google.com/apppasswords
- Không dùng password thường

### 5. CORS
```env
CORS_ORIGIN=https://yourdomain.com,https://www.yourdomain.com
```

---

## 🔄 Deployment Workflow

### 1. Script Deploy
Tạo file `deploy.sh`:
```bash
#!/bin/bash

cd /var/www/phanpeak

# Pull latest code
git pull origin main

# Install dependencies
npm install --production

# Build project
npm run build

# Run migrations (nếu có)
# sudo -u postgres psql -d phanpeak_db -f Database/migration-xxx.sql

# Restart PM2
pm2 reload phanpeak-api

echo "Deployment completed!"
```

### 2. Make Executable
```bash
chmod +x deploy.sh
```

### 3. Run Deploy
```bash
./deploy.sh
```

---

## 📊 Monitoring & Maintenance

### 1. PM2 Monitoring
```bash
# Real-time monitoring
pm2 monit

# View logs
pm2 logs phanpeak-api --lines 100

# View metrics
pm2 show phanpeak-api
```

### 2. Nginx Logs
```bash
# Access logs
sudo tail -f /var/log/nginx/access.log

# Error logs
sudo tail -f /var/log/nginx/error.log
```

### 3. PostgreSQL Logs
```bash
sudo tail -f /var/log/postgresql/postgresql-*.log
```

### 4. System Resources
```bash
# CPU & Memory
htop
# hoặc
top

# Disk space
df -h

# Network
netstat -tulpn
```

### 5. Backup Database
```bash
# Tạo backup script
nano /var/www/phanpeak/backup-db.sh
```

```bash
#!/bin/bash
BACKUP_DIR="/var/backups/postgresql"
DATE=$(date +%Y%m%d_%H%M%S)
mkdir -p $BACKUP_DIR

sudo -u postgres pg_dump phanpeak_db > $BACKUP_DIR/phanpeak_db_$DATE.sql

# Keep only last 7 days
find $BACKUP_DIR -name "phanpeak_db_*.sql" -mtime +7 -delete

echo "Backup completed: phanpeak_db_$DATE.sql"
```

```bash
chmod +x backup-db.sh

# Add to crontab (daily at 2 AM)
crontab -e
# Add: 0 2 * * * /var/www/phanpeak/backup-db.sh
```

---

## ✅ Checklist

- [ ] VPS đã được setup và update
- [ ] Node.js v20 đã được cài
- [ ] PostgreSQL đã được cài và config
- [ ] Database và user đã được tạo
- [ ] Schema đã được import
- [ ] Migrations đã được chạy
- [ ] Code đã được deploy
- [ ] Dependencies đã được install
- [ ] Project đã được build
- [ ] .env file đã được config đúng
- [ ] PM2 đã được setup và app đang chạy
- [ ] Nginx đã được config
- [ ] Domain đã trỏ về VPS
- [ ] SSL certificate đã được cài
- [ ] Firewall đã được config
- [ ] Backup script đã được setup

---

## 🐛 Troubleshooting

### PM2 không start
```bash
# Check logs
pm2 logs phanpeak-api

# Check if port 3000 is in use
sudo lsof -i :3000

# Kill process if needed
sudo kill -9 <PID>
```

### Nginx 502 Bad Gateway
```bash
# Check if app is running
pm2 status

# Check Nginx error logs
sudo tail -f /var/log/nginx/error.log

# Test Nginx config
sudo nginx -t
```

### Database Connection Error
```bash
# Check PostgreSQL is running
sudo systemctl status postgresql

# Test connection
sudo -u postgres psql -d phanpeak_db -U phanpeak_user

# Check .env file
cat /var/www/phanpeak/.env | grep DB_
```

### SSL Certificate Issues
```bash
# Check certificate
sudo certbot certificates

# Renew manually
sudo certbot renew

# Check Nginx SSL config
sudo nginx -t
```

---

## 📚 Useful Commands

```bash
# Restart services
sudo systemctl restart nginx
sudo systemctl restart postgresql
pm2 restart phanpeak-api

# View logs
pm2 logs phanpeak-api
sudo journalctl -u nginx -f
sudo tail -f /var/log/postgresql/postgresql-*.log

# Check ports
sudo netstat -tulpn | grep :3000
sudo netstat -tulpn | grep :80
sudo netstat -tulpn | grep :443

# Check disk space
df -h
du -sh /var/www/phanpeak

# Check memory
free -h
pm2 monit
```

---

## 🎯 Quick Start Commands

```bash
# 1. Setup VPS
sudo apt update && sudo apt upgrade -y

# 2. Install dependencies
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs postgresql nginx git
sudo npm install -g pm2
sudo apt install -y certbot python3-certbot-nginx

# 3. Setup database
sudo -u postgres psql
# (Run SQL commands from above)

# 4. Deploy code
cd /var/www
sudo git clone https://github.com/your-repo/phanpeak.git
cd phanpeak
npm install --production
npm run build

# 5. Setup PM2
pm2 start ecosystem.config.js
pm2 save
pm2 startup

# 6. Setup Nginx
sudo nano /etc/nginx/sites-available/phanpeak
# (Copy config from above)
sudo ln -s /etc/nginx/sites-available/phanpeak /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx

# 7. Setup SSL
sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com

# 8. Setup Firewall
sudo ufw allow 22/tcp
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw enable
```

---

## ✅ Summary

Sau khi hoàn thành tất cả các bước:
- ✅ API sẽ chạy tại: `https://yourdomain.com`
- ✅ Swagger UI: `https://yourdomain.com/api`
- ✅ SSL tự động renew mỗi 90 ngày
- ✅ PM2 tự động restart nếu app crash
- ✅ Database backup tự động hàng ngày

**Deployment hoàn tất!** 🎉
