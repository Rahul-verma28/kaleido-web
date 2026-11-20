import type { Metadata } from 'next';
import Link from 'next/link';
import { FadeImg } from '@/components/FadeImg';
import { paletteBackground } from '@/lib/client';
import { getMeta } from '@/lib/queries';
import { chip, cx, h2, pageTitle } from '@/lib/ui';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'All wallpaper categories',
  description: '3D renders, abstract, space, nature, cyberpunk, landscapes, cities, macro and more — every theme in the Kaleido library.',
  alternates: { canonical: '/categories' },
};

// Three stacked covers that fan out on hover.
const STACK = [
  'z-3 group-hover:-rotate-3 group-hover:-translate-x-2.5 group-hover:translate-y-1.5',
  'z-2 -translate-y-[9px] scale-93 brightness-70 group-hover:rotate-2 group-hover:translate-x-2 group-hover:-translate-y-2.5 group-hover:scale-96',
  'z-1 -translate-y-[17px] scale-86 brightness-45 group-hover:rotate-7 group-hover:translate-x-[26px] group-hover:-translate-y-[18px] group-hover:scale-92',
];

export default function CategoriesPage() {
  const meta = getMeta();
  const art = meta.categories.filter((c) => !c.photo);
  const photo = meta.categories.filter((c) => c.photo);
  const grid = (list: typeof meta.categories, offset = 0) => (
    <div className="grid grid-cols-[repeat(auto-fill,minmax(290px,1fr))] gap-4">
      {list.map((c, i) => (
        <Link key={c.slug} href={`/category/${c.slug}`} style={{ animationDelay: `${(i + offset) * 40}ms` }}
          className="group relative grid animate-rise gap-4 rounded-3xl border border-line bg-surface p-[18px] transition duration-500 ease-soft hover:-translate-y-1 hover:border-line-2">
          <div className="relative h-[170px]">
            {c.covers.slice(0, 3).map((w, j) => (
              <span key={w.id} style={{ background: paletteBackground(w.colors) }}
                className={cx('absolute inset-0 overflow-hidden rounded-[14px] shadow-[0_14px_30px_-14px_rgba(0,0,0,0.6)] transition duration-700 ease-soft', STACK[j])}>
                <FadeImg src={w.thumb} className="size-full object-cover" />
              </span>
            ))}
          </div>
          <div className="grid"><b className="font-display text-xl">{c.name}</b><small className="text-muted">{c.blurb}</small></div>
          <span className="absolute right-[18px] bottom-5 rounded-full bg-surface-2 px-2.5 py-[3px] text-xs font-bold text-muted">{c.count.toLocaleString()}</span>
        </Link>
      ))}
    </div>
  );

  return (
    <div className="mx-auto w-[calc(100%-32px)] pt-[34px] md:w-[min(1440px,100%-48px)]">
      <div className="mb-[26px] grid gap-1.5">
        <h1 className={pageTitle}>Categories</h1>
        <p className="text-muted">Every theme in the library, from sculpted 3D to real-world photography.</p>
      </div>
      <h2 className={cx(h2, 'mb-[22px]')}>3D &amp; digital art</h2>
      {grid(art)}
      <h2 className={cx(h2, 'mt-14 mb-[22px]')}>Real-world photography</h2>
      {grid(photo, art.length)}
      <h2 className={cx(h2, 'mt-14 mb-[22px]')}>Popular tags</h2>
      <div className="flex flex-wrap gap-2">
        {meta.tags.map((t) => (
          <Link key={t.tag} className={chip()} href={`/tag/${encodeURIComponent(t.tag)}`}>{t.tag} <small className="font-medium opacity-60">{t.n}</small></Link>
        ))}
      </div>
    </div>
  );
}
