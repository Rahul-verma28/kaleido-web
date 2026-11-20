// Wikimedia Commons — "Featured pictures": the community-voted best real-world photographs.
// Everything here is freely licensed (CC / public domain) and needs no API key.
// Only files that carry camera EXIF data are kept, which filters out paintings, maps and diagrams.
import { normalizeTag } from '../lib/tagging.js';

const API = 'https://commons.wikimedia.org/w/api.php';
const PER_PAGE = 50;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const strip = (html) => String(html || '').replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
const clean = (url) => String(url).split('?')[0];

function titleOf(file) {
  return file.replace(/^File:/, '').replace(/\.[a-z0-9]+$/i, '').replace(/_/g, ' ')
    .replace(/\s*[-–,(]\s*(DSC|IMG|P\d|\d{4}[-_.]\d{2}|by |©).*$/i, '').replace(/\s+\d{5,}.*$/, '').trim();
}

export const wikimedia = {
  name: 'wikimedia',
  enabled: () => true,
  canEnrich: false,
  plainQueries: true,   // uses a category's everyday `photoQueries`
  photoOnly: true,      // only runs for categories that have photo queries

  async search(query, { orientation, page }) {
    if (orientation === 'portrait') return []; // one pass returns both shapes
    await sleep(700);
    const url = new URL(API);
    const params = {
      action: 'query', format: 'json', generator: 'search', gsrnamespace: '6', gsrlimit: String(PER_PAGE),
      gsroffset: String((page - 1) * PER_PAGE),
      gsrsearch: `${query} incategory:"Featured_pictures_on_Wikimedia_Commons" filemime:image/jpeg filew:>1900`,
      prop: 'imageinfo', iiprop: 'url|size|mime|extmetadata|commonmetadata', iiurlwidth: '640',
      iiextmetadatafilter: 'Artist|LicenseShortName|Categories|DateTimeOriginal',
    };
    for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);
    const res = await fetch(url, { headers: { 'User-Agent': 'KaleidoCollector/1.0 (wallpaper library)' }, signal: AbortSignal.timeout(40000) });
    if (!res.ok) throw new Error(`commons.wikimedia.org responded ${res.status}`);
    const json = await res.json();
    const out = [];
    for (const p of Object.values(json.query?.pages || {})) {
      const i = p.imageinfo?.[0];
      if (!i || !i.thumburl) continue;
      const ratio = i.width / i.height;
      const exif = Object.fromEntries((i.commonmetadata || []).map((m) => [m.name, m.value]));
      if (!exif.Model && !exif.Make) continue;                     // not straight from a camera
      if (ratio > 2.5 || ratio < 0.42) continue;                   // stitched panoramas make poor wallpapers
      if (Math.min(i.width, i.height) < 1080) continue;
      if (i.width * i.height > 120e6 || i.size > 45e6) continue;   // too heavy to resize on demand
      const meta = i.extmetadata || {};
      const cats = String(meta.Categories?.value || '').split('|').map((c) => c.toLowerCase());
      if (cats.some((c) => /paintings|engravings|maps of|drawings|illustrations|diagrams|portraits of|people of/.test(c))) continue;
      const artist = strip(meta.Artist?.value).slice(0, 80) || null;
      out.push({
        source: 'wikimedia',
        sourceId: String(p.pageid),
        sourceUrl: i.descriptionurl,
        originUrl: null,
        title: titleOf(p.title),
        author: artist,
        authorUrl: null,
        license: strip(meta.LicenseShortName?.value) || 'See source',
        width: i.width,
        height: i.height,
        fileSize: i.size,
        fileType: 'image/jpeg',
        fullUrl: clean(i.url),
        thumbUrl: clean(i.thumburl).replace(/\/\d+px-/, '/500px-'),   // 500px is one of Commons' standard thumbnail widths
        colors: [],
        popularity: 150, // featured pictures are all hand-picked; give them a fair place in "popular"
        views: 0,
        createdAt: /^\d{4}-\d{2}-\d{2}/.test(meta.DateTimeOriginal?.value || '') ? meta.DateTimeOriginal.value.slice(0, 19) : null,
        sourceTags: titleOf(p.title).toLowerCase().split(/[^a-z]+/).filter((w) => w.length > 3).slice(0, 6).map(normalizeTag),
      });
    }
    return out;
  },
};
