import { AuthorBox } from '@/components/blog/AuthorBox';
import { Byline } from '@/components/blog/Byline';
import { TableOfContents } from '@/components/blog/TableOfContents';
import { PageShell } from '@/components/layout/PageShell';
import { getAuthor } from '@/lib/authors';
import { getPage, type PageSlug, type StandardPage as Page } from '@/lib/pages';
import { withToc } from '@/lib/toc';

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
        {page.guide ? (
          <GuideBody html={page.html} {...page.guide} />
        ) : (
          <>
            {page.thumb && <img {...page.thumb} alt={page.thumb.alt ?? ''} />}
            <Body html={page.html} />
          </>
        )}
      </article>
    </PageShell>
  );
}

function Body({ html }: { html: string }) {
  return <div className="prose max-w-none mt-12" dangerouslySetInnerHTML={{ __html: html }} />;
}

/** Resources guides: byline under the title, contents after the introduction, author box last. */
function GuideBody({
  html: source,
  author: slug,
  updated,
}: { html: string } & NonNullable<Page['guide']>) {
  const author = getAuthor(slug);
  if (!author) throw new Error(`Unknown guide author: ${slug}`);
  const { html, toc } = withToc(source);
  // The introduction is everything before the first h2.
  const split = Math.max(0, html.search(/<h2[\s>]/));
  return (
    <>
      <Byline author={author} date={updated} dateLabel="Last updated:" className="mt-4" link />
      <Body html={html.slice(0, split)} />
      {toc.length > 0 && <TableOfContents entries={toc} />}
      <Body html={html.slice(split)} />
      <AuthorBox author={author} />
    </>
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
