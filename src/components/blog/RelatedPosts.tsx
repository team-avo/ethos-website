import { PostCard } from '@/components/blog/PostCard';
import { formatDate, type PostCard as PostCardData } from '@/lib/posts';

/** Beside the article, from 1024px. */
export function RelatedSidebar({ posts }: { posts: PostCardData[] }) {
  return (
    <nav data-label="ui/related-posts" aria-label="Related Posts">
      <h2 className="text-sm font-semibold uppercase tracking-widest text-muted mb-6">
        Related Posts
      </h2>
      <ul className="flex flex-col gap-6">
        {posts.map((post) => {
          const title = post.plainTitle ?? post.title;
          return (
            <li key={post.slug}>
              <a href={`/post/${post.slug}/`} className="group flex gap-4 items-start">
                <div className="shrink-0 w-20 h-20 rounded-lg overflow-hidden">
                  <img
                    src={post.image}
                    alt={title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-highlight text-xs font-semibold uppercase tracking-widest mb-1">
                    {post.category}
                  </p>
                  <p className="text-sm font-semibold text-white leading-snug group-hover:text-highlight transition-colors duration-300">
                    {title}
                  </p>
                  <time className="text-xs text-muted mt-1 block" dateTime={post.date}>
                    {formatDate(post.date)}
                  </time>
                </div>
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

/** Below the article, under 1024px. */
export function RelatedGrid({ posts }: { posts: PostCardData[] }) {
  return (
    <section data-label="ui/related-posts" className="mt-16">
      <h2 className="text-2xl font-bold mb-8">Related Posts</h2>
      <div className="grid grid-cols-1 tablet:grid-cols-3 gap-6 tablet:gap-8">
        {posts.map((post) => (
          <PostCard key={post.slug} post={post} plain />
        ))}
      </div>
    </section>
  );
}
