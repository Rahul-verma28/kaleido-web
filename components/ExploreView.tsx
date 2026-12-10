'use client';
import { useMemo } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useInfinite } from '@/lib/hooks';
import { btnGhost, btnPrimary, btnSmall, chip, cx, pageTitle, segBtn, segmented, swatch } from '@/lib/ui';
import type { ListParams, ListResult, Meta } from '@/lib/types';
import { Icon } from './Icon';
import { GridMessage, InfiniteGrid } from './WallGrid';

const SORTS = [
  { id: 'trending', label: 'Trending' },
  { id: 'popular', label: 'Most loved' },
  { id: 'new', label: 'Newest' },
  { id: 'downloads', label: 'Most downloaded' },
  { id: 'largest', label: 'Highest resolution' },
  { id: 'random', label: 'Shuffle' },
];
const STYLES = [
  { id: '', label: 'Everything', icon: '' },
  { id: 'photo', label: 'Photos', icon: 'image' },
  { id: 'art', label: '3D & art', icon: 'sparkles' },
];
const DEVICE_ICONS: Record<string, string> = { desktop: 'monitor', mobile: 'phone', tablet: 'tablet', ultrawide: 'wide' };

/**
 * Search + filters + endless grid. Used by /explore, /category/[slug] and /tag/[tag]:
 * the path decides the theme or tag, the query string holds everything else.
 */
