# syntax=docker/dockerfile:1
# Built and run by deploy/site (see docs/SERVER.md).

# "tools": source and dependencies, not built. Runs database migrations.
FROM node:24-bookworm-slim AS tools
WORKDIR /app
RUN chown node:node /app
USER node
ENV NEXT_TELEMETRY_DISABLED=1
COPY --chown=node:node package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
# After npm ci, which would skip packages the build needs. Without it, Payload's commands
# run in development mode and alter the database outside the migrations.
ENV NODE_ENV=production
COPY --chown=node:node . .
RUN mkdir -p media .next/cache

# "release": the built website. Pages are prebuilt from the CMS, so the build reads the
# database; its settings are mounted for this step only and aren't stored in the image.
FROM tools AS release
# Different on every release, so the build is never reused with old content or settings.
ARG RELEASE
RUN --mount=type=secret,id=env,target=/app/.env.production,uid=1000 \
    --mount=type=cache,target=/app/.next/cache,uid=1000,gid=1000 \
    echo "Release $RELEASE" && npm run build
EXPOSE 3000
HEALTHCHECK --interval=10s --timeout=8s --start-period=60s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:3000/next/health/').then((r) => process.exit(r.ok ? 0 : 1), () => process.exit(1))"
CMD ["node", "deploy/server.mjs"]
