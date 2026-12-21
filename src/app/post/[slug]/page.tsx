import { notFound } from 'next/navigation';
import { AuthorBox } from '@/components/blog/AuthorBox';
import { Byline } from '@/components/blog/Byline';
import { RelatedPosts } from '@/components/blog/RelatedPosts';
import { TableOfContents } from '@/components/blog/TableOfContents';
import { PageShell } from '@/components/layout/PageShell';
import { authorOf } from '@/lib/authors';
import { metadataFor } from '@/lib/head';
import { allSlugs, getPost } from '@/lib/posts';
import { withToc } from '@/lib/toc';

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
  const author = authorOf(slug);
  const { html, toc } = withToc(post.html);

  return (
    <PageShell path={`/post/${slug}/`} postType="post" css={post.css}>
      {post.hero && (
        <figure className="mb-8 full-bleed">
          <img {...post.hero} alt={post.hero.alt ?? ''} />
        </figure>
      )}
      <article className={toc.length ? 'post-layout' : undefined}>
        <hgroup>
          <h1 className="mt-6">{post.title}</h1>
          <Byline author={author} date={post.date} className="mt-4" link />
        </hgroup>
        {toc.length > 0 && <TableOfContents entries={toc} />}
        <div className="prose mt-12" dangerouslySetInnerHTML={{ __html: html }} />
        <AuthorBox author={author} />
      </article>
      <RelatedPosts slugs={post.relatedGrid} />
    </PageShell>
  );
}
