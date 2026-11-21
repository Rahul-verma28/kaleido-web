# Kaleido website + API (and the collector, for scheduled runs) on your own server.
# Build:  docker build -t kaleido .        Run: docker compose up -d
# The live library (SQLite + image cache) lives on a volume at /data.

FROM node:24-bookworm-slim AS deps
WORKDIR /src
COPY package.json package-lock.json ./
RUN npm ci

FROM deps AS build
COPY . .
ENV NEXT_TELEMETRY_DISABLED=1
RUN npm run build

FROM node:24-bookworm-slim AS run
WORKDIR /app
ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    PORT=4000 \
    HOSTNAME=0.0.0.0 \
    KALEIDO_DATA=/data
# Self-contained Next.js server
COPY --from=build /src/.next/standalone ./
COPY --from=build /src/.next/static ./.next/static
# Collector (node scripts/scrape.js) shares the server's database code; the snapshot seeds an empty volume
COPY --from=build /src/scripts ./scripts
COPY --from=build /src/lib/db.js /src/lib/catalog.js ./lib/
COPY --from=build /src/library ./library
# Make sure the native image library matches this OS/CPU
RUN npm install --no-save --omit=dev --no-audit --no-fund sharp@0.34.5 \
 && mkdir -p /data && chown -R node:node /data /app
USER node
VOLUME /data
EXPOSE 4000
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s CMD node -e "fetch('http://127.0.0.1:4000/api/random').then(r=>process.exit(r.status<500?0:1)).catch(()=>process.exit(1))"
# First start with an empty volume: copy the bundled snapshot in as the live library.
CMD ["sh", "-c", "[ -f /data/kaleido.db ] || cp library/kaleido.db /data/kaleido.db; exec node server.js"]
