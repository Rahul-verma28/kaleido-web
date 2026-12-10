import { suggest, wantsLicensed } from '@/lib/queries';

export const dynamic = 'force-dynamic';

export function GET(req: Request) {
  return Response.json({ suggestions: suggest(new URL(req.url).searchParams.get('q') || '', wantsLicensed(req)) });
}
