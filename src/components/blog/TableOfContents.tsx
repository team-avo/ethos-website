import type { TocEntry } from '@/lib/toc';

/** Above the article text, or beside it from 1024px (.post-layout in globals.css). */
export function TableOfContents({ entries }: { entries: TocEntry[] }) {
  return (
    <nav className="post-toc bg-card rounded-2xl p-6" aria-labelledby="post-toc-title">
      <p
        id="post-toc-title"
        className="text-sm font-semibold uppercase tracking-widest text-highlight"
      >
        Table of Contents
      </p>
      <ol>
        {entries.map(({ id, label }) => (
          <li key={id}>
            <a href={`#${id}`} dangerouslySetInnerHTML={{ __html: label }} />
          </li>
        ))}
      </ol>
    </nav>
  );
}
