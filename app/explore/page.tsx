import type { Metadata } from 'next';
import { ExploreView } from '@/components/ExploreView';
import { loadExplore } from '@/lib/explore';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ searchParams }: PageProps<'/explore'>): Promise<Metadata> {
  const sp = await searchParams;
  const q = typeof sp.q === 'string' ? sp.q : '';
  if (q) {
    // Search result pages are useful to people but thin for search engines.
    return { title: `“${q}” wallpapers`, robots: { index: false, follow: true } };
  }
  return {
    title: 'Explore 3D, 4K and HD wallpapers',
    description: 'Browse every wallpaper by screen, theme, colour and resolution — desktop, phone, tablet and ultrawide.',
    alternates: { canonical: '/explore' },
  };
}

export default async function ExplorePage({ searchParams }: PageProps<'/explore'>) {
  const sp = await searchParams;
  const { meta, initial, seed, q, style } = loadExplore(sp);
  const cat = meta.categories.find((c) => c.slug === sp.category);
  const title = q ? `“${q}”` : cat ? cat.name : style === 'photo' ? 'Real-world photos' : style === 'art' ? '3D & digital art' : 'Explore wallpapers';
  return <ExploreView meta={meta} initial={initial} fixed={{}} seed={seed} title={title} blurb={cat && !q ? cat.blurb : undefined} />;
}
