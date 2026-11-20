// Licensed sources. These only switch on when you put an API key in `.env`.
// Both grant a free-to-use licence, which makes them the right choice for a public launch.
//   PEXELS_API_KEY        https://www.pexels.com/api/
//   UNSPLASH_ACCESS_KEY   https://unsplash.com/developers
import { normalizeTag } from '../lib/tagging.js';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function getJson(url, headers) {
  const res = await fetch(url, { headers, signal: AbortSignal.timeout(30000) });
  if (res.status === 429) throw new Error('rate limited — try again later or lower --pages');
  if (!res.ok) throw new Error(`${new URL(url).host} responded ${res.status}`);
  return res.json();
}

const wordsOf = (text) =>
  [...new Set(String(text || '').toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length > 3))].slice(0, 8).map(normalizeTag);

export const pexels = {
  name: 'pexels',
  enabled: () => Boolean(process.env.PEXELS_API_KEY),
  canEnrich: false,
  async search(query, { orientation, page }) {
    await sleep(400);
    const url = `https://api.pexels.com/v1/search?query=${encodeURIComponent(query)}&orientation=${orientation}&size=large&per_page=40&page=${page}`;
    const json = await getJson(url, { Authorization: process.env.PEXELS_API_KEY });
    return (json.photos || []).filter((p) => Math.max(p.width, p.height) >= 1920).map((p) => ({
      source: 'pexels',
      sourceId: String(p.id),
      sourceUrl: p.url,
      originUrl: null,
      title: p.alt,
      author: p.photographer,
      authorUrl: p.photographer_url,
      license: 'Pexels License',
      width: p.width,
      height: p.height,
      fileSize: null,
      fileType: 'image/jpeg',
      fullUrl: p.src.original,
      thumbUrl: p.src.large,
      colors: p.avg_color ? [p.avg_color] : [],
      popularity: 0,
      views: 0,
      createdAt: null,
      sourceTags: wordsOf(p.alt),
    }));
  },
};

export const unsplash = {
  name: 'unsplash',
  enabled: () => Boolean(process.env.UNSPLASH_ACCESS_KEY),
  canEnrich: false,
  async search(query, { orientation, page }) {
    await sleep(1200); // the free tier allows 50 requests/hour — keep --pages low
    const url = `https://api.unsplash.com/search/photos?query=${encodeURIComponent(query)}&orientation=${orientation}&per_page=30&page=${page}`;
    const json = await getJson(url, { Authorization: `Client-ID ${process.env.UNSPLASH_ACCESS_KEY}` });
    return (json.results || []).filter((p) => Math.max(p.width, p.height) >= 1920).map((p) => ({
      source: 'unsplash',
      sourceId: p.id,
      sourceUrl: p.links.html,
      originUrl: null,
      title: p.description || p.alt_description,
      author: p.user?.name,
      authorUrl: p.user?.links?.html,
      license: 'Unsplash License',
      width: p.width,
      height: p.height,
      fileSize: null,
      fileType: 'image/jpeg',
      fullUrl: p.urls.full,
      thumbUrl: p.urls.small,
      colors: p.color ? [p.color] : [],
      popularity: p.likes || 0,
      views: 0,
      createdAt: p.created_at,
      sourceTags: wordsOf(p.alt_description),
    }));
  },
};
