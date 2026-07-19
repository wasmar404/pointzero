#!/bin/sh
# The entire site — content, uploads, registrations, orders, messages and
# subscribers — lives in data/. It is small. Run daily from cron:
#   0 3 * * * /srv/pointzero/deploy/backup.sh >> /var/log/pointzero-backup.log 2>&1
set -eu

APP="${APP:-/srv/pointzero}"
DEST="${DEST:-/var/backups/pointzero}"
KEEP="${KEEP:-30}"

mkdir -p "$DEST"
STAMP=$(date +%Y-%m-%d-%H%M)
tar -czf "$DEST/pointzero-$STAMP.tar.gz" -C "$APP" data

# Keep the most recent $KEEP archives.
ls -1t "$DEST"/pointzero-*.tar.gz | tail -n +$((KEEP + 1)) | xargs -r rm --

echo "$(date -Is) backed up to $DEST/pointzero-$STAMP.tar.gz"
