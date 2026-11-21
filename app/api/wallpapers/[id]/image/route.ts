import { createReadStream, statSync } from 'node:fs';
import { Readable } from 'node:stream';
import { countDownload, getWallpaperRow } from '@/lib/queries';
import { fileSlug, MAX_RESPONSE_BYTES, renderImage } from '@/lib/images';

export const dynamic = 'force-dynamic';
// First request for a size downloads the source and resizes it; give that time on serverless hosts.
export const maxDuration = 60;

export async function GET(req: Request, ctx: RouteContext<'/api/wallpapers/[id]/image'>) {
  const { id } = await ctx.params;
  const row = getWallpaperRow(id);
  if (!row) return Response.json({ error: 'Wallpaper not found' }, { status: 404 });
  const sp = new URL(req.url).searchParams;
  const w = Number(sp.get('w')) || 0;
  const h = Number(sp.get('h')) || 0;
  const download = sp.get('dl') === '1';

  // Originals often exceed what a serverless function may return (4.5 MB on Vercel):
  // send the browser straight to the source file instead.
  if (!w && !h && Number.isFinite(MAX_RESPONSE_BYTES) && (row.file_size || Infinity) > MAX_RESPONSE_BYTES) {
    if (download) countDownload(row.id);
    return Response.redirect(row.full_url, 307);
  }

  try {
    const img = await renderImage(row as any, { w, h, fmt: sp.get('fmt') === 'webp' ? 'webp' : 'jpg' });
    const size = statSync(img.file).size;
    if (size > MAX_RESPONSE_BYTES) return Response.redirect(row.full_url, 307);
    const headers = new Headers({
      'Content-Type': img.type,
      'Content-Length': String(size),
      // Each size is rendered once, then served from the CDN.
      'Cache-Control': 'public, max-age=31536000, s-maxage=31536000, immutable',
    });
    if (download) {
      countDownload(row.id);
      headers.set('Content-Disposition', `attachment; filename="kaleido-${fileSlug(row.title)}-${img.width}x${img.height}.${img.file.split('.').pop()}"`);
      headers.set('Cache-Control', 'private, no-store');
    }
    return new Response(Readable.toWeb(createReadStream(img.file)) as ReadableStream, { headers });
  } catch (e) {
    return Response.json({ error: `Could not load this wallpaper from its source (${(e as Error).message})` }, { status: 502 });
  }
}
