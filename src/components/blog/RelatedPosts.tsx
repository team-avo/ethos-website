import { PostCard } from '@/components/blog/PostCard';
import { getCard } from '@/lib/posts';

/** Below the article. */
export function RelatedPosts({ slugs }: { slugs: string[] }) {
  return (
    <section data-label="ui/related-posts" className="mt-16">
      <h2 className="text-2xl font-bold mb-8">Related Posts</h2>
      <div className="grid grid-cols-1 tablet:grid-cols-3 gap-6 tablet:gap-8">
        {slugs.map((slug) => (
          <PostCard key={slug} post={getCard(slug)} plain />
        ))}
      </div>
    </section>
  );
}
