import { PageShell } from '@/components/layout/PageShell';
import { getPage, type PageSlug } from '@/lib/pages';

/**
 * Port of the live theme's lib/structure/page: title, optional featured photo, then
 * the WordPress body. Every page except Home, Contact and the blog uses it.
 *
 * Scripts inside the body run because links are full page loads (see eslint.config.mjs).
 */
export function StandardPage({ slug }: { slug: PageSlug }) {
  const page = getPage(slug);
  return (
    <PageShell
      path={`/${slug}/`}
      page={slug}
      pageId={page.id}
      css={page.css}
      after={page.lightbox && <Lightbox {...page.lightbox} />}
    >
      <article data-label="page/page">
        <h1>{page.title}</h1>
        {page.thumb && <img {...page.thumb} alt={page.thumb.alt ?? ''} />}
        <div className="prose max-w-none mt-12" dangerouslySetInnerHTML={{ __html: page.html }} />
      </article>
    </PageShell>
  );
}

/** WordPress's own click-to-zoom lightbox (public/scripts/wp), used by two gallery pages. */
function Lightbox({ overlay, data }: { overlay: string; data: string }) {
  return (
    <>
      <div className="page-shell" dangerouslySetInnerHTML={{ __html: overlay }} />
      <script
        type="application/json"
        id="wp-script-module-data-@wordpress/interactivity"
        dangerouslySetInnerHTML={{ __html: data }}
      />
      <script type="module" src="/scripts/wp/image-view.js" async />
    </>
  );
}
