// Public address of the site, used for canonical links, the sitemap and social previews.
// SITE_URL overrides it; Vercel production builds use the custom domain.
export const PRODUCTION_URL = 'https://kaleido.renvix.tech';
export const SITE_URL = (
  process.env.SITE_URL
  || (process.env.VERCEL_ENV === 'production' ? PRODUCTION_URL : '')
  || (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : '')
  || 'http://localhost:4000'
).replace(/\/+$/, '');
export const SITE_NAME = 'Kaleido';
