import 'server-only';
import { getMeta, listWallpapers, parseListParams } from './queries';

type SearchParams = Record<string, string | string[] | undefined>;
const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

/** Everything an explore-style page needs for its server render: meta, first page, and the shuffle seed. */
export function loadExplore(sp: SearchParams, fixed: { category?: string; tag?: string } = {}) {
  const p = parseListParams((k) => first(sp[k]));
  const seed = p.seed || (Math.floor(Math.random() * 9000) + 1);
  const params = {
    q: p.q, category: fixed.category || p.category, device: p.device, color: p.color, res: p.res,
    tag: fixed.tag || p.tag, style: p.style, sort: p.sort, seed: p.sort === 'random' ? seed : undefined, limit: 30,
  };
  return { meta: getMeta(), initial: listWallpapers(params), seed, q: p.q, style: p.style };
}
