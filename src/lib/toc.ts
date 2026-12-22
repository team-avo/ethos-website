export type TocEntry = {
  id: string;
  /** Heading text as HTML (entities only, no tags). */ label: string;
};

const HEADING = /<h([23])([^>]*)>([\s\S]*?)<\/h\1>/g;

function plain(html: string): string {
  return html
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function slugify(label: string): string {
  const slug = label
    .replace(/&amp;/g, ' and ')
    .replace(/&#?\w+;|['’]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  // Prefixed so a heading can never take the id of something else on the page.
  return `section-${slug || 'heading'}`;
}

/**
 * Table of contents for an article: its h2 headings, or h2 and h3 when it has fewer than
 * two h2s. Returns the body with a unique id on each listed heading. Articles with fewer
 * than two headings get no contents.
 */
export function withToc(html: string): { html: string; toc: TocEntry[] } {
  const headings = [...html.matchAll(HEADING)].filter((m) => plain(m[3]));
  const h2s = headings.filter((m) => m[1] === '2');
  const listed = h2s.length > 1 ? h2s : headings;
  if (listed.length < 2) return { html, toc: [] };

  const starts = new Set(listed.map((m) => m.index));
  const used = new Set<string>();
  const toc: TocEntry[] = [];
  const body = html.replace(HEADING, (match, level, attrs, inner, offset) => {
    if (!starts.has(offset)) return match;
    const label = plain(inner);
    const base = slugify(label);
    let id = base;
    for (let n = 2; used.has(id); n++) id = `${base}-${n}`;
    used.add(id);
    toc.push({ id, label });
    // WordPress left an empty id="" on many headings.
    return `<h${level}${attrs.replace(/\sid="[^"]*"/, '')} id="${id}">${inner}</h${level}>`;
  });
  return { html: body, toc };
}
