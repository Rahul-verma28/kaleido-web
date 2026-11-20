import type { Metadata } from 'next';
import Link from 'next/link';
import { getDb } from '@/lib/db.js';
import { h2, pageTitle } from '@/lib/ui';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Credits & licences',
  description: 'Where Kaleido’s wallpapers come from, who made them, and how each one may be used.',
  alternates: { canonical: '/about' },
};

const SOURCES: Record<string, { name: string; url: string; note: string }> = {
  wallhaven: {
    name: 'Wallhaven', url: 'https://wallhaven.cc',
    note: 'A community wallpaper site. Artwork and photos belong to their creators; each wallpaper page links to its Wallhaven page and, where known, the original artwork.',
  },
  wikimedia: {
    name: 'Wikimedia Commons', url: 'https://commons.wikimedia.org',
    note: 'Featured pictures — community-voted photographs, free to use under the licence shown on each wallpaper (usually CC BY or CC BY-SA, which require crediting the photographer).',
  },
  pexels: { name: 'Pexels', url: 'https://www.pexels.com', note: 'Free to use under the Pexels License.' },
  unsplash: { name: 'Unsplash', url: 'https://unsplash.com', note: 'Free to use under the Unsplash License.' },
};

export default function AboutPage() {
  const counts = getDb().prepare('SELECT source, COUNT(*) AS n FROM wallpapers GROUP BY source ORDER BY n DESC').all() as { source: string; n: number }[];
  const p = 'max-w-[68ch] text-muted';
  return (
    <div className="mx-auto grid w-[calc(100%-32px)] max-w-[860px] gap-5 pt-[34px]">
      <h1 className={pageTitle}>Credits &amp; licences</h1>
      <p className={p}>
        Kaleido collects wallpapers from public sources, tags them so they are easy to find, and resizes them to fit your screen.
        We don’t claim ownership of any image. Every wallpaper page names its source, its author when known, and its licence.
      </p>
      <h2 className={h2}>Where the wallpapers come from</h2>
      <div className="grid gap-3">
        {counts.map(({ source, n }) => {
          const s = SOURCES[source] || { name: source, url: '', note: '' };
          return (
            <div key={source} className="grid gap-1 rounded-card border border-line bg-surface p-5">
              <div className="flex items-baseline justify-between gap-4">
                <b className="font-display text-lg">{s.url ? <a href={s.url} target="_blank" rel="noreferrer" className="hover:underline">{s.name}</a> : s.name}</b>
                <span className="text-sm text-faint tabular-nums">{n.toLocaleString()} wallpapers</span>
              </div>
              <p className="text-[14px] text-muted">{s.note}</p>
            </div>
          );
        })}
      </div>
      <h2 className={h2}>Using a wallpaper</h2>
      <p className={p}>
        Personal use as your own wallpaper is what Kaleido is for. For anything else — printing, selling, using in a product —
        follow the licence on that wallpaper’s page and credit the author where it asks you to.
      </p>
      <h2 className={h2}>Your work here?</h2>
      <p className={p}>
        If you made a wallpaper shown here and want it credited differently or removed, contact us with the wallpaper’s link and we’ll act on it promptly.
      </p>
      <p className={p}><Link href="/privacy" className="font-semibold text-fg underline underline-offset-3">Privacy policy</Link></p>
    </div>
  );
}
