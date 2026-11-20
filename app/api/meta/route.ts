import { getMeta } from '@/lib/queries';

export const dynamic = 'force-dynamic';

export function GET() {
  return Response.json(getMeta());
}
