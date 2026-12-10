import type { Metadata } from 'next';
import { notFound, permanentRedirect } from 'next/navigation';
import { DetailView } from '@/components/DetailView';
import { idFromParam, wallPath } from '@/lib/client';
import { getWallpaper } from '@/lib/queries';
import { wallpaperJsonLd, wallpaperMetadata } from '@/lib/wallpaper-meta';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: PageProps<'/w/[id]'>): Promise<Metadata> {
  const w = getWallpaper(idFromParam((await params).id));
  return w ? wallpaperMetadata(w) : { title: 'Wallpaper not found' };
}

export default async function WallpaperPage({ params }: PageProps<'/w/[id]'>) {
  const param = (await params).id;
  const w = getWallpaper(idFromParam(param));
  if (!w) notFound();
  // Old /w/<id> links and outdated slugs move to the keyword address for good.
  const path = wallPath(w);
  if (decodeURIComponent(param) !== path.slice(3)) permanentRedirect(path);
  return (
    <div className="mx-auto w-[calc(100%-32px)] pt-[26px] md:w-[min(1440px,100%-48px)]">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(wallpaperJsonLd(w)).replace(/</g, '\\u003c') }} />
      <DetailView w={w} />
    </div>
  );
}
