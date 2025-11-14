#!/bin/bash

# Database Restore Script for Payment Service Platform
# This script restores a PostgreSQL backup

set -e

# Load environment variables
if [ -f .env ]; then
    export $(cat .env | grep -v '^#' | xargs)
fi

# Check if backup file is provided
if [ -z "$1" ]; then
    echo "Usage: $0 <backup_file.sql.gz>"
    echo ""
    echo "Available backups:"
    ls -lh ./backups/payment_platform_backup_*.sql.gz 2>/dev/null || echo "No backups found"
    exit 1
fi

BACKUP_FILE="$1"

# Check if file exists
if [ ! -f "${BACKUP_FILE}" ]; then
    echo "Error: Backup file not found: ${BACKUP_FILE}"
    exit 1
fi

echo "WARNING: This will restore the database from backup."
echo "Backup file: ${BACKUP_FILE}"
echo "Database: ${POSTGRES_DB:-payment_platform}"
echo ""
read -p "Are you sure you want to continue? (yes/no): " CONFIRM

if [ "${CONFIRM}" != "yes" ]; then
    echo "Restore cancelled."
    exit 0
fi

echo "Starting database restore..."

# Decompress if needed
if [[ "${BACKUP_FILE}" == *.gz ]]; then
    echo "Decompressing backup..."
    TEMP_FILE=$(mktemp)
    gunzip -c "${BACKUP_FILE}" > "${TEMP_FILE}"
    RESTORE_FILE="${TEMP_FILE}"
else
    RESTORE_FILE="${BACKUP_FILE}"
fi

# Stop backend services to prevent connections
echo "Stopping backend services..."
docker-compose stop backend

# Wait for connections to close
sleep 5

# Restore the database
echo "Restoring database..."
docker-compose exec -T postgres psql \
    -U "${POSTGRES_USER:-payment_user}" \
    -d postgres \
    < "${RESTORE_FILE}"

# Clean up temp file
if [ -n "${TEMP_FILE}" ]; then
    rm -f "${TEMP_FILE}"
fi

# Restart backend services
echo "Starting backend services..."
docker-compose start backend

echo "Database restore completed successfully!"
echo "Please verify the application is working correctly."
