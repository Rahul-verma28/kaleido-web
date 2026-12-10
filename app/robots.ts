import type { MetadataRoute } from 'next';
import { allWallpaperIds } from '@/lib/queries';
import { SITE_URL } from '@/lib/site';
import { PER_FILE } from './w/sitemap';

export default function robots(): MetadataRoute.Robots {
  const files = Math.max(1, Math.ceil(allWallpaperIds().length / PER_FILE));
  return {
    // The image route must stay crawlable, or nothing can show up in Google Images.
    rules: [{ userAgent: '*', allow: ['/', '/api/wallpapers/*/image'], disallow: ['/api/', '/favorites'] }],
    sitemap: [`${SITE_URL}/sitemap.xml`, ...Array.from({ length: files }, (_, i) => `${SITE_URL}/w/sitemap/${i}.xml`)],
  };
}
