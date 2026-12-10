import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';
import { FadeImg } from '@/components/FadeImg';
import { DownloadButton, HeroWall, HomeFeed } from '@/components/HomeParts';
import { Icon } from '@/components/Icon';
import { SearchBox } from '@/components/SearchBox';
import { Masonry } from '@/components/WallGrid';
import { formatCount, imageUrl, paletteBackground, resLabel, wallPath } from '@/lib/client';
import { getFeatured, getMeta, listWallpapers } from '@/lib/queries';
import { btnPrimary, chip, cx, eyebrow, h2, sectionHead, wrap } from '@/lib/ui';

export const dynamic = 'force-dynamic';

export function generateMetadata(): Metadata {
  const { daily } = getFeatured();
  return {
    alternates: { canonical: '/' },
    openGraph: daily ? { images: [{ url: imageUrl(daily.id, { w: 1200, h: 630 }), width: 1200, height: 630, alt: daily.title }] } : undefined,
  };
}

const DEVICE_CARDS = [
  { id: 'desktop', icon: 'monitor', label: 'Desktop & PC', hint: '16:9 and 16:10' },
  { id: 'mobile', icon: 'phone', label: 'Mobile', hint: 'Tall, edge to edge' },
  { id: 'tablet', icon: 'tablet', label: 'Tablet', hint: 'Works in both rotations' },
  { id: 'ultrawide', icon: 'wide', label: 'Ultrawide', hint: '21:9 and beyond' },
];

// Bento layout slots: the first tile is big, the 4th and 8th span two columns.
const BENTO = ['col-span-2 row-span-2', '', '', 'lg:col-span-2', '', '', '', 'col-span-2 lg:col-span-1'];

