import type { ReactNode } from 'react';
import { jsonLdFor } from '@/lib/head';

export const CONTAINED =
  'w-full max-w-container mx-auto px-4 tablet:px-6 desktop:px-8 py-6 tablet:py-10 desktop:py-16';

/**
 * The live theme's page wrapper (lib/partials/page-open.php). On WordPress the data
 * attributes and the page-id class sit on <body>; Next shares one <body> across
 * routes, so they go on a box-less wrapper instead. Every page renders inside this.
 */
export function PageShell({
  path,
  page,
  postType,
  pageId,
  css,
  jsonLd: jsonLdProp,
  fullWidth = false,
  after,
  children,
}: {
  /** URL path with slashes, e.g. "/outcomes/"; selects the structured data. */
  path?: string;
  /** data-page on the live site, e.g. "home", "blog", "category", "meet-our-team". */
  page?: string;
  postType?: 'post' | 'team-member';
  pageId?: number;
  /** Extra CSS this page had on the live site, after the theme's. */
  css?: string;
  /** Structured data for CMS items (posts, team); other pages look it up by `path`. */
  jsonLd?: string;
  /** Home and 404 have no page margins. */
  fullWidth?: boolean;
  /** Rendered after the main content (e.g. the image lightbox). */
  after?: ReactNode;
  children: ReactNode;
}) {
  const jsonLd = jsonLdProp ?? (path && jsonLdFor(path));
  return (
    <div
      className={pageId ? `page-shell page-id-${pageId}` : 'page-shell'}
      data-page={page}
      data-post-type={postType}
    >
      {jsonLd && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />}
      {css && <style dangerouslySetInnerHTML={{ __html: css }} />}
      <div id="page-content" className="flex-1 flex flex-col pt-(--ethos-height-header)">
        <main
          id="primary-content"
          tabIndex={-1}
          className={fullWidth ? 'flex-1 flex flex-col' : `flex-1 flex flex-col ${CONTAINED}`}
        >
          {children}
        </main>
      </div>
      {after}
    </div>
  );
}