export function ExploreView({ meta, initial, fixed, seed, title, blurb, intro }: {
  meta: Meta; initial: ListResult; fixed: { category?: string; tag?: string }; seed: number; title: string; blurb?: string;
  /** A sentence or two describing the page, for readers and search engines. */
  intro?: string;
}) {
  const router = useRouter();
  const path = usePathname();
  const sp = useSearchParams();
  const get = (k: string) => sp.get(k) || undefined;
  const q = get('q'), device = get('device'), color = get('color'), res = get('res'), style = get('style'), sort = get('sort');
  const category = fixed.category || get('category');
  const tag = fixed.tag || get('tag');

  const params: ListParams = useMemo(() => ({
    q, category, device, color, res, tag, style, sort, seed: sort === 'random' ? seed : undefined, limit: 30,
  }), [q, category, device, color, res, tag, style, sort, seed]);
  const grid = useInfinite(params, initial);

  // Filters update the URL in place (shareable, back-button friendly) without a server round trip;
  // the grid fetches the new results itself.
  const go = (pathname: string, next: URLSearchParams) => {
    const qs = next.toString();
    window.history.replaceState(null, '', `${pathname}${qs ? `?${qs}` : ''}`);
  };
  const set = (key: string, value?: string) => {
    const next = new URLSearchParams(sp);
    if (value) next.set(key, value); else next.delete(key);
    go(path, next);
  };
  const toggle = (key: string, value: string) => set(key, sp.get(key) === value ? undefined : value);
  // Themes are real pages (/category/…) so each one can rank in search on its own.
  const pickCategory = (slug?: string) => {
    const next = new URLSearchParams(sp);
    next.delete('category');
    if (fixed.tag) next.set('tag', fixed.tag);
    if (!slug || slug === category) router.push(`/explore${next.size ? `?${next}` : ''}`, { scroll: false });
    else router.push(`/category/${slug}${next.size ? `?${next}` : ''}`, { scroll: false });
  };
  const clearAll = () => (fixed.category || fixed.tag ? router.push(sort ? `/explore?sort=${sort}` : '/explore', { scroll: false }) : go('/explore', new URLSearchParams(sort ? { sort } : {})));

  // Heading follows the filters live (they change without a server round trip).
  const cat = meta.categories.find((c) => c.slug === category);
  const heading = fixed.category || fixed.tag ? title
    : q ? `“${q}”` : cat ? cat.name : style === 'photo' ? 'Real-world photos' : style === 'art' ? '3D & digital art' : 'Explore wallpapers';
  const sub = fixed.category || fixed.tag ? blurb : cat && !q ? cat.blurb : undefined;

  const activeCount = [q, fixed.category ? undefined : category, device, color, res, fixed.tag ? undefined : tag, style].filter(Boolean).length;
  const countText = grid.loading && !grid.items.length ? 'Searching…' : `${grid.total.toLocaleString()} wallpaper${grid.total === 1 ? '' : 's'}`;

  return (
    <div className="mx-auto w-[calc(100%-32px)] pt-[34px] md:w-[min(1440px,100%-48px)]">
      <div className="mb-[26px] grid gap-1.5">
        <h1 className={cx(pageTitle, 'capitalize')}>{heading}</h1>
        <p className="text-muted">{countText}{sub ? ` · ${sub}` : ''}</p>
        {intro && <p className="max-w-[72ch] text-[15px] leading-relaxed text-muted">{intro}</p>}
      </div>

      <div className="sticky top-[60px] z-40 mb-[18px] grid gap-3 bg-[color-mix(in_srgb,var(--bg)_86%,transparent)] py-3.5 backdrop-blur-[18px] md:top-[68px]">
        <div className="flex flex-wrap items-center justify-between gap-x-[22px] gap-y-3.5">
          <div className={segmented}>
            <button className={segBtn(!device)} onClick={() => set('device')}>All screens</button>
            {meta.devices.map((d) => (
              <button key={d.id} className={segBtn(device === d.id)} onClick={() => set('device', d.id)}>
                <Icon name={DEVICE_ICONS[d.id]} size={16} /> {d.label}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <div className={segmented}>
              {STYLES.map((s) => (
                <button key={s.id} className={segBtn((style || '') === s.id)} onClick={() => set('style', s.id || undefined)}>
                  {s.icon && <Icon name={s.icon} size={16} />} {s.label}
                </button>
              ))}
            </div>
            <label className="relative inline-flex h-11 items-center gap-2 rounded-full border border-line bg-surface pr-3.5 pl-4 text-[13.5px] font-semibold focus-within:border-a1">
              <span className="text-faint">Sort</span>
              <select value={sort || (q ? '' : 'trending')} onChange={(e) => set('sort', e.target.value || undefined)}
                className="cursor-pointer appearance-none border-0 bg-transparent pr-[22px] text-fg outline-none [&_option]:bg-surface">
                {q && <option value="">Best match</option>}
                {SORTS.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
              </select>
              <Icon name="chevron" size={16} className="pointer-events-none absolute right-3 text-muted" />
            </label>
          </div>
        </div>

        <div className="no-scrollbar flex gap-2 overflow-x-auto">
          <button className={chip(!category)} onClick={() => pickCategory()}>All themes</button>
          {meta.categories.map((c) => (
            <button key={c.slug} className={chip(category === c.slug)} onClick={() => pickCategory(c.slug)}>{c.name}</button>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-x-[22px] gap-y-3.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="mr-1 text-xs font-bold uppercase tracking-[0.08em] text-faint">Colour</span>
            {meta.colors.map((c) => (
              <button key={c.name} className={swatch(color === c.name)} style={{ background: c.hex }} title={c.name}
                aria-label={`Colour ${c.name}`} aria-pressed={color === c.name} onClick={() => toggle('color', c.name)} />
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="mr-1 text-xs font-bold uppercase tracking-[0.08em] text-faint">At least</span>
            {meta.resolutions.map((r) => (
              <button key={r} className={chip(res === r)} onClick={() => toggle('res', r)}>{r.toUpperCase()}</button>
            ))}
          </div>
          {activeCount > 0 && (
            <button className={cx(btnGhost, btnSmall)} onClick={clearAll}>
              <Icon name="close" size={15} /> Clear {activeCount} filter{activeCount > 1 ? 's' : ''}
            </button>
          )}
        </div>
      </div>

      <InfiniteGrid state={grid} empty={
        <GridMessage title="No wallpapers match that" action={<button className={btnPrimary} onClick={clearAll}>Clear filters</button>}>
          Try a shorter search, a different colour, or clear the filters to see everything.
        </GridMessage>
      } />
    </div>
  );
}
