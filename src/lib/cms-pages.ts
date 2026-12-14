/** Pages built in the CMS (src/cms/collections/Pages.ts). Only published ones are returned. */
import { cache } from 'react';
import type { Page } from '@/payload-types';
import { cms } from '@/lib/cms';
import { docHead, type Head } from '@/lib/head';
import { mediaFields } from '@/lib/images';

export type CmsPage = { page: Page; head: Head };

/**
 * `address`: without slashes around it, e.g. "the-ethos-difference".
 * `draft`: the latest saved version, for an editor's preview (draft mode).
 */
export const getCmsPage = cache(
  async (address: string, draft: boolean): Promise<CmsPage | undefined> => {
    // Addresses no page can have (bots trying /wp-login.php) don't need a database visit.
    if (!/^[a-z0-9-]+(\/[a-z0-9-]+)*$/.test(address)) return undefined;
    const payload = await cms();
    const { docs } = await payload.find({
      collection: 'pages',
      draft,
      where: {
        slug: { equals: address },
        ...(draft ? {} : { _status: { equals: 'published' } }),
      },
      limit: 1,
      depth: 1,
      populate: { media: mediaFields },
    });
    const page = docs[0];
    if (!page) return undefined;
    return {
      page,
      head: docHead(`/${address}/`, {
        title: page.title,
        meta: page.meta,
        legacyHead: page.legacyHead,
        updatedAt: page.updatedAt,
      }),
    };
  },
);

async function publishedPages() {
  const payload = await cms();
  const { docs } = await payload.find({
    collection: 'pages',
    where: { _status: { equals: 'published' } },
    pagination: false,
    depth: 0,
    select: { slug: true, updatedAt: true },
  });
  return docs;
}

export async function allCmsPageAddresses(): Promise<string[]> {
  return (await publishedPages()).map((page) => page.slug);
}

export async function cmsPageSitemapEntries(): Promise<{ path: string; modified?: string }[]> {
  return (await publishedPages()).map((page) => ({
    path: `/${page.slug}/`,
    modified: page.updatedAt,
  }));
}
