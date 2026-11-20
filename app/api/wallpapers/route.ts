import { listWallpapers, parseListParams } from '@/lib/queries';

export const dynamic = 'force-dynamic';

export function GET(req: Request) {
  const sp = new URL(req.url).searchParams;
  return Response.json(listWallpapers(parseListParams((k) => sp.get(k))));
}
