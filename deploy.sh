#!/usr/bin/env bash
# ── AI-OBE Studio Deploy Script ───────────────────────────────────────────────
# Usage:
#   DEPLOY_DOMAIN=obe.example.com ./deploy.sh [branch]
# Run on your target server over SSH (no hardcoded hosts or credentials).

set -euo pipefail

APP_DIR="${APP_DIR:-/opt/ai-obe-studio}"
REPO_URL="${REPO_URL:-https://github.com/hoangkts/ai-obe-studio.git}"
DEPLOY_DOMAIN="${DEPLOY_DOMAIN:-localhost}"
BRANCH="${1:-main}"

echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo " AI-OBE Studio — Deploy"
echo " Branch: $BRANCH | Domain: $DEPLOY_DOMAIN"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

if [ -d "$APP_DIR/.git" ]; then
  echo ">>> Pulling latest code..."
  cd "$APP_DIR"
  git fetch origin
  git checkout "$BRANCH"
  git pull origin "$BRANCH"
else
  echo ">>> Cloning repository..."
  git clone -b "$BRANCH" "$REPO_URL" "$APP_DIR"
  cd "$APP_DIR"
fi

if [ ! -f "$APP_DIR/.env" ]; then
  echo ""
  echo "ERROR: .env file not found at $APP_DIR/.env"
  echo "Copy .env.example to .env and configure required secrets first."
  exit 1
fi

echo ">>> Building Docker images..."
docker compose build --no-cache

echo ">>> Starting containers..."
docker compose up -d

echo ">>> Waiting for services to become healthy..."
sleep 8

docker compose ps
echo ""
echo "Web -> http://localhost:3100 (reverse proxy -> https://${DEPLOY_DOMAIN})"
echo "API -> http://localhost:4100 (reverse proxy -> https://${DEPLOY_DOMAIN}/api)"
