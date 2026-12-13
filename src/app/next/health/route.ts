import { cms } from '@/lib/cms';

export const dynamic = 'force-dynamic';

/** Used by Docker to decide whether a release works: the app is up and can read the CMS. */
export async function GET(): Promise<Response> {
  try {
    const payload = await cms();
    await payload.count({ collection: 'posts' });
    return new Response('ok');
  } catch {
    return new Response('database unavailable', { status: 503 });
  }
}