export default function Home() {
  const featured = getFeatured();
  const meta = getMeta();
  const feed = listWallpapers({ sort: 'trending', limit: 30 });
  const photos = listWallpapers({ style: 'photo', device: 'desktop', sort: 'random', seed: Math.floor(Date.now() / 3600000) % 9000, limit: 10 });
  const { daily } = featured;
  const totals = meta.totals;

  // Theme tiles: mix art themes with real-photo themes so both show up front.
  const art = meta.categories.filter((c) => !c.photo);
  const photo = meta.categories.filter((c) => c.photo);
  const mixed = [art[0], photo[0], art[1], art[2], photo[1], art[3], photo[2], art[4]].filter(Boolean);
  const bento = (mixed.length === 8 ? mixed : meta.categories).slice(0, 8);

  return (
    <>
      <section className="relative -mt-[60px] grid min-h-0 grid-cols-[minmax(0,1fr)] items-center overflow-hidden md:-mt-[68px] md:min-h-[min(880px,100vh)]">
        <HeroWall items={featured.hero} />
        <div className="hero-fade pointer-events-none absolute inset-0 z-2" />
        <div className="relative z-3 mx-4 grid min-w-0 max-w-[760px] grid-cols-[minmax(0,1fr)] gap-[22px] pt-[120px] pb-[50px] md:mx-0 md:ml-[max(24px,calc((100%-1440px)/2))] md:pt-[150px] md:pb-20">
          <p className={eyebrow}><Icon name="sparkles" size={15} /> 3D · 4K · Real photos — free to browse</p>
          <h1 className="font-display text-[clamp(38px,7.4vw,96px)] leading-[0.96] font-extrabold tracking-[-0.04em]">
            Wallpapers with <span className="text-prism">real depth.</span>
          </h1>
          <p className="max-w-[52ch] text-[clamp(16px,1.5vw,19px)] text-muted">
            3D renders, digital art and real-world photography for desktop, phone and tablet — cut to the exact size of your screen.
          </p>
          <div className="max-w-[640px]"><Suspense><SearchBox /></Suspense></div>
          <div className="no-scrollbar flex max-w-[640px] items-center gap-2 overflow-x-auto">
            <span className="flex-none text-[13px] font-semibold text-faint">Popular:</span>
            {meta.tags.slice(0, 9).map((t) => <Link key={t.tag} className={chip()} href={`/tag/${encodeURIComponent(t.tag)}`}>{t.tag}</Link>)}
          </div>
          <dl className="mt-2.5 flex flex-wrap gap-x-[38px] gap-y-3">
            {[
              [formatCount(totals.wallpapers), 'wallpapers'],
              [formatCount(totals.uhd), 'in 4K or higher'],
              [formatCount(totals.photos), 'real photos'],
              [String(meta.categories.length), 'themes'],
            ].map(([n, label]) => (
              <div key={label} className="grid">
                <dt className="font-display text-[30px] font-bold">{n}</dt>
                <dd className="text-[13px] text-muted">{label}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className={cx(wrap, 'mt-12 md:mt-[72px]')}>
        <div className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
          {DEVICE_CARDS.map((d) => (
            <Link key={d.id} href={`/explore?device=${d.id}`}
              className="group flex items-center gap-2.5 rounded-card border border-line bg-surface p-3 transition duration-300 ease-soft hover:-translate-y-1 hover:border-line-2 md:gap-3.5 md:p-[18px]">
              <span className="grid size-10 flex-none place-items-center rounded-[14px] bg-surface-2 text-a2 transition-colors group-hover:bg-prism group-hover:text-on-accent md:size-[50px]">
                <Icon name={d.icon} size={24} />
              </span>
              <span className="grid min-w-0 flex-1"><b>{d.label}</b><small className="hidden text-muted md:block">{d.hint}</small></span>
              <Icon name="right" size={18} className="hidden text-faint transition duration-300 group-hover:translate-x-1 group-hover:text-fg md:block" />
            </Link>
          ))}
        </div>
      </section>

      {daily && (
        <section className={cx(wrap, 'mt-12 md:mt-[72px]')}>
          <div className="daily-shade relative isolate flex min-h-[400px] items-end overflow-hidden rounded-[28px] md:min-h-[460px]" style={{ background: paletteBackground(daily.colors) }}>
            <FadeImg src={imageUrl(daily.id, { w: 1800, fmt: 'webp' })} alt={daily.title} external={false} className="absolute inset-0 -z-1 size-full object-cover" />
            <div className="grid max-w-[620px] gap-3 p-[clamp(24px,4vw,52px)] text-white">
              <span className={cx(eyebrow, 'text-white/75')}>Wallpaper of the day</span>
              <h2 className="font-display text-[clamp(30px,4.6vw,58px)] font-bold">{daily.title}</h2>
              <p className="text-white/80">{daily.categoryName} · {daily.width} × {daily.height} · {resLabel(daily.width, daily.height)}</p>
              <div className="mt-2.5 flex flex-wrap gap-2.5">
                <Link className={btnPrimary} href={wallPath(daily)} scroll={false}>View wallpaper</Link>
                <DownloadButton id={daily.id} />
              </div>
            </div>
          </div>
        </section>
      )}

      <section className={cx(wrap, 'mt-12 md:mt-[72px]')}>
        <div className={sectionHead}>
          <h2 className={h2}>Browse by theme</h2>
          <Link href="/categories" className="inline-flex items-center gap-1.5 font-semibold text-muted transition-all hover:gap-2.5 hover:text-fg">All categories <Icon name="right" size={16} /></Link>
        </div>
        <div className="grid auto-rows-[150px] grid-cols-2 gap-2.5 md:auto-rows-[200px] md:gap-3.5 lg:grid-cols-4">
          {bento.map((c, i) => (
            <Link key={c.slug} href={`/category/${c.slug}`} style={{ background: paletteBackground(c.covers[0]?.colors || []) }}
              className={cx('tile-shade group relative isolate flex items-end overflow-hidden rounded-card', BENTO[i])}>
              {c.covers[0] && (
                <FadeImg src={i === 0 ? imageUrl(c.covers[0].id, { w: 1100, fmt: 'webp' }) : c.covers[0].thumb} external={i !== 0}
                  className="absolute inset-0 -z-1 size-full object-cover group-hover:scale-107" />
              )}
              <span className="grid p-[18px] text-white transition-transform duration-300 ease-soft group-hover:-translate-y-1">
                <b className={cx('font-display', i === 0 ? 'text-[34px]' : 'text-[21px]')}>{c.name}</b>
                <small className="opacity-80">{c.blurb} · {c.count}</small>
              </span>
            </Link>
          ))}
        </div>
      </section>

      {photos.items.length > 0 && (
        <section className={cx(wrap, 'mt-12 md:mt-[72px]')}>
          <div className={sectionHead}>
            <div>
              <h2 className={h2}>Real places, real light</h2>
              <p className="mt-1.5 text-muted">{formatCount(totals.photos)} photographs of the actual world — landscapes, cities, wildlife and skies.</p>
            </div>
            <Link href="/explore?style=photo" className="inline-flex items-center gap-1.5 font-semibold text-muted transition-all hover:gap-2.5 hover:text-fg">All photos <Icon name="right" size={16} /></Link>
          </div>
          <Masonry items={photos.items} minColumn={250} />
        </section>
      )}

      <section className={cx(wrap, 'mt-12 md:mt-[72px]')}>
        <HomeFeed initial={feed} />
      </section>
    </>
  );
}
