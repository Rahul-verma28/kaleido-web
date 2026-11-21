// Public address of the site, used for canonical links, the sitemap and social previews.
// Set SITE_URL for a custom domain; on Vercel the production URL is picked up automatically.
export const SITE_URL = (
  process.env.SITE_URL
  || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : '')
  || 'http://localhost:4000'
).replace(/\/+$/, '');
export const SITE_NAME = 'Kaleido';
