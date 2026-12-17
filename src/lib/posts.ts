/**
 * Blog data, from the CMS (Payload). Only published posts are ever returned.
 * Same shapes the templates used when this read src/content/*.json, so the pages
 * render identically; posts imported from WordPress keep their original hero image,
 * CSS and head through their "Imported" fields.
 */
import { cache } from 'react';
import type { Category, Post as PostDoc, Tag } from '@/payload-types';
import { cms } from '@/lib/cms';
import { docHead, type Head } from '@/lib/head';
import { cardImage, legacyImage, mediaFields, mediaImage } from '@/lib/images';
import type { LiveImage } from '@/lib/pages';
import { richTextToHTML } from '@/lib/richtext-html';

export type PostCard = {
  slug: string;
  title: string;
  /** Title as typed (straight quotes), used by Related Posts on the live site. */
  plainTitle?: string;
  category: string;
  /** YYYY-MM-DD */
  date: string;
  excerpt: string;
  image: string;
};

export type Post = {
  title: string;
  date: string;
  hero: LiveImage | null;
  html: string;
  css: string;
  /** The live site shows different related posts beside the text and below it. */
  relatedSidebar: PostCard[];
  relatedGrid: PostCard[];
  head: Head;
};

export type Listing = { title: string; intro?: string; posts: PostCard[] };
type Link = { label: string; href: string };
type Kind = 'category' | 'tag';

export const PER_PAGE = 24;

const HERO_ATTRS = {
  className: 'w-full h-(--ethos-height-post-image) object-cover',
  sizes: '100vw',
  fetchPriority: 'high',
  loading: 'eager',
} as const;

const id = (v: number | { id: number } | null | undefined) =>
  typeof v === 'object' && v ? v.id : (v ?? undefined);

/** Everything the listings need, in one query per render: published posts, newest first. */
const loadBlog = cache(async () => {
  const payload = await cms();
  const [posts, categories, tags, blog] = await Promise.all([
    payload.find({
      collection: 'posts',
      where: { _status: { equals: 'published' } },
      sort: '-publishedAt',
      pagination: false,
      depth: 1,
      populate: { media: mediaFields },
      select: {
        title: true,
        slug: true,
        publishedAt: true,
        excerpt: true,
        category: true,
        tags: true,
        plainTitle: true,
        legacyHero: true,
        legacyCardImage: true,
        heroImage: true,
      },
    }),
    payload.find({ collection: 'categories', pagination: false, depth: 0, sort: 'title' }),
    payload.find({ collection: 'tags', pagination: false, depth: 0, sort: 'title' }),
    payload.findGlobal({ slug: 'blog', depth: 0 }),
  ]);

  const categoryById = new Map(categories.docs.map((c) => [c.id, c]));
  const cards = posts.docs.map((doc) => {
    const p = doc as PostDoc;
    // A chosen image wins; imported posts may have their own card thumbnail.
    const image = p.heroImage
      ? cardImage(p.heroImage)
      : (p.legacyCardImage ?? legacyImage(p.legacyHero)?.src);
    const card: PostCard & { id: number; categoryId?: number; tagIds: number[] } = {
      id: p.id,
      categoryId: id(p.category),
      tagIds: (p.tags ?? []).map((t) => id(t)!),
      slug: p.slug,
      title: p.title,
      ...(p.plainTitle ? { plainTitle: p.plainTitle } : {}),
      category: categoryById.get(id(p.category)!)?.title ?? '',
      date: p.publishedAt.slice(0, 10),
      excerpt: p.excerpt ?? '',
      image: typeof image === 'string' ? image : '',
    };
    return card;
  });
  return {
    cards,
    byId: new Map(cards.map((c) => [c.id, c])),
    categories: categories.docs as Category[],
    tags: tags.docs as Tag[],
    blogTitle: blog.title,
  };
});

const toCard = ({
  slug,
  title,
  plainTitle,
  category,
  date,
  excerpt,
  image,
}: PostCard): PostCard => ({
  slug,
  title,
  ...(plainTitle ? { plainTitle } : {}),
  category,
  date,
  excerpt,
  image,
});

