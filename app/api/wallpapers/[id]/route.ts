import { getWallpaper, wantsLicensed } from '@/lib/queries';

export const dynamic = 'force-dynamic';

export async function GET(req: Request, ctx: RouteContext<'/api/wallpapers/[id]'>) {
  const { id } = await ctx.params;
  const w = getWallpaper(id, wantsLicensed(req));
  return w ? Response.json(w) : Response.json({ error: 'Wallpaper not found' }, { status: 404 });
}
