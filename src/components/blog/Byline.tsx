import type { Author } from '@/lib/authors';
import { formatDate } from '@/lib/posts';

/** `link`: the name opens the author's page. Off on cards, which are links themselves. */
export function Byline({
  author,
  date,
  className,
  link = false,
  dateLabel,
}: {
  author: Author;
  date: string;
  className: string;
  link?: boolean;
  /** Shown before the date, e.g. "Last updated:". */
  dateLabel?: string;
}) {
  return (
    <address
      data-label="ui/byline"
      className={`not-italic flex flex-wrap items-center gap-x-2 text-muted text-sm ${className}`}
    >
      <span>
        By{' '}
        {link ? (
          <a href={`/author/${author.slug}/`} className="text-highlight">
            {author.name}
          </a>
        ) : (
          author.name
        )}
      </span>
      <span aria-hidden="true">·</span>
      <span>
        {dateLabel && `${dateLabel} `}
        <time dateTime={date}>{formatDate(date)}</time>
      </span>
    </address>
  );
}
