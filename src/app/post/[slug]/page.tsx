import { notFound } from 'next/navigation';
import { Byline } from '@/components/blog/Byline';
import { RelatedGrid, RelatedSidebar } from '@/components/blog/RelatedPosts';
import { PageShell } from '@/components/layout/PageShell';
import { metadataFor } from '@/lib/head';
import { allSlugs, getPost } from '@/lib/posts';

// Anything else is a real 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return allSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<'/post/[slug]'>) {
  return metadataFor(`/post/${(await params).slug}/`);
}

/** Port of the live theme's lib/structure/single. */
export default async function PostPage({ params }: PageProps<'/post/[slug]'>) {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) notFound();

  return (
    <PageShell path={`/post/${slug}/`} postType="post" css={post.css}>
      {post.hero && (
        <figure className="mb-8 full-bleed">
          <img {...post.hero} alt={post.hero.alt ?? ''} />
        </figure>
      )}
      <div className="flex gap-12 desktop:gap-16 items-start">
        <article className="flex-1 min-w-0">
          <hgroup>
            <h1 className="mt-6">{post.title}</h1>
            <Byline date={post.date} className="mt-4" />
          </hgroup>
          <div className="prose mt-12" dangerouslySetInnerHTML={{ __html: post.html }} />
        </article>
        <aside className="hidden desktop:block w-72 shrink-0 sticky top-(--ethos-height-header) pt-6">
          <RelatedSidebar slugs={post.relatedSidebar} />
        </aside>
      </div>
      <div className="desktop:hidden">
        <RelatedGrid slugs={post.relatedGrid} />
      </div>
    </PageShell>
  );
}
