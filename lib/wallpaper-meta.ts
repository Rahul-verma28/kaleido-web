import 'server-only';
import type { Metadata } from 'next';
import { imageUrl, resLabel } from './client';
import { SITE_URL } from './site';
import type { WallpaperDetail } from './types';

export function wallpaperMetadata(w: WallpaperDetail): Metadata {
  const res = resLabel(w.width, w.height);
  const title = `${w.title} — ${res} ${w.width}×${w.height} wallpaper`;
  const shape = w.orientation === 'portrait' ? 'phone' : 'desktop';
  const description = `Free ${res} ${w.categoryName.toLowerCase()} wallpaper (${w.width}×${w.height}) for ${shape}. Tags: ${w.tags.slice(0, 8).join(', ')}. Download the original or a version cut to your screen.`;
  const og = imageUrl(w.id, { w: 1200, h: 630 });
  return {
    title, description,
    alternates: { canonical: `/w/${w.id}` },
    openGraph: { type: 'article', title, description, images: [{ url: og, width: 1200, height: 630, alt: w.title }] },
    twitter: { card: 'summary_large_image', title, description, images: [og] },
  };
}

/** schema.org ImageObject so search engines understand the page is about one image. */
export function wallpaperJsonLd(w: WallpaperDetail) {
  return {
    '@context': 'https://schema.org',
    '@type': 'ImageObject',
    name: w.title,
    contentUrl: `${SITE_URL}${imageUrl(w.id)}`,
    thumbnailUrl: `${SITE_URL}${imageUrl(w.id, { w: 640 })}`,
    width: w.width,
    height: w.height,
    encodingFormat: w.fileType || 'image/jpeg',
    keywords: w.tags.join(', '),
    creator: w.author ? { '@type': 'Person', name: w.author } : undefined,
    license: w.license && !w.license.startsWith('Unknown') ? w.license : undefined,
    acquireLicensePage: w.sourceUrl || undefined,
  };
}
