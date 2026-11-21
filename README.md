# Kaleido — website, API and collector

The Next.js 16 + Tailwind 4 website for Kaleido, a library of 3D, 4K and real-photo wallpapers.
The same project serves the `/api` routes used by the [Kaleido app](https://github.com/Rahul-verma28/kaleido-app) (desktop + Android) and contains the
collector that fills and tags the library.

```
app/         pages (App Router), /api route handlers, sitemap, robots
components/  UI (Tailwind)
lib/         database (SQLite via node:sqlite), queries, image resizing, helpers
scripts/     the collector (scrape.js), snapshot.js, fix-titles.js
library/     kaleido.db — read-only snapshot of the library, shipped with deployments
data/        the live library + image cache when running locally or on your own server (not in git)
```

## Run it

Needs Node 22.13 or newer.

```bash
npm install
```

```bash
npm run dev
```

On first run with no `data/` folder, copy the snapshot in: `mkdir data && cp library/kaleido.db data/` (or run the collector).

Open http://localhost:4000. The API is at http://localhost:4000/api/meta.

## Deploying

**Vercel (current):** import this repository — no settings needed. On Vercel the site reads the library from
`library/kaleido.db` (read-only), caches resized images in the CDN, and sends full-size originals straight from their
source (Vercel functions can't return more than 4.5 MB). Download counts aren't recorded there.

To publish new wallpapers: run the collector locally, then

```bash
npm run snapshot
```

and commit `library/kaleido.db`. Vercel redeploys on push.

**Your own server (Docker):** see [DEPLOY.md](DEPLOY.md). That setup keeps a writable library and can run the collector on a schedule.

## The collector

From this folder:

```bash
node scripts/scrape.js --pages 3 --enrich 300
```

| Option | What it does |
| --- | --- |
| `--pages N` | Pages per search. Default 1. |
| `--start-page N` | Skip pages already collected and go deeper. |
| `--category 3d,space` | Only these themes. |
| `--source wallhaven` | Only one source: `wallhaven`, `wikimedia`, `pexels`, `unsplash`. |
| `--photos-only` | Only real-world photography searches. |
| `--query "liquid chrome" --category 3d` | One custom search, filed under a theme. |
| `--enrich 500` | Afterwards, fetch real tags for the 500 most popular untagged wallpapers. |
| `--recategorize` | Re-file wallpapers that landed in the wrong theme (e.g. wildlife found by a landscape search). |

Themes and their searches are in `lib/catalog.js`.

Every wallpaper is tagged by its search, by what can be read from the file (4K/5K/8K, phone/desktop/ultrawide, colours,
AMOLED, photo vs art) and, after `--enrich`, by the source's own tags.

### Sources and licensing

| Source | Needs | Licence |
| --- | --- | --- |
| Wallhaven | nothing | **Not licensed for redistribution** — artwork and photos belong to their creators |
| Wikimedia Commons (featured pictures) | nothing | Free licences (CC BY / BY-SA / public domain) — **credit the author** (the site does) |
| Pexels | `PEXELS_API_KEY` in `.env` | Free to use |
| Unsplash | `UNSPLASH_ACCESS_KEY` in `.env` | Free to use |

Before a public launch, add Pexels / Unsplash keys (copy `.env.example` to `.env`) or get permission for anything else you host.

## SEO

- Every page is server-rendered with its own title, description, canonical URL and social preview image.
- Real URLs for themes and tags: `/category/space`, `/tag/aurora`, `/w/<id>` — each can rank on its own.
- `sitemap.xml` lists every wallpaper, theme and popular tag; `robots.txt` keeps `/api` and favourites out of the index.
- Wallpaper pages carry schema.org `ImageObject` data (size, author, licence).
- Search-result pages and tiny tags are `noindex` so they don't dilute the site.
- Set `SITE_URL` in production so all of the above point at your domain.

## API

| Endpoint | |
| --- | --- |
| `GET /api/wallpapers` | `q`, `category`, `style` (photo / art), `device` (desktop / mobile / tablet / ultrawide), `color`, `tag`, `res` (hd / 2k / 4k / 5k / 8k), `sort` (trending / popular / new / downloads / largest / random), `page`, `limit`, `ids` |
| `GET /api/wallpapers/:id` | One wallpaper plus related ones |
| `GET /api/wallpapers/:id/image` | `w`, `h` (smart-cropped, never upscaled), `fmt=webp`, `dl=1` to download |
| `GET /api/meta` | Themes, popular tags, colours, devices, totals |
| `GET /api/suggest?q=` | Search suggestions |
| `GET /api/featured` | Wallpaper of the day and the hero wall |
| `GET /api/random` | One random wallpaper |

Images are fetched from the source once and cached in `data/cache` (3 GB cap; set `KALEIDO_CACHE_GB` to change).
For Wikimedia photos, previews and screen-sized downloads start from Wikimedia's own scaled copies instead of the full
camera original, which is several times faster.
