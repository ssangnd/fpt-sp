IP 14.225.220.171
Username root
Password BBj4qPM8EcS9ZMaKOici
Port SSH 22

ssh  root@14.225.220.171

sudo apt upgrade -y

Install docker + docker compose
https://docs.docker.com/engine/install/ubuntu/

1. Set up Docker's apt repository.
# Add Docker's official GPG key:
sudo apt update
sudo apt install ca-certificates curl
sudo install -m 0755 -d /etc/apt/keyrings
sudo curl -fsSL https://download.docker.com/linux/ubuntu/gpg -o /etc/apt/keyrings/docker.asc
sudo chmod a+r /etc/apt/keyrings/docker.asc

# Add the repository to Apt sources:
sudo tee /etc/apt/sources.list.d/docker.sources <<EOF
Types: deb
URIs: https://download.docker.com/linux/ubuntu
Suites: $(. /etc/os-release && echo "${UBUNTU_CODENAME:-$VERSION_CODENAME}")
Components: stable
Signed-By: /etc/apt/keyrings/docker.asc
EOF

sudo apt update

2. Install the Docker packages.
sudo apt install docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin

3. Enable Docker to start on boot
sudo systemctl enable docker.service
sudo systemctl enable containerd.service

4. Verify status 
systemctl is-enabled docker
systemctl is-enabled containerd

5. Docker compose shut not setup with status restart

################## Setup source code
mkdir gymcenter
cd gymcenter/
ssh-keygen -t rsa -b 4096

git clone git@github.com:BlackAll2225/PhanPeakGym-FE.git
git clone git@github.com:BlackAll2225/PhanPeakGym.git

Create .env and docker docker-compose.yaml in gym center file in prod


Run docker compose 
docker compose up -d --build

Install 
sudo apt install nginx -y
sudo apt install -y certbot python3-certbot-nginx
cd /etc/nginx/sites-available/
sudo vim api
sudo vim fe

# Link file /etc/nginx/sites-available/ to /etc/nginx/sites-enabled/
sudo ln -s /etc/nginx/sites-available/api /etc/nginx/sites-enabled/
sudo ln -s /etc/nginx/sites-available/fe /etc/nginx/sites-enabled/
# For test
# sudo ln -s /etc/nginx/sites-available/sys-api.phanpeak.com /etc/nginx/sites-enabled/
sudo nginx -t

sudo apt install -y certbot python3-certbot-nginx
# sudo certbot --nginx -d sys-api.phanpeak.com -d www.sys-api.phanpeak.com
sudo certbot --nginx -d sys-api.phanpeak.com
# sudo certbot --nginx -d admin.phanpeak.com -d www.admin.phanpeak.com
sudo certbot --nginx -d admin.phanpeak.com
sudo certbot renew --dry-run
sudo systemctl reload nginx
sudo ufw status
sudo ufw allow 443


Install PSQL
1 Add the PostgreSQL Repository
# Install the common tools
sudo apt update
sudo apt install -y postgresql-common

# Run the official script to add the PostgreSQL repository
sudo /usr/share/postgresql-common/pgdg/apt.postgresql.org.sh
2 Install the psql Client
sudo apt update
sudo apt install -y postgresql-client-16
3 Verify
psql --version

psql -h 127.0.0.1 -U admin -d gym_prod -p 5432
psql -h 127.0.0.1 -U admin -p 5432 -d gym_prod < schema.sql


Enable FW
sudo ufw enable
# 1. ALWAYS allow SSH first so you don't get locked out
sudo ufw allow 22/tcp

# 2. Allow HTTPS (Port 443)
sudo ufw allow 443/tcp

# 3. Allow PostgreSQL (Port 5432)
sudo ufw allow 5432/tcp

# 4. Allow HTTP (Port 80) - Recommended for Certbot renewals
sudo ufw allow 80/tcp