FROM oven/bun:1.5.0-alpine AS base

# Install dependencies only when needed
FROM base AS deps
RUN apk upgrade --no-cache && apk add --no-cache libc6-compat
WORKDIR /app

COPY apps/web/package.json apps/web/bun.lock* ./
COPY scripts/portal-standalone.mjs /tmp/portal-standalone.mjs
COPY packages/tomy ./.studytomy-shared/tomy
COPY packages/ui ./.studytomy-shared/ui
COPY packages/game-engine ./.studytomy-shared/game-engine
COPY packages/game-player ./.studytomy-shared/game-player
COPY packages/learning-types ./.studytomy-shared/learning-types
RUN bun /tmp/portal-standalone.mjs /app/package.json && bun install --frozen-lockfile

# Rebuild the source code only when needed
FROM node:26.13.0-alpine3.24 AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY apps/web .
COPY --from=deps /app/.studytomy-shared ./.studytomy-shared
COPY --from=deps /app/package.json ./package.json

ENV NEXT_TELEMETRY_DISABLED=1

RUN rm -f .env*

# Remove Enterprise Edition folder for public/OSS builds, and drop an ee
# symlink that does not resolve inside the image (it points outside the build
# context), which would otherwise fail the build
ARG LEARNHOUSE_PUBLIC=false
RUN if [ "$LEARNHOUSE_PUBLIC" = "true" ] || { [ -L /app/ee ] && [ ! -e /app/ee ]; }; then rm -rf /app/ee; fi

# Optional explicit build identifier; see generateBuildId in next.config.js.
ARG BUILD_ID
ENV BUILD_ID=$BUILD_ID
RUN NODE_OPTIONS=--max-old-space-size=4096 npm run build

# Match the combined image’s Node runtime for the Next.js standalone server.
FROM node:26.13.0-alpine3.24 AS runner
WORKDIR /app

RUN apk upgrade --no-cache && apk add --no-cache curl

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

COPY --from=builder --chown=nextjs:nodejs /app/public ./public

RUN mkdir .next
RUN chown nextjs:nodejs .next

COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

COPY --chown=nextjs:nodejs apps/web/server-wrapper.js ./
RUN chmod +x server-wrapper.js

COPY --chown=nextjs:nodejs apps/web/docker-entrypoint.sh ./
RUN chmod +x docker-entrypoint.sh

RUN rm -f public/runtime-config.js && touch runtime-config.json && chown nextjs:nodejs runtime-config.json

USER nextjs

EXPOSE 3000

ENV PORT=3000 HOSTNAME=0.0.0.0

HEALTHCHECK --interval=30s --timeout=8s --start-period=30s --retries=3 \
  CMD curl --fail --silent --max-time 5 "http://127.0.0.1:${PORT:-3000}/api/health" || exit 1

ENTRYPOINT ["./docker-entrypoint.sh"]
