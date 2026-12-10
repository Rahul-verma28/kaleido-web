import { randomWallpaper, wantsLicensed } from '@/lib/queries';

export const dynamic = 'force-dynamic';

export function GET(req: Request) {
  const w = randomWallpaper(new URL(req.url).searchParams.get('device') || undefined, wantsLicensed(req));
  return w ? Response.json(w) : Response.json({ error: 'Library is empty — run the collector first' }, { status: 404 });
}
