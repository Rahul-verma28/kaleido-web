'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { downloadFile, formatBytes, formatCount, imageUrl, paletteBackground, resLabel, wallPath } from '@/lib/client';
import { useImageLoaded, useScreenPixels } from '@/lib/hooks';
import { favorites, toggleFavorite } from '@/lib/store';
import { btn, btnPrimary, chip, cx, iconBtn, label, segBtn, segmented } from '@/lib/ui';
import type { Wallpaper, WallpaperDetail } from '@/lib/types';
import { Icon, Logo } from './Icon';
import { toast } from './Toast';
import { Masonry } from './WallGrid';

type Mode = 'full' | 'desktop' | 'phone' | 'tablet';
const MODES: { id: Mode; icon: string; label: string }[] = [
  { id: 'full', icon: 'image', label: 'Image' },
  { id: 'desktop', icon: 'monitor', label: 'Desktop' },
  { id: 'phone', icon: 'phone', label: 'Phone' },
  { id: 'tablet', icon: 'tablet', label: 'Tablet' },
];
const SIZES = [
  { group: 'Desktop', label: '4K UHD', w: 3840, h: 2160 },
  { group: 'Desktop', label: 'QHD', w: 2560, h: 1440 },
  { group: 'Desktop', label: 'Full HD', w: 1920, h: 1080 },
  { group: 'Desktop', label: 'Ultrawide', w: 3440, h: 1440 },
  { group: 'Phone', label: 'Flagship', w: 1440, h: 3120 },
  { group: 'Phone', label: 'Standard', w: 1080, h: 2400 },
  { group: 'Tablet', label: 'Landscape', w: 2732, h: 2048 },
  { group: 'Tablet', label: 'Portrait', w: 2048, h: 2732 },
];

/** Thumbnail first (blurred), then the sharp preview fades in over it. */
function Progressive({ w }: { w: Wallpaper }) {
  const hi = useImageLoaded();
  const src = imageUrl(w.id, { w: w.ratio < 1 ? 1100 : 1800, fmt: 'webp' });
  return (
    <div className={cx('progressive relative size-full overflow-hidden', hi.loaded && 'is-ready')} style={{ background: paletteBackground(w.colors) }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="progressive-low absolute inset-0 size-full object-cover" src={w.thumb} alt="" referrerPolicy="no-referrer" />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img ref={hi.ref} className="progressive-high absolute inset-0 size-full object-cover" src={src} alt={w.title} onLoad={hi.onLoad} />
      {!hi.loaded && (
        <span className="absolute bottom-3.5 left-1/2 inline-flex -translate-x-1/2 items-center gap-[9px] whitespace-nowrap rounded-full bg-[rgba(8,8,14,0.6)] px-[13px] py-[7px] text-xs font-semibold text-white backdrop-blur-md">
          <Logo size={16} spinning /> Loading full quality
        </span>
      )}
    </div>
  );
}

function Clock() {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => setNow(new Date()), []);
  if (!now) return null;
  return (
    <div className="absolute inset-x-0 top-[13%] z-2 grid justify-items-center text-white [text-shadow:0_2px_18px_rgba(0,0,0,0.45)]">
      <b className="text-[clamp(44px,9vh,76px)] leading-none font-semibold tracking-[-0.03em]">
        {now.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }).replace(/\s?[AP]M/i, '')}
      </b>
      <span className="mt-1.5 text-sm font-semibold opacity-90">{now.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' })}</span>
    </div>
  );
}

