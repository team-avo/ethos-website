import { draftMode } from 'next/headers';
import { redirect } from 'next/navigation';
import { isPreviewPath } from '@/cms/preview';
import { cms } from '@/lib/cms';

/**
 * Turns on draft preview for a logged-in CMS editor, then opens the page.
 * /next/preview/?path=/post/<slug>/  (the CMS's Live Preview and Preview buttons use it)
 */
export async function GET(request: Request): Promise<Response> {
  const path = new URL(request.url).searchParams.get('path') ?? '';
  if (!isPreviewPath(path)) {
    return new Response('Invalid preview path.', { status: 400 });
  }
  const payload = await cms();
  const { user } = await payload.auth({ headers: request.headers });
  if (!user) {
    return new Response('Log in to the website editor to preview drafts.', { status: 401 });
  }
  (await draftMode()).enable();
  redirect(path);
}
