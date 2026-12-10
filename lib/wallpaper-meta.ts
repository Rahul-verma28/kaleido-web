import 'server-only';
import type { Metadata } from 'next';
import { imageUrl, resLabel, wallPath } from './client';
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
    alternates: { canonical: wallPath(w) },
    openGraph: { type: 'article', title, description, images: [{ url: og, width: 1200, height: 630, alt: w.title }] },
    twitter: { card: 'summary_large_image', title, description, images: [og] },
  };
}

/** schema.org ImageObject (so search engines know the page is about one image) plus its breadcrumb trail. */
export function wallpaperJsonLd(w: WallpaperDetail) {
  const image = {
    '@type': 'ImageObject',
    '@id': `${SITE_URL}${wallPath(w)}#image`,
    name: `${w.title} ${resLabel(w.width, w.height)} wallpaper`,
    description: `${w.categoryName} wallpaper, ${w.width}×${w.height}. ${w.tags.slice(0, 8).join(', ')}.`,
    contentUrl: `${SITE_URL}${imageUrl(w.id)}`,
    thumbnailUrl: `${SITE_URL}${imageUrl(w.id, { w: 640 })}`,
    width: w.width,
    height: w.height,
    encodingFormat: w.fileType || 'image/jpeg',
    keywords: w.tags.join(', '),
    creator: w.author ? { '@type': 'Person', name: w.author } : undefined,
    license: w.license && !w.license.startsWith('Unknown') ? w.license : undefined,
    acquireLicensePage: w.sourceUrl || undefined,
    creditText: w.author || undefined,
    copyrightNotice: w.author ? `© ${w.author}` : undefined,
  };
  const crumbs = {
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Wallpapers', item: SITE_URL },
      { '@type': 'ListItem', position: 2, name: `${w.categoryName} wallpapers`, item: `${SITE_URL}/category/${w.category}` },
      { '@type': 'ListItem', position: 3, name: w.title, item: `${SITE_URL}${wallPath(w)}` },
    ],
  };
  return { '@context': 'https://schema.org', '@graph': [image, crumbs] };
}
