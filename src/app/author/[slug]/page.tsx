import { notFound } from 'next/navigation';
import { PostCard } from '@/components/blog/PostCard';
import { PageShell } from '@/components/layout/PageShell';
import { LinkedInLink } from '@/components/LinkedInLink';
import { authorSlugs, getAuthor, postsBy } from '@/lib/authors';
import { metadataFor } from '@/lib/head';
import { getCard } from '@/lib/posts';

// Anything else is a real 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return authorSlugs.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<'/author/[slug]'>) {
  return metadataFor(`/author/${(await params).slug}/`);
}

export default async function AuthorPage({ params }: PageProps<'/author/[slug]'>) {
  const { slug } = await params;
  const author = getAuthor(slug);
  if (!author) notFound();
  const latest = postsBy(slug).slice(0, 6);

  return (
    <PageShell path={`/author/${slug}/`} page="author">
      <section className="author-profile">
        <img src={author.photo.src} alt={author.name} />
        <div>
          <h1>{author.name}</h1>
          <p className="text-muted text-lg mt-2">{author.role}</p>
          <p className="mt-6">{author.bio}</p>
          {author.linkedin && <LinkedInLink name={author.name} href={author.linkedin} />}
        </div>
      </section>
      {latest.length > 0 && (
        <section className="mt-16">
          <h2 className="text-2xl font-bold mb-8">Latest articles by {author.name}</h2>
          <div className="grid grid-cols-1 tablet:grid-cols-3 gap-6 tablet:gap-8">
            {latest.map((post) => (
              <PostCard key={post} post={getCard(post)} />
            ))}
          </div>
          <p className="mt-12">
            <a href="/blog/" className="font-semibold text-highlight">
              See all articles
            </a>
          </p>
        </section>
      )}
    </PageShell>
  );
}
