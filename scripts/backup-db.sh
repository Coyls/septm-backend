#!/usr/bin/env bash
set -euo pipefail

# -- Configuration ------------------------------------------------------------
BACKUP_DIR="/srv/backups/septm"
PG_CONTAINER="postgres"
KEEP=4  # number of weekly backups to retain (~1 month)

# Database name — must match the name in your prod DATABASE_URL
DB_NAME="septm_prod"
# ------------------------------------------------------------------------------

DATE=$(date +%Y-%m-%d)
FILE="$BACKUP_DIR/${DB_NAME}-${DATE}.sql.gz"

mkdir -p "$BACKUP_DIR"

docker exec -u postgres "$PG_CONTAINER" pg_dump -d "$DB_NAME" | gzip > "$FILE"
echo "[$(date -Iseconds)] backup created: $FILE ($(du -sh "$FILE" | cut -f1))"

# Prune — keep only the last KEEP backups
ls -t "$BACKUP_DIR/${DB_NAME}"-*.sql.gz 2>/dev/null | tail -n +$((KEEP + 1)) | xargs -r rm --
echo "[$(date -Iseconds)] retention applied: keeping last $KEEP backups"
