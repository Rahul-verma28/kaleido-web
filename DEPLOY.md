# Deploying Kaleido

Kaleido's website and API are one Next.js server. It keeps the wallpaper library in a SQLite file and
caches images on disk, so it needs **a server with a persistent disk** — a small VPS is ideal.
(Serverless hosts like Vercel or Netlify throw the disk away between requests; see the end of this file.)

## What you need

| | Typical cost | Notes |
| --- | --- | --- |
| A Linux VPS, 2 GB RAM, 40 GB disk | about $5–7/month | Hetzner CX22, DigitalOcean Basic, Vultr, Linode |
| A domain name | about $10–15/year | Optional at first — you can use the server's IP |
| Docker on the server | free | `curl -fsSL https://get.docker.com \| sh` |

## 1. Put the code on the server

```bash
git clone <your-repo-url> kaleido && cd kaleido
```

## 2. Configure

Create `.env` next to `docker-compose.yml`:

```bash
SITE_URL=https://your-domain.com
KALEIDO_CACHE_GB=10
# Optional, for licensed photos:
PEXELS_API_KEY=
UNSPLASH_ACCESS_KEY=
```

## 3. Start it

```bash
docker compose up -d --build
```

The site is now on port 4000. Check it with `curl http://localhost:4000/api/meta`.

## 4. Fill the library

Either copy the library you already collected on your PC (fastest — run on your PC):

```bash
cd site && node -e "require('node:sqlite'); const d=new (require('node:sqlite').DatabaseSync)('data/kaleido.db'); d.exec('PRAGMA wal_checkpoint(TRUNCATE)')"
```

```bash
scp site/data/kaleido.db your-server:~/kaleido/kaleido.db
```

```bash
docker compose cp kaleido.db kaleido:/data/kaleido.db && docker compose restart kaleido
```

…or collect fresh on the server:

```bash
docker compose exec kaleido node site/scripts/scrape.js --enrich 500
```

## 5. HTTPS with a domain

Point your domain's A record at the server, then put Caddy in front (it fetches HTTPS certificates automatically).
Add to `docker-compose.yml`:

```yaml
  caddy:
    image: caddy:2
    restart: unless-stopped
    ports: ["80:80", "443:443"]
    volumes:
      - ./Caddyfile:/etc/caddy/Caddyfile
      - caddy-data:/data
```

and `caddy-data:` under `volumes:`. Create `Caddyfile`:

```
your-domain.com {
  reverse_proxy kaleido:4000
}
```

Then remove the `ports:` line from the `kaleido` service so only Caddy is public, and run `docker compose up -d`.

## 6. Keep the library growing

A weekly collector run (crontab -e on the server):

```
0 4 * * 1 cd ~/kaleido && docker compose exec -T kaleido node site/scripts/scrape.js --pages 2 --enrich 200 >> collector.log 2>&1
```

## 7. Point the apps at your server

Create `app/.env.production` with your address, so the apps you build work out of the box:

```
VITE_API_URL=https://your-domain.com
```

Then rebuild them (`npm run desktop:package -w app` for Windows, `npm run android:release -w app` for Android).
Users can also change the address in the app's Settings.

## 8. Tell search engines

Submit `https://your-domain.com/sitemap.xml` in Google Search Console and Bing Webmaster Tools.

## Updating

```bash
git pull && docker compose up -d --build
```

The library volume is kept across updates.

## Backups

```bash
docker compose cp kaleido:/data/kaleido.db ./kaleido-backup.db
```

The image cache doesn't need backing up — it refills itself from the sources.

## If you'd rather use Vercel

Possible, but two parts must move off the local disk first: the database to hosted Postgres (for example Neon) and the image
cache to object storage (for example Cloudflare R2). That's a code change, not just configuration.

## Daily library updates (GitHub Actions)

`.github/workflows/daily-collect.yml` runs every day at 03:00 India time (21:30 UTC):
it starts from `library/kaleido.db`, runs `node scripts/scrape.js --daily --enrich 250`, writes a new
snapshot and commits it. Vercel redeploys on that push. Run it by hand from the repository's
**Actions → Daily wallpaper collection → Run workflow**.

Optional repository secrets (Settings → Secrets and variables → Actions): `PEXELS_API_KEY`,
`UNSPLASH_ACCESS_KEY`, `WALLHAVEN_API_KEY`. Each source switches on when its key is present.

Collecting on your own computer as well? Pull first so you don't overwrite what the daily job added:

```bash
git pull
npm run library:pull      # copies library/kaleido.db over data/kaleido.db (backup kept)
npm run scrape -- --category superheroes --pages 3
npm run snapshot && git add library/kaleido.db && git commit -m "Library update" && git push
```

The snapshot grows about 2 MB per 1,000 wallpapers. GitHub refuses files over 100 MB, so around
45,000 wallpapers the library has to move to Git LFS or a hosted database.
