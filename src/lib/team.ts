/** Team profiles, from the CMS. Only published profiles are returned. */
import type { Team as TeamDoc } from '@/payload-types';
import { cms } from '@/lib/cms';
import { docHead, type Head } from '@/lib/head';
import { legacyImage, mediaImage } from '@/lib/images';
import type { TeamMember } from '@/lib/pages';
import { richTextToHTML } from '@/lib/richtext-html';

/** `draft`: the latest saved version, for an editor's preview (draft mode). */
export async function getTeamMember(
  slug: string,
  { draft = false }: { draft?: boolean } = {},
): Promise<(TeamMember & { head: Head }) | undefined> {
  const payload = await cms();
  const { docs } = await payload.find({
    collection: 'team',
    draft,
    where: draft ? { slug: { equals: slug } } : { slug: { equals: slug }, _status: { equals: 'published' } },
    limit: 1,
    depth: 1,
    populate: { media: { url: true, alt: true, width: true, height: true, sizes: true } },
  });
  const doc = docs[0] as TeamDoc | undefined;
  if (!doc) return undefined;
  // A photo chosen in the CMS wins over the one imported from WordPress.
  const photo = mediaImage(doc.photo, { alt: doc.name }) ?? legacyImage(doc.legacyPhoto);
  return {
    slug: doc.slug,
    name: doc.name,
    credentials: doc.credentials ?? '',
    role: doc.role ?? '',
    photo: photo ?? { src: '', alt: '' },
    html: richTextToHTML(doc.bio as never),
    css: doc.legacyCss ?? '',
    head: docHead(`/team/${slug}/`, {
      title: doc.name,
      meta: doc.meta,
      legacyHead: doc.legacyHead,
      updatedAt: doc.updatedAt,
    }),
  };
}

async function publishedTeam() {
  const payload = await cms();
  const { docs } = await payload.find({
    collection: 'team',
    where: { _status: { equals: 'published' } },
    sort: 'order',
    pagination: false,
    depth: 0,
    select: { slug: true, legacyHead: true, updatedAt: true },
  });
  return docs;
}

export async function allTeamSlugs(): Promise<string[]> {
  return (await publishedTeam()).map((d) => d.slug);
}

export async function teamSitemapEntries(): Promise<{ path: string; modified?: string }[]> {
  return (await publishedTeam()).map((d) => {
    const legacy = d.legacyHead as { modified?: string } | null;
    return { path: `/team/${d.slug}/`, modified: legacy?.modified ?? d.updatedAt };
  });
}