function Stage({ w, mode }: { w: Wallpaper; mode: Mode }) {
  if (mode === 'full') {
    return (
      <div className="w-full overflow-hidden rounded-2xl shadow-soft" style={{ aspectRatio: String(w.ratio), maxWidth: `calc(76vh * ${w.ratio})` }}>
        <Progressive w={w} />
      </div>
    );
  }
  if (mode === 'desktop') {
    return (
      <div className="mock-desktop grid w-full max-w-[860px] justify-items-center">
        <div className="mock-screen relative aspect-video w-full overflow-hidden rounded-[14px] bg-black">
          <Progressive w={w} />
          <div className="absolute bottom-[3.5%] left-1/2 flex -translate-x-1/2 gap-[7px] rounded-xl bg-white/20 px-[9px] py-1.5 backdrop-blur-md">
            {[0, 1, 2, 3, 4].map((i) => <i key={i} className="size-5 rounded-md bg-white/55" />)}
          </div>
        </div>
        <div className="mock-stand h-[46px] w-[22%]" />
      </div>
    );
  }
  return (
    <div className={cx('grid justify-items-center', mode === 'phone' ? 'mock-phone' : 'mock-tablet')}>
      <div className={cx('mock-screen relative overflow-hidden bg-black',
        mode === 'phone' ? 'aspect-9/19.5 h-[min(64vh,640px)] rounded-[42px]' : 'aspect-3/4 h-[min(62vh,620px)] rounded-[26px]')}>
        <Progressive w={w} />
        <Clock />
      </div>
    </div>
  );
}

