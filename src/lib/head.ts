import type { Metadata } from 'next';
import headsData from '@/content/heads.json';

/** <head> data captured from the live site, per URL (see scripts/gen-content.py). */
type Head = {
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

export function metadataFor(path: string): Metadata {
  const head = heads[path];
  if (!head) return {};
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

export function jsonLdFor(path: string): string | undefined {
  return heads[path]?.jsonLd;
}

/**
 * URLs for the sitemap, as on the live site: everything indexable except listing pages 2+
 * and the empty "General" category.
 */
export function sitemapEntries(): { path: string; modified?: string }[] {
  return Object.entries(heads)
    .filter(([path, head]) => !head.noindex && !/\/page\/\d+\/$|\/category\/general\/$/.test(path))
    .map(([path, head]) => ({ path, modified: head.modified }));
}
