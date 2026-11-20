'use client';
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { cardRatio } from '@/lib/client';
import { btn } from '@/lib/ui';
import type { Wallpaper } from '@/lib/types';
import { PrismLoader } from './Icon';
import { WallCard } from './WallCard';

const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

/**
 * Balanced masonry: each card goes to whichever column is currently shortest, so new pages
 * append without reshuffling. Before JavaScript measures the width (server render, crawlers)
 * it falls back to plain CSS columns, so the HTML is complete and readable on its own.
 */
export function Masonry({ items, minColumn = 260, gap = 16 }: { items: Wallpaper[]; minColumn?: number; gap?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [cols, setCols] = useState(0);
  useIsoLayoutEffect(() => {
    const el = ref.current!;
    const measure = () => setCols(Math.max(2, Math.floor((el.clientWidth + gap) / (minColumn + gap))));
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [minColumn, gap]);

  const columns = useMemo(() => {
    if (!cols) return [];
    const out: { item: Wallpaper; index: number }[][] = Array.from({ length: cols }, () => []);
    const heights = new Array(cols).fill(0);
    items.forEach((item, index) => {
      const c = heights.indexOf(Math.min(...heights));
      out[c].push({ item, index });
      heights[c] += 1 / cardRatio(item) + 0.06;
    });
    return out;
  }, [items, cols]);

  if (!cols) {
    return (
      <div ref={ref} style={{ columnWidth: minColumn, columnGap: gap }}>
        {items.map((item, index) => (
          <div key={item.id} className="break-inside-avoid" style={{ marginBottom: gap }}><WallCard wallpaper={item} index={index} /></div>
        ))}
      </div>
    );
  }
  return (
    <div ref={ref} className="flex items-start" style={{ gap }}>
      {columns.map((col, i) => (
        <div key={i} className="flex min-w-0 flex-1 flex-col" style={{ gap }}>
          {col.map(({ item, index }) => <WallCard key={item.id} wallpaper={item} index={index} />)}
        </div>
      ))}
    </div>
  );
}

/** Placeholder wall while the first page loads: shards of light sweep across empty tiles. */
export function SkeletonGrid({ count = 12, minColumn = 260 }: { count?: number; minColumn?: number }) {
  const shapes = [1.6, 0.7, 1.78, 1.2, 0.62, 1.78, 1.4, 0.8, 1.78, 0.56, 1.5, 1.78];
  return (
    <div style={{ columnWidth: minColumn, columnGap: 16 }} aria-hidden="true">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="k-sweep mb-4 animate-rise break-inside-avoid rounded-card bg-surface"
          style={{ aspectRatio: String(shapes[i % shapes.length]), animationDelay: `${i * 70}ms` }} />
      ))}
    </div>
  );
}

export function GridMessage({ title, children, action }: { title: string; children?: ReactNode; action?: ReactNode }) {
  return (
    <div className="grid justify-items-center gap-3 px-5 py-[70px] text-center text-muted">
      <h3 className="font-display text-[22px] font-bold text-fg">{title}</h3>
      {children && <p className="max-w-[46ch]">{children}</p>}
      {action}
    </div>
  );
}

type GridState = { items: Wallpaper[]; loading: boolean; error: string | null; hasMore: boolean; loadMore: () => void; retry: () => void };

/** Masonry + infinite scroll + loading / empty / error states in one place. */
export function InfiniteGrid({ state, empty, minColumn }: { state: GridState; empty?: ReactNode; minColumn?: number }) {
  const sentinel = useRef<HTMLDivElement>(null);
  const { items, loading, error, hasMore, loadMore, retry } = state;

  useEffect(() => {
    const el = sentinel.current;
    if (!el || loading || error || !hasMore) return;
    const io = new IntersectionObserver((entries) => { if (entries[0].isIntersecting) loadMore(); }, { rootMargin: '900px 0px' });
    io.observe(el);
    return () => io.disconnect();
  }, [items.length, loading, error, hasMore, loadMore]);

  if (!items.length && loading) return <SkeletonGrid minColumn={minColumn} />;
  if (!items.length && error) return <GridMessage title="Something went wrong" action={<button className={btn} onClick={retry}>Try again</button>}>{error}</GridMessage>;
  if (!items.length) return <>{empty ?? <GridMessage title="Nothing here yet">Try a different search or remove a filter.</GridMessage>}</>;

  return (
    <>
      <Masonry items={items} minColumn={minColumn} />
      <div ref={sentinel} className="grid min-h-20 place-items-center">
        {loading && <PrismLoader label="Loading more" />}
        {error && <GridMessage title="Couldn’t load more" action={<button className={btn} onClick={retry}>Try again</button>}>{error}</GridMessage>}
        {!hasMore && !loading && items.length > 12 && <span className="py-10 text-[13px] text-faint">You’ve seen them all</span>}
      </div>
    </>
  );
}
