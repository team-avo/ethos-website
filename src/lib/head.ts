import type { Metadata } from 'next';
import headsData from '@/content/heads.json';
import { isCodedPage } from '@/data/coded-pages';
import { mediaURL } from '@/lib/images';
import type { Media } from '@/payload-types';

/**
 * <head> data per URL. Pages that aren't in the CMS yet use what was captured from the
 * live site (src/content/heads.json). Posts and team profiles build theirs from the
 * CMS (`docHead`): the imported WordPress head, with the editable SEO title and
 * description taking priority.
 */
export type Head = {
  title: string;
  description?: string;
  ogType?: string;
  ogDescription?: string;
  ogUrl?: string;
  image?: { url: string; width: number; height: number; alt: string };
  published?: string;
  modified?: string;
  section?: string;
  tags?: string[];
  canonical?: string;
  noindex?: boolean;
  jsonLd?: string;
};

const heads = headsData as Record<string, Head>;

const SITE_NAME = 'Ethos Recovery | Sober Living Community in Los Angeles';
const ORIGIN = 'https://www.ethosrecovery.com';

export function headToMetadata(head: Head): Metadata {
  const common = {
    title: head.title,
    description: head.ogDescription,
    url: head.ogUrl,
    siteName: SITE_NAME,
    locale: 'en_US',
    images: head.image ? [head.image] : [],
  };
  return {
    title: { absolute: head.title },
    description: head.description ?? null,
    alternates: head.canonical ? { canonical: head.canonical } : undefined,
    openGraph:
      head.ogType === 'article'
        ? {
            ...common,
            type: 'article',
            publishedTime: head.published,
            modifiedTime: head.modified,
            section: head.section,
            tags: head.tags,
          }
        : { ...common, type: 'website' },
    twitter: { card: 'summary_large_image', images: head.image ? [head.image.url] : [] },
    // Tag archives are noindex on the live site too, so keep this after go-live.
    ...(head.noindex && { robots: { index: false, follow: true, 'max-image-preview': 'large' } }),
  };
}

/**
 * Listing pages (blog, categories, tags) and their page 2, 3... keep their captured
 * head. A page number or archive that didn't exist on WordPress (more posts, or a new
 * category/tag made in the CMS) gets one built the way WordPress built them.
 */
function listingHead(path: string, archiveTitle?: string): Head | undefined {
  if (heads[path]) return heads[path];
  const m = path.match(/^(\/(?:blog|post\/(?:category|tag)\/[^/]+)\/)(?:page\/(\d+)\/)?$/);
  if (!m) return undefined;
  const [, base, n] = m;
  const isTag = base.startsWith('/post/tag/');
  const first: Head = heads[base] ?? {
    title: `${archiveTitle ?? ''} – ${SITE_NAME}`,
    ogType: 'website',
    ogUrl: `${ORIGIN}${base}`,
    canonical: isTag ? undefined : `${ORIGIN}${base}`,
    noindex: isTag || undefined,
  };
  if (!n) return first;
  const title =
    base === '/blog/'
      ? first.title
      : first.title.replace(` – ${SITE_NAME}`, ` – Page ${n} – ${SITE_NAME}`);
  const url = `${ORIGIN}${path}`;
  return {
    title,
    ogType: 'website',
    ogUrl: url,
    image: first.image,
    canonical: isTag ? undefined : url,
    noindex: first.noindex,
    jsonLd: first.jsonLd,
  };
}

export function metadataFor(path: string, archiveTitle?: string): Metadata {
  const head = heads[path] ?? listingHead(path, archiveTitle);
  return head ? headToMetadata(head) : {};
}

export function jsonLdFor(path: string): string | undefined {
  return (heads[path] ?? listingHead(path))?.jsonLd;
}

/** A CMS item's head: imported WordPress data, overridden by the editable SEO fields. */
export function docHead(
  path: string,
  doc: {
    title: string;
    meta?: {
      title?: string | null;
      description?: string | null;
      image?: number | Media | null;
    } | null;
    legacyHead?: unknown;
    publishedAt?: string;
    updatedAt?: string;
    section?: string;
    image?: Head['image'];
  },
): Head {
  const legacy =
    doc.legacyHead && typeof doc.legacyHead === 'object' ? (doc.legacyHead as Partial<Head>) : null;
  const url = `${ORIGIN}${path}`;
  const base: Partial<Head> = legacy ?? {
    ogType: 'article',
    ogUrl: url,
    canonical: url,
    published: doc.publishedAt,
    modified: doc.updatedAt,
    section: doc.section,
    image: doc.image,
  };
  const description = doc.meta?.description || undefined;
  const picked = doc.meta?.image;
  return {
    ...base,
    title: doc.meta?.title || `${doc.title} – ${SITE_NAME}`,
    description,
    ogDescription: description,
    ...(picked &&
      typeof picked === 'object' &&
      picked.url && {
        image: {
          url: mediaURL(picked.url),
          width: picked.width ?? 0,
          height: picked.height ?? 0,
          alt: picked.alt,
        },
      }),
  };
}

/** Every indexable URL, as on the live site, minus listing pages 2+ and empty "General". */
export function sitemapEntries(
  cmsDocs: { path: string; modified?: string }[],
): { path: string; modified?: string }[] {
  const fromCms = new Map(cmsDocs.map((d) => [d.path, d]));
  // Posts and profiles, and the pages that the website's code doesn't answer.
  const isCmsPath = (p: string) =>
    (/^\/(post|team)\/[^/]+\/$/.test(p) && !/^\/post\/(category|tag)\//.test(p)) ||
    (p !== '/' && !isCodedPage(p.slice(1, -1)));
  const entries: { path: string; modified?: string }[] = [];
  for (const [path, head] of Object.entries(heads)) {
    if (head.noindex || /\/page\/\d+\/$|\/category\/general\/$/.test(path)) continue;
    if (isCmsPath(path)) {
      // Keep the live sitemap's order; drop items no longer published.
      const doc = fromCms.get(path);
      if (doc) entries.push(doc);
      fromCms.delete(path);
      continue;
    }
    entries.push({ path, modified: head.modified });
  }
  // Items created in the CMS.
  entries.push(...fromCms.values());
  return entries;
}
