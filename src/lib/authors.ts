import { authorBios, DEFAULT_AUTHOR } from '@/data/authors';
import { team, type TeamMember } from '@/lib/pages';
import { allSlugs, getPost } from '@/lib/posts';

export type Author = Pick<TeamMember, 'slug' | 'name' | 'role' | 'photo' | 'linkedin'> & {
  bio: string;
};

const authors = new Map(
  Object.entries(authorBios).map(([slug, bio]): [string, Author] => {
    const member = team.find((m) => m.slug === slug);
    if (!member) throw new Error(`Author without a team profile: ${slug}`);
    return [slug, { ...member, bio }];
  }),
);

export const authorSlugs = [...authors.keys()];

export function getAuthor(slug: string): Author | undefined {
  return authors.get(slug);
}

export function authorOf(postSlug: string): Author {
  const slug = getPost(postSlug)?.author ?? DEFAULT_AUTHOR;
  const author = authors.get(slug);
  if (!author) throw new Error(`Unknown author "${slug}" on ${postSlug}`);
  return author;
}

/** Newest first. */
export function postsBy(author: string): string[] {
  return allSlugs().filter((slug) => authorOf(slug).slug === author);
}
