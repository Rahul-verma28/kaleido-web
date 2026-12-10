import { notFound } from 'next/navigation';
import { DetailView } from '@/components/DetailView';
import { Modal } from '@/components/Modal';
import { idFromParam } from '@/lib/client';
import { getWallpaper } from '@/lib/queries';
import { wallpaperMetadata } from '@/lib/wallpaper-meta';
import type { Metadata } from 'next';

export async function generateMetadata({ params }: PageProps<'/w/[id]'>): Promise<Metadata> {
  const w = getWallpaper(idFromParam((await params).id));
  return w ? wallpaperMetadata(w) : {};
}

export const dynamic = 'force-dynamic';

// A wallpaper opened from a grid: same content as /w/[id], shown over the page you were on.
export default async function WallpaperModal({ params }: PageProps<'/w/[id]'>) {
  const w = getWallpaper(idFromParam((await params).id));
  if (!w) notFound();
  return <Modal title={w.title}><DetailView w={w} compact /></Modal>;
}
