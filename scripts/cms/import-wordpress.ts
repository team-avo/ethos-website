/**
 * One-off import of the WordPress content (src/content/*.json) into the CMS:
 * categories, tags, blog settings, 182 posts, 7 team members.
 *
 *   npx payload run scripts/cms/import-wordpress.ts --use-swc
 *
 * Safe to re-run: items are matched by slug and updated, never duplicated (which also
 * overwrites edits made in the CMS; with IMPORT_ONLY_IF_EMPTY=1 it only fills an empty CMS).
 * Images stay where they are (public/images/wp); items reference them through their
 * "Imported" fields, so every page renders exactly as before.
 */
import { readFileSync } from 'fs';
import { getPayload } from 'payload';
import config from '@payload-config';
import { htmlToRichText } from '../../src/cms/import/htmlToRichText';
import { editorConfigFor } from '../../src/cms/import/fields';

type Listing = { title: string; intro?: string; posts: string[] };
type Card = {
  slug: string;
  title: string;
  plainTitle?: string;
  date: string;
  excerpt: string;
  image: string;
};
type FullPost = {
  title: string;
  date: string;
  hero: Record<string, unknown> | null;
  html: string;
  css: string;
  relatedSidebar: string[];
  relatedGrid: string[];
};
type Member = {
  slug: string;
  name: string;
  credentials: string;
  role: string;
  photo: Record<string, unknown>;
  html: string;
  css: string;
};
type Head = { title: string; description?: string; [k: string]: unknown };

const read = <T>(file: string): T => JSON.parse(readFileSync(`src/content/${file}`, 'utf8')) as T;
const listingsRaw = read<Record<string, unknown>>('listings.json');
delete listingsRaw.sidebar;
const listings = listingsRaw as Record<string, Listing>;
const cards = new Map(read<Card[]>('posts-index.json').map((c) => [c.slug, c]));
const full = read<Record<string, FullPost>>('posts-full.json');
const team = read<Member[]>('team.json');
const heads = read<Record<string, Head>>('heads.json');

const payload = await getPayload({ config });

// Automatic deploys (`npm run vercel-build`) only fill an empty database, so a redeploy
// never overwrites what editors have changed in the CMS.
if (process.env.IMPORT_ONLY_IF_EMPTY) {
  const { totalDocs } = await payload.count({ collection: 'posts' });
  if (totalDocs > 0) {
    console.log(`The CMS already has ${totalDocs} posts; import skipped.`);
    process.exit(0);
  }
}
const postEditor = editorConfigFor(payload.config, 'posts', 'content');
const introEditor = editorConfigFor(payload.config, 'categories', 'intro');
const bioEditor = editorConfigFor(payload.config, 'team', 'bio');

/** Create or update by slug; returns the id. */
async function upsert(
  collection: 'categories' | 'tags' | 'posts' | 'team',
  slug: string,
  data: Record<string, unknown>,
): Promise<number> {
  const found = await payload.find({
    collection,
    where: { slug: { equals: slug } },
    draft: true,
    limit: 1,
    depth: 0,
  });
  const existing = found.docs[0] as { id: number } | undefined;
  const doc = existing
    ? await payload.update({ collection, id: existing.id, data: data as never, depth: 0 })
    : await payload.create({ collection, data: data as never, depth: 0 });
  return (doc as { id: number }).id;
}

/** SEO title/description become editable fields; the rest of the WordPress <head> is kept. */
function splitHead(path: string) {
  const head = heads[path];
  if (!head) return { meta: undefined, legacyHead: undefined };
  const { title, description, ...rest } = head;
  return { meta: { title, description }, legacyHead: rest };
}

// 1. Categories and tags --------------------------------------------------------------
const categoryIds = new Map<string, number>();
const tagIds = new Map<string, number>();
for (const [key, listing] of Object.entries(listings)) {
  const m = key.match(/^post\/(category|tag)\/(.+)$/);
  if (!m) continue;
  const [, kind, slug] = m;
  if (kind === 'category') {
    const intro = listing.intro ? htmlToRichText(listing.intro, introEditor) : undefined;
    categoryIds.set(slug, await upsert('categories', slug, { title: listing.title, slug, intro }));
  } else {
    tagIds.set(slug, await upsert('tags', slug, { title: listing.title, slug }));
  }
}
console.log(`categories: ${categoryIds.size}, tags: ${tagIds.size}`);

await payload.updateGlobal({ slug: 'blog', data: { title: listings.blog.title } });

// 2. Posts -----------------------------------------------------------------------------
const postCategory = new Map<string, string>();
const postTags = new Map<string, string[]>();
for (const [key, listing] of Object.entries(listings)) {
  const m = key.match(/^post\/(category|tag)\/(.+)$/);
  if (!m) continue;
  for (const slug of listing.posts) {
    if (m[1] === 'category') postCategory.set(slug, m[2]);
    else postTags.set(slug, [...(postTags.get(slug) ?? []), m[2]]);
  }
}

// The blog lists posts newest first. Many share a date (the WordPress import day), so
// keep their order with a time of day: earlier in the list = later that day.
const order = listings.blog.posts;
const byDate = new Map<string, string[]>();
for (const slug of order) {
  const d = cards.get(slug)!.date;
  byDate.set(d, [...(byDate.get(d) ?? []), slug]);
}
function publishedAt(slug: string): string {
  const d = cards.get(slug)!.date;
  const group = byDate.get(d)!;
  const seconds = group.length - group.indexOf(slug); // first in list = latest
  return new Date(Date.parse(`${d}T12:00:00Z`) + seconds * 1000).toISOString();
}

const postIds = new Map<string, number>();
for (const slug of order) {
  const post = full[slug];
  const card = cards.get(slug)!;
  const { meta, legacyHead } = splitHead(`/post/${slug}/`);
  const id = await upsert('posts', slug, {
    title: post.title,
    slug,
    content: htmlToRichText(post.html, postEditor),
    excerpt: card.excerpt,
    publishedAt: publishedAt(slug),
    category: categoryIds.get(postCategory.get(slug)!),
    tags: (postTags.get(slug) ?? []).map((t) => tagIds.get(t)),
    legacyHero: post.hero,
    legacyCardImage: post.hero?.src === card.image ? undefined : card.image,
    legacyCss: post.css || undefined,
    plainTitle: card.plainTitle,
    legacyHead,
    meta,
    _status: 'published',
  });
  postIds.set(slug, id);
}
console.log(`posts: ${postIds.size}`);

// Related posts need every post's id, so link them in a second pass.
for (const slug of order) {
  const post = full[slug];
  await payload.update({
    collection: 'posts',
    id: postIds.get(slug)!,
    depth: 0,
    data: {
      relatedSidebar: post.relatedSidebar.map((s) => postIds.get(s)!),
      relatedGrid: post.relatedGrid.map((s) => postIds.get(s)!),
    } as never,
  });
}
console.log('related posts linked');

// 3. Team ------------------------------------------------------------------------------
for (const [i, member] of team.entries()) {
  const { meta, legacyHead } = splitHead(`/team/${member.slug}/`);
  await upsert('team', member.slug, {
    name: member.name,
    slug: member.slug,
    credentials: member.credentials,
    role: member.role,
    bio: htmlToRichText(member.html, bioEditor),
    order: i + 1,
    legacyPhoto: member.photo,
    legacyCss: member.css || undefined,
    legacyHead,
    meta,
    _status: 'published',
  });
}
console.log(`team: ${team.length}`);
process.exit(0);
