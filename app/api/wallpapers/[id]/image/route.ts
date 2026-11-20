import { createReadStream, statSync } from 'node:fs';
import { Readable } from 'node:stream';
import { countDownload, getWallpaperRow } from '@/lib/queries';
import { fileSlug, renderImage } from '@/lib/images';

export const dynamic = 'force-dynamic';

export async function GET(req: Request, ctx: RouteContext<'/api/wallpapers/[id]/image'>) {
  const { id } = await ctx.params;
  const row = getWallpaperRow(id);
  if (!row) return Response.json({ error: 'Wallpaper not found' }, { status: 404 });
  const sp = new URL(req.url).searchParams;
  try {
    const img = await renderImage(row as any, {
      w: Number(sp.get('w')) || 0,
      h: Number(sp.get('h')) || 0,
      fmt: sp.get('fmt') === 'webp' ? 'webp' : 'jpg',
    });
    const headers = new Headers({
      'Content-Type': img.type,
      'Content-Length': String(statSync(img.file).size),
      'Cache-Control': 'public, max-age=31536000, immutable',
    });
    if (sp.get('dl') === '1') {
      countDownload(row.id);
      headers.set('Content-Disposition', `attachment; filename="kaleido-${fileSlug(row.title)}-${img.width}x${img.height}.${img.file.split('.').pop()}"`);
      headers.set('Cache-Control', 'private, no-store');
    }
    return new Response(Readable.toWeb(createReadStream(img.file)) as ReadableStream, { headers });
  } catch (e) {
    return Response.json({ error: `Could not load this wallpaper from its source (${(e as Error).message})` }, { status: 502 });
  }
}
