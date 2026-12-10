import { draftMode } from 'next/headers';
import { notFound } from 'next/navigation';
import { DraftPreview } from '@/components/cms/DraftPreview';
import { Byline } from '@/components/blog/Byline';
import { RelatedGrid, RelatedSidebar } from '@/components/blog/RelatedPosts';
import { PageShell } from '@/components/layout/PageShell';
import { headToMetadata } from '@/lib/head';
import { allSlugs, getPost } from '@/lib/posts';

// Posts published in the CMS after a build get their page on first visit; any slug
// that isn't a published post is a real 404 (notFound below).
export const dynamicParams = true;

export async function generateStaticParams() {
  return (await allSlugs()).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<'/post/[slug]'>) {
  const { isEnabled: draft } = await draftMode();
  const post = await getPost((await params).slug, { draft });
  return post ? headToMetadata(post.head) : {};
}

/** Port of the live theme's lib/structure/single. */
export default async function PostPage({ params }: PageProps<'/post/[slug]'>) {
  const { slug } = await params;
  // Draft mode is only ever on for a logged-in editor (see app/next/preview).
  const { isEnabled: draft } = await draftMode();
  const post = await getPost(slug, { draft });
  if (!post) notFound();

  return (
    <PageShell jsonLd={post.head.jsonLd} postType="post" css={post.css}>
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
          <RelatedSidebar posts={post.relatedSidebar} />
        </aside>
      </div>
      <div className="desktop:hidden">
        <RelatedGrid posts={post.relatedGrid} />
      </div>
      {draft && <DraftPreview path={`/post/${slug}/`} />}
    </PageShell>
  );
}
