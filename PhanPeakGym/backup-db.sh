#!/bin/bash

# Database backup script
# Usage: ./backup-db.sh
# Add to crontab: 0 2 * * * /var/www/phanpeak/backup-db.sh

BACKUP_DIR="/var/backups/postgresql"
DATE=$(date +%Y%m%d_%H%M%S)
DB_NAME="phanpeak_db"
DB_USER="phanpeak_user"

# Create backup directory if not exists
mkdir -p $BACKUP_DIR

# Create backup
echo "📦 Creating database backup..."
sudo -u postgres pg_dump -U $DB_USER $DB_NAME > $BACKUP_DIR/${DB_NAME}_${DATE}.sql

# Compress backup
gzip $BACKUP_DIR/${DB_NAME}_${DATE}.sql

echo "✅ Backup completed: ${DB_NAME}_${DATE}.sql.gz"

# Keep only last 7 days
echo "🧹 Cleaning old backups..."
find $BACKUP_DIR -name "${DB_NAME}_*.sql.gz" -mtime +7 -delete

echo "📊 Backup location: $BACKUP_DIR"
