import type { MetadataRoute } from 'next';
import { imageUrl, wallPath } from '@/lib/client';
import { allWallpaperIds } from '@/lib/queries';
import { SITE_URL } from '@/lib/site';

// Every wallpaper page, with its image (Google Images reads the <image:image> entries),
// split into files of PER_FILE so each stays well under Google's 50,000-URL limit as the library grows.
export const PER_FILE = 5000;

export async function generateSitemaps() {
  const files = Math.max(1, Math.ceil(allWallpaperIds().length / PER_FILE));
  return Array.from({ length: files }, (_, id) => ({ id }));
}

export default async function sitemap(props: { id: Promise<string> }): Promise<MetadataRoute.Sitemap> {
  const start = Number(await props.id) * PER_FILE;
  return allWallpaperIds().slice(start, start + PER_FILE).map((w) => ({
    url: `${SITE_URL}${wallPath(w)}`,
    lastModified: w.at ? new Date(`${w.at.replace(' ', 'T')}Z`) : undefined,
    changeFrequency: 'monthly' as const,
    priority: 0.6,
    images: [`${SITE_URL}${imageUrl(w.id, { w: 1280 })}`],
  }));
}
