import { revalidatePath } from 'next/cache';
import { isInternalRequest } from '@/lib/internal';

/**
 * Marks every prebuilt page stale, so each is rebuilt from the CMS on its next visit.
 * deploy/server.mjs calls it on every start: pages are built before a release goes
 * live, so without this, changes published since then (or since an older release, after
 * a rollback) could stay hidden for a day.
 */
export async function POST(request: Request): Promise<Response> {
  if (!isInternalRequest(request.headers)) return new Response('Not found', { status: 404 });
  revalidatePath('/', 'layout');
  return new Response('ok');
}
