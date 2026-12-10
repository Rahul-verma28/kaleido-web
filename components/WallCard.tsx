'use client';
import Link from 'next/link';
import { memo, useRef, type CSSProperties, type MouseEvent, type PointerEvent } from 'react';
import { cardRatio, paletteBackground, resLabel, wallPath } from '@/lib/client';
import { useImageLoaded } from '@/lib/hooks';
import { favorites, toggleFavorite } from '@/lib/store';
import { cx } from '@/lib/ui';
import type { Wallpaper } from '@/lib/types';
import { Icon } from './Icon';

const glass = 'border border-white/15 bg-[rgba(8,8,14,0.55)] backdrop-blur-md';

export const WallCard = memo(function WallCard({ wallpaper: w, index = 0 }: { wallpaper: Wallpaper; index?: number }) {
  const liked = favorites.use().includes(w.id);
  const img = useImageLoaded();
  const el = useRef<HTMLAnchorElement>(null);

  const onMove = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse' || !el.current) return;
    const r = el.current.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    el.current.style.setProperty('--ry', `${(x - 0.5) * 9}deg`);
    el.current.style.setProperty('--rx', `${(0.5 - y) * 9}deg`);
    el.current.style.setProperty('--gx', `${x * 100}%`);
    el.current.style.setProperty('--gy', `${y * 100}%`);
  };
  const onLeave = () => {
    el.current?.style.setProperty('--ry', '0deg');
    el.current?.style.setProperty('--rx', '0deg');
  };
  const onLike = (e: MouseEvent) => { e.preventDefault(); e.stopPropagation(); toggleFavorite(w.id); };

  return (
    <Link ref={el} href={wallPath(w)} scroll={false} onPointerMove={onMove} onPointerLeave={onLeave}
      className={cx('k-card relative isolate block w-full overflow-hidden rounded-card bg-surface', img.loaded && 'is-loaded')}
      style={{ aspectRatio: String(cardRatio(w)), ['--delay' as string]: `${Math.min(index % 12, 11) * 45}ms` } as CSSProperties}>
      <span className="k-card-palette k-sweep absolute inset-0 z-0" style={{ background: paletteBackground(w.colors) }} />
      {/* eslint-disable-next-line @next/next/no-img-element -- thumbnails come straight from the source CDNs */}
      <img ref={img.ref} src={w.thumb} alt={w.title} loading="lazy" decoding="async" referrerPolicy="no-referrer"
        onLoad={img.onLoad} className="k-card-img absolute inset-0 z-1 size-full object-cover" />
      <span className="k-card-glare pointer-events-none absolute inset-0 z-2 opacity-0 transition-opacity duration-300" />
      <span className={cx('absolute top-3 left-3 z-3 rounded-full px-[9px] py-[3px] text-[11px] font-bold tracking-[0.06em] text-white', glass)}>
        {resLabel(w.width, w.height)}
      </span>
      <button type="button" onClick={onLike} aria-label={liked ? 'Remove from favorites' : 'Add to favorites'} aria-pressed={liked}
        className={cx('k-card-like absolute top-2 right-2 z-4 grid size-[38px] scale-80 place-items-center rounded-full opacity-0 transition duration-300 ease-soft active:scale-85',
          glass, liked ? 'is-on text-[#ff5c8a]' : 'text-white')}>
        <Icon name="heart" size={17} fill={liked} />
      </button>
      <span className="k-card-info absolute inset-x-0 bottom-0 z-3 flex translate-y-2 flex-col gap-px bg-linear-to-b from-transparent to-[rgba(4,4,10,0.82)] px-3.5 pt-9 pb-[13px] text-white opacity-0 transition duration-300 ease-soft">
        <span className="truncate text-sm font-bold">{w.title}</span>
        <span className="text-xs tabular-nums opacity-75">{w.width} × {w.height}</span>
      </span>
    </Link>
  );
});
