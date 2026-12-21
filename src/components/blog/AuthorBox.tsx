import { LinkedInLink } from '@/components/LinkedInLink';
import type { Author } from '@/lib/authors';

/** After the article text. */
export function AuthorBox({ author }: { author: Author }) {
  return (
    <section className="author-box bg-card rounded-2xl p-6 tablet:p-8 mt-12" aria-label="Author">
      <img src={author.photo.src} alt={author.name} loading="lazy" />
      <div>
        <p className="text-xl font-bold">
          <a href={`/author/${author.slug}/`} className="hover:text-highlight">
            {author.name}
          </a>
        </p>
        <p className="text-muted text-sm">{author.role}</p>
        <p className="mt-4">{author.bio}</p>
        {author.linkedin && <LinkedInLink name={author.name} href={author.linkedin} />}
      </div>
    </section>
  );
}
