import type { MetadataRoute } from 'next';
import { allWallpaperIds, getMeta, popularTags } from '@/lib/queries';
import { SITE_URL } from '@/lib/site';

export const dynamic = 'force-dynamic';

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const url = (path: string) => `${SITE_URL}${path}`;
  return [
    { url: url('/'), lastModified: now, changeFrequency: 'daily', priority: 1 },
    { url: url('/explore'), lastModified: now, changeFrequency: 'daily', priority: 0.9 },
    { url: url('/categories'), lastModified: now, changeFrequency: 'weekly', priority: 0.8 },
    ...getMeta().categories.map((c) => ({ url: url(`/category/${c.slug}`), lastModified: now, changeFrequency: 'daily' as const, priority: 0.8 })),
    ...popularTags(200).map((t) => ({ url: url(`/tag/${encodeURIComponent(t.tag)}`), changeFrequency: 'weekly' as const, priority: 0.5 })),
    ...allWallpaperIds().map((w) => ({
      url: url(`/w/${w.id}`),
      lastModified: w.at ? new Date(`${w.at.replace(' ', 'T')}Z`) : undefined,
      changeFrequency: 'monthly' as const,
      priority: 0.6,
    })),
    { url: url('/about'), changeFrequency: 'monthly', priority: 0.3 },
    { url: url('/privacy'), changeFrequency: 'yearly', priority: 0.2 },
  ];
}
