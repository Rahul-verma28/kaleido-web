import 'server-only';
import { SITE_URL } from './site';

export const titleCaseTag = (tag: string) => tag.replace(/(^|[\s\-(/])(\p{Ll})/gu, (m, pre, c) => pre + c.toUpperCase());

/** The paragraph under a tag or theme heading: what is here, in the words people search with. */
export function landingIntro(name: string, total: number) {
  return `Browse ${total.toLocaleString('en-US')} ${name} wallpapers in HD, 4K and 8K for iPhone, Android phones, ` +
    `desktop PCs, laptops and tablets. Every wallpaper is free to download and can be cut to the exact size of your ` +
    `screen, or set straight from the Kaleido app.`;
}

/** schema.org CollectionPage + breadcrumbs for a tag or theme page. */
export function collectionJsonLd(name: string, path: string, description: string) {
  const url = `${SITE_URL}${path}`;
  return JSON.stringify({
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'CollectionPage', '@id': url, url, name: `${name} wallpapers`, description, isPartOf: { '@type': 'WebSite', name: 'Kaleido', url: SITE_URL } },
      { '@type': 'BreadcrumbList', itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Wallpapers', item: SITE_URL },
        { '@type': 'ListItem', position: 2, name: `${name} wallpapers`, item: url },
      ] },
    ],
  }).replace(/</g, '\\u003c');
}
