import { Byline } from '@/components/blog/Byline';
import { authorOf } from '@/lib/authors';
import type { PostCard as PostCardData } from '@/lib/posts';

/** Port of the live theme's card/post. */
export function PostCard({ post, plain = false }: { post: PostCardData; plain?: boolean }) {
  const title = plain ? (post.plainTitle ?? post.title) : post.title;
  return (
    <a data-label="card/post" href={`/post/${post.slug}/`} className="group block">
      <article className="bg-card rounded-2xl overflow-hidden flex flex-col h-full group-hover:-translate-y-2 group-hover:shadow-card group-focus:-translate-y-2 group-focus:shadow-card transition-[transform,translate,box-shadow] duration-500 ease-in-out">
        <div className="aspect-video overflow-hidden shrink-0">
          <img
            src={post.image}
            alt={title}
            className="w-full h-full object-cover group-hover:scale-105 group-focus:scale-105 transition-transform duration-500 ease-in-out"
          />
        </div>
        <div className="p-6 tablet:p-8 flex flex-col flex-1">
          <p className="text-highlight text-sm font-semibold uppercase tracking-widest">
            {post.category}
          </p>
          <h2 className="text-xl font-bold text-white mt-3 leading-snug">{title}</h2>
          <Byline author={authorOf(post.slug)} date={post.date} className="mt-3" />
          <p className="text-muted mt-4 text-base line-clamp-3">{post.excerpt}</p>
          <div className="mt-auto">
            <p className="text-sm font-semibold text-white group-hover:text-hover group-focus:text-hover mt-6 transition-colors duration-500 ease-in-out">
              Read More
            </p>
          </div>
        </div>
      </article>
    </a>
  );
}
