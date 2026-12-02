import { formatDate } from '@/lib/posts';

export function Byline({ date, className }: { date: string; className: string }) {
  return (
    <address
      data-label="ui/byline"
      className={`not-italic flex flex-wrap items-center gap-x-2 text-muted text-sm ${className}`}
    >
      <span>By Ethos</span>
      <span aria-hidden="true">·</span>
      <time dateTime={date}>{formatDate(date)}</time>
    </address>
  );
}
