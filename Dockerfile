# Kaleido website + API (and the collector, for scheduled runs).
# Build from the repository root:   docker build -f site/Dockerfile -t kaleido .
# The wallpaper library (SQLite + image cache) lives on a volume at /data.

FROM node:24-bookworm-slim AS deps
WORKDIR /repo
ENV ELECTRON_SKIP_BINARY_DOWNLOAD=1
COPY package.json package-lock.json ./
COPY site/package.json site/
# The app workspace's manifest is needed for npm to read the lockfile; its packages are not installed.
COPY app/package.json app/
RUN npm ci -w site

FROM deps AS build
COPY site site
ENV NEXT_TELEMETRY_DISABLED=1
RUN npm run build -w site

FROM node:24-bookworm-slim AS run
WORKDIR /app
ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    PORT=4000 \
    HOSTNAME=0.0.0.0 \
    KALEIDO_DATA=/data
# Self-contained Next.js server
COPY --from=build /repo/site/.next/standalone ./
COPY --from=build /repo/site/.next/static ./site/.next/static
# Collector (node site/scripts/scrape.js) shares the server's database code
COPY --from=build /repo/site/scripts ./site/scripts
COPY --from=build /repo/site/lib/db.js /repo/site/lib/catalog.js ./site/lib/
# Make sure the native image library matches this OS/CPU
RUN npm install --no-save --omit=dev --no-audit --no-fund sharp@0.34.5 \
 && mkdir -p /data && chown -R node:node /data /app
USER node
VOLUME /data
EXPOSE 4000
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s CMD node -e "fetch('http://127.0.0.1:4000/api/random').then(r=>process.exit(r.status<500?0:1)).catch(()=>process.exit(1))"
CMD ["node", "site/server.js"]
