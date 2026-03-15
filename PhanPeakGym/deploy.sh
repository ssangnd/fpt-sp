#!/bin/bash

# Deployment script for Phan Peak API
# Usage: ./deploy.sh

set -e  # Exit on error

echo "🚀 Starting deployment..."

# Navigate to project directory
cd /var/www/phanpeak

# Pull latest code
echo "📥 Pulling latest code..."
git pull origin main || git pull origin master

# Install dependencies
echo "📦 Installing dependencies..."
npm install --production

# Build project
echo "🔨 Building project..."
npm run build

# Run database migrations (if any new ones)
echo "🗄️  Running migrations..."
# Uncomment and add migration files as needed
# sudo -u postgres psql -d phanpeak_db -f Database/migration-xxx.sql

# Restart PM2
echo "🔄 Restarting PM2..."
pm2 reload phanpeak-api || pm2 start ecosystem.config.js

# Show status
echo "✅ Deployment completed!"
pm2 status

echo "📊 View logs with: pm2 logs phanpeak-api"
