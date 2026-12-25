#!/usr/bin/env bash
set -euo pipefail

: "${DATABASE_URL:?DATABASE_URL is required}"

BACKUP_DIR="${BACKUP_DIR:-./backups}"
mkdir -p "$BACKUP_DIR"

timestamp="$(date -u +"%Y%m%dT%H%M%SZ")"
backup_file="${BACKUP_DIR}/aiobe-${timestamp}.dump"

pg_dump "$DATABASE_URL" --format=custom --file "$backup_file"
printf '%s\n' "$backup_file"
