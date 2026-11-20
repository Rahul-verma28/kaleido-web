import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { DetailView } from '@/components/DetailView';
import { getWallpaper } from '@/lib/queries';
import { wallpaperJsonLd, wallpaperMetadata } from '@/lib/wallpaper-meta';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: PageProps<'/w/[id]'>): Promise<Metadata> {
  const w = getWallpaper((await params).id);
  return w ? wallpaperMetadata(w) : { title: 'Wallpaper not found' };
}

export default async function WallpaperPage({ params }: PageProps<'/w/[id]'>) {
  const w = getWallpaper((await params).id);
  if (!w) notFound();
  return (
    <div className="mx-auto w-[calc(100%-32px)] pt-[26px] md:w-[min(1440px,100%-48px)]">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(wallpaperJsonLd(w)).replace(/</g, '\u003c') }} />
      <DetailView w={w} />
    </div>
  );
}
