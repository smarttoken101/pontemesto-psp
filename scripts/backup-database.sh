#!/bin/bash

# Database Backup Script for Payment Service Platform
# This script creates a PostgreSQL backup and optionally uploads to S3

set -e

# Load environment variables
if [ -f .env ]; then
    export $(cat .env | grep -v '^#' | xargs)
fi

# Configuration
BACKUP_DIR="${BACKUP_DIR:-./backups}"
TIMESTAMP=$(date +"%Y%m%d_%H%M%S")
BACKUP_FILE="payment_platform_backup_${TIMESTAMP}.sql"
BACKUP_PATH="${BACKUP_DIR}/${BACKUP_FILE}"

# Create backup directory if it doesn't exist
mkdir -p "${BACKUP_DIR}"

echo "Starting database backup..."
echo "Timestamp: ${TIMESTAMP}"

# Create PostgreSQL backup
docker-compose exec -T postgres pg_dump \
    -U "${POSTGRES_USER:-payment_user}" \
    -d "${POSTGRES_DB:-payment_platform}" \
    --clean \
    --if-exists \
    --create \
    > "${BACKUP_PATH}"

# Compress the backup
echo "Compressing backup..."
gzip "${BACKUP_PATH}"
BACKUP_PATH="${BACKUP_PATH}.gz"

echo "Backup created: ${BACKUP_PATH}"

# Calculate backup size
BACKUP_SIZE=$(du -h "${BACKUP_PATH}" | cut -f1)
echo "Backup size: ${BACKUP_SIZE}"

# Upload to S3 if configured
if [ "${BACKUP_ENABLED}" = "true" ] && [ -n "${BACKUP_S3_BUCKET}" ]; then
    echo "Uploading backup to S3..."
    
    if command -v aws &> /dev/null; then
        aws s3 cp "${BACKUP_PATH}" "s3://${BACKUP_S3_BUCKET}/backups/${BACKUP_FILE}.gz" \
            --region "${AWS_REGION:-us-east-1}"
        echo "Backup uploaded to S3: s3://${BACKUP_S3_BUCKET}/backups/${BACKUP_FILE}.gz"
    else
        echo "Warning: AWS CLI not found. Skipping S3 upload."
    fi
fi

# Clean up old backups (keep last N days)
RETENTION_DAYS="${BACKUP_RETENTION_DAYS:-30}"
echo "Cleaning up backups older than ${RETENTION_DAYS} days..."
find "${BACKUP_DIR}" -name "payment_platform_backup_*.sql.gz" -mtime +${RETENTION_DAYS} -delete

# Count remaining backups
BACKUP_COUNT=$(find "${BACKUP_DIR}" -name "payment_platform_backup_*.sql.gz" | wc -l)
echo "Total backups retained: ${BACKUP_COUNT}"

echo "Backup completed successfully!"