/** `draft`: the latest saved version, for an editor's preview (draft mode). */
export async function getPost(
  slug: string,
  { draft = false }: { draft?: boolean } = {},
): Promise<Post | undefined> {
  const payload = await cms();
  const { docs } = await payload.find({
    collection: 'posts',
    draft,
    where: draft
      ? { slug: { equals: slug } }
      : { slug: { equals: slug }, _status: { equals: 'published' } },
    limit: 1,
    depth: 1,
    populate: { media: mediaFields },
  });
  const doc = docs[0] as PostDoc | undefined;
  if (!doc) return undefined;
  const { byId } = await loadBlog();
  // Only published posts; a related post that was unpublished just drops out.
  const related = (list: PostDoc['relatedSidebar']) =>
    (list ?? [])
      .map((r) => byId.get(id(r)!))
      .filter((c) => c !== undefined)
      .map(toCard);
  // An image chosen in the CMS wins over the one imported from WordPress.
  const hero =
    mediaImage(doc.heroImage, { ...HERO_ATTRS, alt: doc.title }) ?? legacyImage(doc.legacyHero);
  const category = typeof doc.category === 'object' ? doc.category.title : undefined;
  return {
    title: doc.title,
    date: doc.publishedAt.slice(0, 10),
    hero,
    html: richTextToHTML(doc.content as never),
    css: doc.legacyCss ?? '',
    relatedSidebar: related(doc.relatedSidebar),
    relatedGrid: related(doc.relatedGrid),
    head: docHead(`/post/${slug}/`, {
      title: doc.title,
      meta: doc.meta,
      legacyHead: doc.legacyHead,
      publishedAt: doc.publishedAt,
      updatedAt: doc.updatedAt,
      section: category,
      image:
        typeof hero?.src === 'string' && hero.src
          ? {
              url: hero.src,
              width: Number(hero.width ?? 0),
              height: Number(hero.height ?? 0),
              alt: doc.title,
            }
          : undefined,
    }),
  };
}

export async function allSlugs(): Promise<string[]> {
  return (await loadBlog()).cards.map((c) => c.slug);
}

/** key: "blog", "post/category/<slug>" or "post/tag/<slug>" */
export async function getListing(key: string): Promise<Listing | undefined> {
  const { cards, categories, tags, blogTitle } = await loadBlog();
  if (key === 'blog') return { title: blogTitle, posts: cards.map(toCard) };
  const m = key.match(/^post\/(category|tag)\/([^/]+)$/);
  if (!m) return undefined;
  const [, kind, slug] = m;
  if (kind === 'category') {
    const cat = categories.find((c) => c.slug === slug);
    if (!cat) return undefined;
    const intro = richTextToHTML(cat.intro as never);
    return {
      title: cat.title,
      ...(intro ? { intro } : {}),
      posts: cards.filter((c) => c.categoryId === cat.id).map(toCard),
    };
  }
  const tag = tags.find((t) => t.slug === slug);
  if (!tag) return undefined;
  return { title: tag.title, posts: cards.filter((c) => c.tagIds.includes(tag.id)).map(toCard) };
}

/** Slugs of every category or tag (including empty ones, which still have a page). */
export async function archiveSlugs(kind: Kind): Promise<string[]> {
  const { categories, tags } = await loadBlog();
  return (kind === 'category' ? categories : tags).map((x) => x.slug);
}

/** Recent posts and the categories that have posts, for the blog sidebar. */
export async function getSidebar(): Promise<{ recent: Link[]; categories: Link[] }> {
  const { cards, categories } = await loadBlog();
  const used = new Set(cards.map((c) => c.categoryId));
  return {
    recent: cards.slice(0, 5).map((c) => ({ label: c.title, href: `/post/${c.slug}/` })),
    categories: categories
      .filter((c) => used.has(c.id))
      .map((c) => ({ label: c.title, href: `/post/category/${c.slug}/` })),
  };
}

/** Sitemap entries for published posts. */
export async function postSitemapEntries(): Promise<{ path: string; modified?: string }[]> {
  const payload = await cms();
  const { docs } = await payload.find({
    collection: 'posts',
    where: { _status: { equals: 'published' } },
    sort: '-publishedAt',
    pagination: false,
    depth: 0,
    select: { slug: true, legacyHead: true, updatedAt: true },
  });
  return docs.map((d) => {
    const legacy = d.legacyHead as { modified?: string } | null;
    return { path: `/post/${d.slug}/`, modified: legacy?.modified ?? d.updatedAt };
  });
}

export function pageCount(listing: Listing): number {
  return Math.max(1, Math.ceil(listing.posts.length / PER_PAGE));
}

export function pageOf(listing: Listing, n: number): PostCard[] {
  return listing.posts.slice((n - 1) * PER_PAGE, n * PER_PAGE);
}

/** "2026-07-30" → "July 30, 2026" */
export function formatDate(date: string): string {
  return new Date(`${date}T00:00:00Z`).toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  });
}
