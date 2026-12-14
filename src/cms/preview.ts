import type { LivePreviewConfig, PayloadRequest } from 'payload';

/** Public pages that have a draft preview, by collection. */
export const PATHS: Record<string, (slug: string) => string> = {
  posts: (slug) => `/post/${slug}/`,
  team: (slug) => `/team/${slug}/`,
  pages: (slug) => `/${slug}/`,
};

/**
 * Paths the preview may open: our own articles, profiles and pages, and nothing that
 * could lead to another site.
 */
export const isPreviewPath = (path: string) => /^\/([a-z0-9-]+\/)+$/.test(path);

function origin(req: PayloadRequest): string {
  if (process.env.PAYLOAD_SERVER_URL) return process.env.PAYLOAD_SERVER_URL;
  const host = req.headers.get('host');
  const proto = req.headers.get('x-forwarded-proto') ?? 'http';
  return host ? `${proto}://${host}` : '';
}

/**
 * URL of the draft preview for a CMS item: /next/preview/ checks the editor is logged
 * in, turns on Next's draft mode, then redirects to the page (see app/next/preview).
 */
export function previewURL(
  collection: string | undefined,
  slug: unknown,
  req: PayloadRequest,
): string | null {
  const toPath = collection ? PATHS[collection] : undefined;
  if (!toPath || typeof slug !== 'string' || !slug) return null; // not saved yet
  return `${origin(req)}/next/preview/?path=${encodeURIComponent(toPath(slug))}`;
}

export const livePreview: LivePreviewConfig & { collections: string[] } = {
  collections: Object.keys(PATHS),
  url: ({ data, collectionConfig, req }) => previewURL(collectionConfig?.slug, data?.slug, req),
  breakpoints: [
    { label: 'Mobile', name: 'mobile', width: 375, height: 812 },
    { label: 'Tablet', name: 'tablet', width: 768, height: 1024 },
    { label: 'Desktop', name: 'desktop', width: 1440, height: 900 },
  ],
};
