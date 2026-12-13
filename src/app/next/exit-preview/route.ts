import { draftMode } from 'next/headers';
import { redirect } from 'next/navigation';

/** Leaves draft preview and shows the published page. /next/exit-preview/?path=/post/<slug>/ */
export async function GET(request: Request): Promise<Response> {
  (await draftMode()).disable();
  const path = new URL(request.url).searchParams.get('path') ?? '/';
  redirect(/^\/(post|team)\/[a-z0-9-]+\/$/.test(path) ? path : '/');
}
