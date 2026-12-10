import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ExploreView } from '@/components/ExploreView';
import { imageUrl } from '@/lib/client';
import { loadExplore } from '@/lib/explore';
import { getMeta } from '@/lib/queries';
import { collectionJsonLd, landingIntro } from '@/lib/seo';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: PageProps<'/category/[slug]'>): Promise<Metadata> {
  const { slug } = await params;
  const cat = getMeta().categories.find((c) => c.slug === slug);
  if (!cat) return {};
  const title = `${cat.name} wallpapers in 4K & HD`;
  const description = `${cat.count.toLocaleString()} ${cat.name.toLowerCase()} wallpapers — ${cat.blurb.toLowerCase()}. Free for desktop, phone and tablet, sized to your screen.`;
  const cover = cat.covers[0];
  return {
    title, description,
    alternates: { canonical: `/category/${slug}` },
    openGraph: { title, description, images: cover ? [{ url: imageUrl(cover.id, { w: 1200, h: 630 }), width: 1200, height: 630 }] : undefined },
  };
}

export default async function CategoryPage({ params, searchParams }: PageProps<'/category/[slug]'>) {
  const { slug } = await params;
  const { meta, initial, seed, q } = loadExplore(await searchParams, { category: slug });
  const cat = meta.categories.find((c) => c.slug === slug);
  if (!cat) notFound();
  const intro = landingIntro(cat.name, cat.count);
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: collectionJsonLd(cat.name, `/category/${slug}`, intro) }} />
      <ExploreView meta={meta} initial={initial} fixed={{ category: slug }} seed={seed} title={q ? `“${q}” in ${cat.name}` : `${cat.name} wallpapers`} blurb={cat.blurb} intro={q ? undefined : intro} />
    </>
  );
}