export function DetailView({ w, compact = false }: { w: WallpaperDetail; compact?: boolean }) {
  const [mode, setMode] = useState<Mode>('full');
  const [sizesOpen, setSizesOpen] = useState(false);
  const liked = favorites.use().includes(w.id);
  const [sw, sh] = useScreenPixels();

  useEffect(() => { setSizesOpen(false); setMode('full'); }, [w.id]);

  const download = (size?: { w: number; h: number }) => {
    downloadFile(imageUrl(w.id, { dl: true, ...size }));
    toast('Preparing your download…', 'download');
  };
  const share = async () => {
    const url = `${location.origin}${wallPath(w)}`;
    try {
      if (navigator.share) await navigator.share({ title: w.title, url });
      else { await navigator.clipboard.writeText(url); toast('Link copied'); }
    } catch { /* share sheet dismissed */ }
  };
  const copyColor = async (hex: string) => {
    try { await navigator.clipboard.writeText(hex); toast(`${hex} copied`); } catch { toast('Couldn’t copy that colour', 'close'); }
  };
  const fitsScreen = sw > 0 && Math.abs(w.ratio - sw / sh) < 0.02 && w.width <= sw;

  return (
    <>
      <div className="grid items-start gap-7 min-[1081px]:grid-cols-[minmax(0,1fr)_380px]">
        <div className="detail-glow relative isolate flex flex-col items-center gap-[18px] overflow-hidden rounded-[26px] border border-line bg-bg-2 p-[18px] min-[1081px]:min-h-[min(78vh,780px)]"
          style={{ ['--glow' as string]: w.colors[0] || '#333' }}>
          <div className={segmented}>
            {MODES.map((m) => (
              <button key={m.id} className={cx(segBtn(mode === m.id), 'max-md:px-[11px]')} onClick={() => setMode(m.id)} aria-pressed={mode === m.id}>
                <Icon name={m.icon} size={16} /> {m.label}
              </button>
            ))}
          </div>
          <div key={mode} className="grid min-h-0 w-full flex-1 animate-[k-canvas-in_0.6s_var(--ease-soft)] place-items-center"><Stage w={w} mode={mode} /></div>
        </div>

        <aside className={cx('grid justify-items-start gap-3.5 *:max-w-full min-[1081px]:sticky', compact ? 'min-[1081px]:top-3' : 'min-[1081px]:top-[88px]')}>
          <Link className={chip()} href={`/category/${w.category}`}>{w.categoryName}</Link>
          <h1 className="font-display text-[clamp(28px,3vw,38px)] font-extrabold">{w.title}</h1>
          <p className="text-muted tabular-nums">
            <b className="mr-1.5 rounded-md bg-a1 px-2 py-0.5 text-xs text-on-accent">{resLabel(w.width, w.height)}</b>
            {w.width} × {w.height}
            {w.fileSize ? <> · {formatBytes(w.fileSize)}</> : null}
            {w.fileType ? <> · {w.fileType.replace('image/', '').toUpperCase()}</> : null}
          </p>

          <div className="mt-1.5 flex w-full gap-2">
            <button className={cx(btnPrimary, 'h-[50px] flex-1')} onClick={() => download()}><Icon name="download" size={19} /> Download original</button>
            <button className={cx(iconBtn, 'size-[50px]', liked && 'text-a3')} onClick={() => toggleFavorite(w.id)} aria-pressed={liked}
              aria-label={liked ? 'Remove from favorites' : 'Add to favorites'}>
              <Icon name="heart" fill={liked} />
            </button>
            <button className={cx(iconBtn, 'size-[50px]')} onClick={share} aria-label="Share"><Icon name="share" /></button>
          </div>
          {sw > 0 && !fitsScreen && (
            <button className={cx(btn, 'w-full')} onClick={() => download({ w: sw, h: sh })}>
              <Icon name="sparkles" size={18} /> Fit to this screen <small className="font-medium opacity-65">{sw} × {sh}</small>
            </button>
          )}
          <button className="inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-muted hover:text-fg" onClick={() => setSizesOpen((v) => !v)} aria-expanded={sizesOpen}>
            More sizes <Icon name="chevron" size={16} className={cx('transition-transform', sizesOpen && 'rotate-180')} />
          </button>
          {sizesOpen && (
            <div className="grid w-full animate-menu gap-1 rounded-card border border-line bg-surface p-2">
              {SIZES.map((s) => (
                <button key={s.label + s.w} onClick={() => download(s)} className="flex items-center gap-2.5 rounded-[10px] px-2.5 py-[9px] text-left text-muted hover:bg-surface-2 hover:text-fg">
                  <span className="flex-1"><b className="mr-1 text-fg">{s.group}</b> {s.label}</span>
                  <em className="text-[12.5px] not-italic tabular-nums">{s.w} × {s.h}</em><Icon name="download" size={15} />
                </button>
              ))}
              <p className="px-2.5 pt-1.5 pb-1 text-xs text-faint">Smart-cropped around the subject. Nothing is ever upscaled.</p>
            </div>
          )}

          <div className="grid w-full gap-2.5 border-t border-line pt-3.5">
            <h3 className={label}>Palette</h3>
            <div className="flex h-[46px] overflow-hidden rounded-xl">
              {w.colors.map((c) => (
                <button key={c} style={{ background: c }} onClick={() => copyColor(c)} aria-label={`Copy colour ${c}`} title={c}
                  className="flex-1 transition-[flex] duration-300 ease-soft hover:flex-[2.2]" />
              ))}
            </div>
          </div>

          <div className="grid w-full gap-2.5 border-t border-line pt-3.5">
            <h3 className={label}>Tags</h3>
            <div className="flex flex-wrap gap-2">
              {w.tags.map((t) => <Link key={t} className={chip()} href={`/tag/${encodeURIComponent(t)}`}>{t}</Link>)}
            </div>
          </div>

          <div className="grid w-full gap-[5px] border-t border-line pt-3.5 text-[13.5px] text-muted [&_a]:font-semibold [&_a]:text-fg [&_a]:capitalize [&_a]:underline [&_a]:decoration-line-2 [&_a]:underline-offset-3">
            <h3 className={label}>Credit</h3>
            <p>
              {w.author ? <>Shared by {w.authorUrl ? <a href={w.authorUrl} target="_blank" rel="noreferrer">{w.author}</a> : w.author} on </> : 'From '}
              {w.sourceUrl ? <a href={w.sourceUrl} target="_blank" rel="noreferrer">{w.source} <Icon name="external" size={13} className="inline" /></a> : w.source}
            </p>
            {w.originUrl && <p><a href={w.originUrl} target="_blank" rel="noreferrer">Original artwork <Icon name="external" size={13} className="inline" /></a></p>}
            {w.license && <p className="text-faint">Licence: {w.license}</p>}
            <p className="text-faint"><Icon name="heart" size={13} className="inline" /> {formatCount(w.likes)} · <Icon name="download" size={13} className="inline" /> {formatCount(w.downloads)}</p>
          </div>
        </aside>
      </div>

      {w.related.length > 0 && (
        <section className="mt-14">
          <h2 className="mb-[22px] font-display text-[clamp(24px,3vw,34px)] font-bold">More like this</h2>
          <Masonry items={w.related} minColumn={220} />
        </section>
      )}
    </>
  );
}
