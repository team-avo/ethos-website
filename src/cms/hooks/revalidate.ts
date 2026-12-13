import type {
  CollectionAfterChangeHook,
  CollectionAfterDeleteHook,
  GlobalAfterChangeHook,
} from 'payload';

/*
  The public pages are static. When published content changes, mark every page stale;
  each one rebuilds on its next visit (cheap for a site this size, and it catches every
  place an item appears: its page, listings, sidebars, related posts, sitemap).
*/
async function revalidateSite(): Promise<void> {
  try {
    // Loaded lazily: Payload's CLI scripts run outside Next and can't resolve it.
    const { revalidatePath } = await import('next/cache');
    revalidatePath('/', 'layout');
  } catch {
    // Outside a Next.js request (e.g. the import script): nothing is cached to clear.
  }
}

type WithStatus = { _status?: string | null };

/**
 * Only when the public site can change: an item is published, or a published item is
 * changed/unpublished. Draft autosaves of unpublished items are skipped.
 */
export const revalidateOnChange: CollectionAfterChangeHook = async ({ doc, previousDoc, collection }) => {
  const versioned = Boolean(collection.versions?.drafts);
  const now = (doc as WithStatus)._status;
  const before = (previousDoc as WithStatus | undefined)?._status;
  if (!versioned || now === 'published' || before === 'published') await revalidateSite();
  return doc;
};

export const revalidateOnDelete: CollectionAfterDeleteHook = async ({ doc }) => {
  await revalidateSite();
  return doc;
};

export const revalidateGlobal: GlobalAfterChangeHook = async ({ doc }) => {
  await revalidateSite();
  return doc;
};
