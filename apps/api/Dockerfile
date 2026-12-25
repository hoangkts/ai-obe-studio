# ── Build stage ──────────────────────────────────────────────────────────────
FROM node:20-alpine AS builder
WORKDIR /app

# Copy toàn bộ monorepo
COPY package.json package-lock.json ./
COPY packages/ ./packages/
COPY apps/api/ ./apps/api/
COPY tsconfig.base.json ./

# Install tất cả workspace deps từ root
RUN npm install --prefer-offline || npm install

# Build shared package
RUN npm run build -w @ai-obe/shared

# Generate Prisma client
RUN cd apps/api && npx prisma generate --schema prisma/schema.prisma

# Build API TypeScript → JS
RUN cd apps/api && npx tsc -p tsconfig.build.json

# ── Production stage ──────────────────────────────────────────────────────────
FROM node:20-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production

# Copy built output + prisma
COPY --from=builder /app/apps/api/dist ./dist
COPY --from=builder /app/apps/api/prisma ./prisma
COPY --from=builder /app/apps/api/package.json ./package.json
COPY --from=builder /app/node_modules ./node_modules

COPY apps/api/docker-entrypoint.sh ./docker-entrypoint.sh
RUN chmod +x ./docker-entrypoint.sh

EXPOSE 4000

ENTRYPOINT ["./docker-entrypoint.sh"]
