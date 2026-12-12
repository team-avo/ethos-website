import { notFound } from 'next/navigation';
import { BlogSidebar } from '@/components/blog/BlogSidebar';
import { Pagination } from '@/components/blog/Pagination';
import { PostCard } from '@/components/blog/PostCard';
import { PageShell } from '@/components/layout/PageShell';
import { getListing, getSidebar, pageCount, pageOf } from '@/lib/posts';

/**
 * Port of the live theme's lib/structure/blog: the blog, category and tag listings.
 * `listing` is "blog", "post/category/<slug>" or "post/tag/<slug>".
 */
export async function ListingPage({ listing: key, n = 1 }: { listing: string; n?: number }) {
  const [listing, sidebar] = await Promise.all([getListing(key), getSidebar()]);
  if (!listing) notFound();
  const total = pageCount(listing);
  if (!Number.isInteger(n) || n < 1 || n > total) notFound();

  const basePath = `/${key}/`;
  const kind = key === 'blog' ? 'blog' : key.split('/')[1];
  return (
    <PageShell path={n === 1 ? basePath : `${basePath}page/${n}/`} page={kind}>
      <h1>{listing.title}</h1>
      {listing.intro && n === 1 && (
        <div
          className="prose mt-6"
          style={{ maxWidth: '48rem' }}
          dangerouslySetInnerHTML={{ __html: listing.intro }}
        />
      )}
      {kind === 'blog' && (
        <nav
          aria-label="Blog categories"
          style={{ display: 'flex', flexWrap: 'wrap', gap: '.75rem 1.5rem', marginTop: '1.5rem' }}
        >
          {sidebar.categories.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-sm font-semibold uppercase tracking-widest text-highlight"
            >
              {link.label}
            </a>
          ))}
        </nav>
      )}
      <div data-label="blog/blog" className="flex flex-col desktop:flex-row gap-12 mt-12">
        <div className="flex-1">
          {listing.posts.length === 0 ? (
            <p className="text-muted">No posts found.</p>
          ) : (
            <>
              <div className="grid grid-cols-1 tablet:grid-cols-2 gap-6 tablet:gap-8">
                {pageOf(listing, n).map((post) => (
                  <PostCard key={post.slug} post={post} />
                ))}
              </div>
              <div className="mt-12 text-center">
                <Pagination basePath={basePath} current={n} total={total} />
              </div>
            </>
          )}
        </div>
        <BlogSidebar sidebar={sidebar} />
      </div>
    </PageShell>
  );
}
