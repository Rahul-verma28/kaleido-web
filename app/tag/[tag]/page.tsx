import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ExploreView } from '@/components/ExploreView';
import { imageUrl } from '@/lib/client';
import { loadExplore } from '@/lib/explore';
import { listWallpapers } from '@/lib/queries';
import { collectionJsonLd, landingIntro, titleCaseTag } from '@/lib/seo';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: PageProps<'/tag/[tag]'>): Promise<Metadata> {
  const tag = decodeURIComponent((await params).tag);
  const top = listWallpapers({ tag, limit: 1 });
  if (!top.total) return {};
  const title = `${titleCaseTag(tag)} Wallpapers in 4K & HD`;
  const description = `${top.total.toLocaleString('en-US')} ${titleCaseTag(tag)} wallpapers in 4K, HD and 8K for iPhone, Android, desktop and tablet. Free to download, cut to fit your screen.`;
  return {
    title, description,
    alternates: { canonical: `/tag/${encodeURIComponent(tag)}` },
    // Very small tags aren't worth indexing on their own.
    robots: top.total < 5 ? { index: false, follow: true } : undefined,
    openGraph: { title, description, images: [{ url: imageUrl(top.items[0].id, { w: 1200, h: 630 }), width: 1200, height: 630 }] },
  };
}

export default async function TagPage({ params, searchParams }: PageProps<'/tag/[tag]'>) {
  const tag = decodeURIComponent((await params).tag);
  const { meta, initial, seed } = loadExplore(await searchParams, { tag });
  if (!initial.total && !Object.keys(await searchParams).length) notFound();
  const name = titleCaseTag(tag);
  const intro = landingIntro(name, initial.total);
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: collectionJsonLd(name, `/tag/${encodeURIComponent(tag)}`, intro) }} />
      <ExploreView meta={meta} initial={initial} fixed={{ tag }} seed={seed} title={`${name} wallpapers`} intro={intro} />
    </>
  );
}
