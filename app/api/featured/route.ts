import { getFeatured, wantsLicensed } from '@/lib/queries';

export const dynamic = 'force-dynamic';

export function GET(req: Request) {
  return Response.json(getFeatured(wantsLicensed(req)));
}
