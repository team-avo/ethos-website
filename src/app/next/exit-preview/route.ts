import { draftMode } from 'next/headers';
import { redirect } from 'next/navigation';
import { isPreviewPath } from '@/cms/preview';

/** Leaves draft preview and shows the published page. /next/exit-preview/?path=/post/<slug>/ */
export async function GET(request: Request): Promise<Response> {
  (await draftMode()).disable();
  const path = new URL(request.url).searchParams.get('path') ?? '/';
  redirect(isPreviewPath(path) ? path : '/');
}
