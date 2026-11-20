'use client';
import { useMemo, useState } from 'react';
import { downloadFile, imageUrl, paletteBackground } from '@/lib/client';
import { useInfinite } from '@/lib/hooks';
import { btnGlass, cx, segBtn, segmented } from '@/lib/ui';
import type { ListResult, Wallpaper } from '@/lib/types';
import { FadeImg } from './FadeImg';
import { Icon } from './Icon';
import { toast } from './Toast';
import { InfiniteGrid } from './WallGrid';

/** The drifting, tilted wall of wallpapers behind the headline. */
export function HeroWall({ items }: { items: Wallpaper[] }) {
  const columns = useMemo(() => {
    const cols: Wallpaper[][] = [[], [], [], [], []];
    items.forEach((w, i) => cols[i % cols.length].push(w));
    return cols;
  }, [items]);
  return (
    <div className="absolute inset-0 z-1 overflow-hidden perspective-[1400px]" aria-hidden="true">
      <div className="hero-wall-plane absolute -top-[30%] -right-[70%] flex w-[190%] gap-[18px] opacity-55 md:-top-[40%] md:-right-1/2 md:w-[130%] min-[1081px]:-right-[16%] min-[1081px]:w-[86%] min-[1081px]:opacity-100">
        {columns.map((col, c) => (
          <div key={c} className={cx('hero-wall-col flex flex-1 flex-col gap-[18px]', c % 2 === 1 && '[animation-direction:reverse]')}
            style={{ animationDuration: `${46 + c * 7}s` }}>
            {[...col, ...col].map((w, i) => (
              <div key={i} className="aspect-16/10 overflow-hidden rounded-[14px] shadow-[0_30px_60px_-20px_rgba(0,0,0,0.7)]" style={{ background: paletteBackground(w.colors) }}>
                <FadeImg src={w.thumb} eager className="size-full object-cover" />
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export function DownloadButton({ id }: { id: string }) {
  return (
    <button className={btnGlass} onClick={() => { downloadFile(imageUrl(id, { dl: true })); toast('Download started', 'download'); }}>
      <Icon name="download" size={18} /> Download
    </button>
  );
}

const FEEDS = [
  { id: 'trending', label: 'Trending' },
  { id: 'new', label: 'New' },
  { id: 'popular', label: 'Most loved' },
];

/** "Fresh on the wall": switchable feed with endless scrolling. Page 1 arrives server-rendered. */
export function HomeFeed({ initial }: { initial: ListResult }) {
  const [feed, setFeed] = useState('trending');
  const grid = useInfinite({ sort: feed, limit: 30 }, initial);
  return (
    <>
      <div className="mb-[22px] flex flex-wrap items-center justify-between gap-4">
        <h2 className="font-display text-[clamp(24px,3vw,34px)] font-bold">Fresh on the wall</h2>
        <div className={segmented} role="tablist">
          {FEEDS.map((f) => (
            <button key={f.id} role="tab" aria-selected={feed === f.id} className={segBtn(feed === f.id)} onClick={() => setFeed(f.id)}>{f.label}</button>
          ))}
        </div>
      </div>
      <InfiniteGrid state={grid} />
    </>
  );
}
