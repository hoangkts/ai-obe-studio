#!/bin/sh
set -e

echo ">>> Running Prisma migrations..."
npx prisma migrate deploy --schema ./prisma/schema.prisma

echo ">>> Starting AI-OBE API..."
exec node dist/main.js
