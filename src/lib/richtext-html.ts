import type { SerializedEditorState } from '@payloadcms/richtext-lexical/lexical';
import { convertLexicalToHTML, type HTMLConvertersFunction } from '@payloadcms/richtext-lexical/html';

/*
  CMS rich text -> HTML for the public site. The output mirrors what WordPress
  printed (plain <li>, Gutenberg's block classes on headings and lists) because the
  live theme's CSS styles article bodies by tag inside `.prose`. Payload's defaults
  add class/style/value attributes to every <li>, which WordPress never had.
*/
// Lexical text format bit flags (see lexical's TextNode).
const BOLD = 1;
const ITALIC = 1 << 1;
const STRIKE = 1 << 2;
const UNDERLINE = 1 << 3;
const CODE = 1 << 4;
const SUB = 1 << 5;
const SUP = 1 << 6;

function escapeHTML(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

type ListItemNode = { type: string; children?: { type: string }[] };

const converters: HTMLConvertersFunction = ({ defaultConverters }) => ({
  ...defaultConverters,
  // Same tags as Payload's default, but bold wraps italic (<strong><em>), as WordPress does.
  text: ({ node }) => {
    let text = escapeHTML(node.text);
    const f = node.format ?? 0;
    if (f & CODE) text = `<code>${text}</code>`;
    if (f & SUB) text = `<sub>${text}</sub>`;
    if (f & SUP) text = `<sup>${text}</sup>`;
    if (f & STRIKE) text = `<span style="text-decoration: line-through;">${text}</span>`;
    if (f & UNDERLINE) text = `<span style="text-decoration: underline;">${text}</span>`;
    if (f & ITALIC) text = `<em>${text}</em>`;
    if (f & BOLD) text = `<strong>${text}</strong>`;
    return text;
  },
  heading: ({ node, nodesToHTML, providedStyleTag }) => {
    const tag = /^h[1-6]$/.test(node.tag) ? node.tag : 'h2';
    const children = nodesToHTML({ nodes: node.children }).join('');
    return `<${tag} class="wp-block-heading"${providedStyleTag}>${children}</${tag}>`;
  },
  // Lexical stores a sub-list as its own list item (<li><ul>…</ul></li>). Rendered as-is
  // that shows an empty bullet, so put the sub-list inside the previous item instead,
  // which is how WordPress (and HTML generally) nests lists.
  list: ({ node, nodesToHTML, providedStyleTag }) => {
    const tag = node.tag === 'ol' ? 'ol' : 'ul';
    const start = tag === 'ol' && node.start && node.start !== 1 ? ` start="${node.start}"` : '';
    const items: string[] = [];
    for (const item of node.children as ListItemNode[]) {
      const kids = item.children ?? [];
      const onlySubList = kids.length > 0 && kids.every((k) => k.type === 'list');
      const inner = nodesToHTML({ nodes: kids as never }).join('');
      if (onlySubList && items.length) {
        items[items.length - 1] = items[items.length - 1].replace(/<\/li>$/, `${inner}</li>`);
      } else {
        items.push(`<li>${inner}</li>`);
      }
    }
    return `<${tag} class="wp-block-list"${start}${providedStyleTag}>${items.join('')}</${tag}>`;
  },
  blocks: {
    htmlEmbed: ({ node }: { node: { fields: { html?: string } } }) => String(node.fields.html ?? ''),
  },
});

export function richTextToHTML(data: SerializedEditorState | null | undefined): string {
  if (!data?.root) return '';
  return convertLexicalToHTML({ data, converters, disableContainer: true });
}
