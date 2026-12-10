import { randomBytes } from 'crypto';
import { JSDOM } from 'jsdom';
import { convertHTMLToLexical } from '@payloadcms/richtext-lexical';
import type { SanitizedServerEditorConfig } from '@payloadcms/richtext-lexical';
import type { SerializedEditorState, SerializedLexicalNode } from '@payloadcms/richtext-lexical/lexical';

/** Top-level elements the editor represents natively. Anything else becomes an HTML embed. */
const NATIVE = new Set(['P', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'UL', 'OL', 'BLOCKQUOTE']);

type Branch = SerializedLexicalNode & { children?: SerializedLexicalNode[] };

/**
 * Line breaks at the very start or end of a paragraph, heading or list item render as
 * nothing in the browser; they come from newlines in the WordPress source. Drop them so
 * editors don't see stray empty lines.
 */
function trimLineBreaks(node: SerializedLexicalNode): void {
  const kids = (node as Branch).children;
  if (!kids) return;
  while (kids.length && kids[kids.length - 1].type === 'linebreak') kids.pop();
  while (kids.length && kids[0].type === 'linebreak') kids.shift();
  kids.forEach(trimLineBreaks);
}

function htmlEmbed(html: string): SerializedLexicalNode {
  return {
    type: 'block',
    version: 2,
    format: '',
    fields: { id: randomBytes(12).toString('hex'), blockName: '', blockType: 'htmlEmbed', html },
  } as unknown as SerializedLexicalNode;
}

/**
 * WordPress HTML -> CMS rich text. Prose (paragraphs, headings, lists) is converted to
 * editable rich text; other top-level elements (tables, figures, custom boxes) are kept
 * verbatim as HTML embed blocks so nothing is lost.
 */
export function htmlToRichText(
  html: string,
  editorConfig: SanitizedServerEditorConfig,
): SerializedEditorState {
  // WordPress/Webflow left thousands of empty id="" attributes; they carry no meaning.
  const clean = html.replace(/\sid=""/g, '');
  const body = new JSDOM(`<!doctype html><body>${clean}</body>`).window.document.body;
  // <a> with no href is a dead WordPress leftover; as rich text it would become a link to
  // the current page. Keep the words, drop the non-link.
  for (const a of Array.from(body.querySelectorAll('a:not([href])'))) a.replaceWith(...a.childNodes);

  const children: SerializedLexicalNode[] = [];
  let prose = '';
  const flush = () => {
    if (!prose.trim()) return;
    const state = convertHTMLToLexical({ editorConfig, html: prose, JSDOM });
    const nodes = state.root.children as SerializedLexicalNode[];
    nodes.forEach(trimLineBreaks);
    children.push(...nodes);
    prose = '';
  };

  for (const node of Array.from(body.childNodes)) {
    if (node.nodeType === 1) {
      const el = node as Element;
      if (NATIVE.has(el.tagName)) {
        prose += el.outerHTML;
      } else {
        flush();
        children.push(htmlEmbed(el.outerHTML));
      }
    } else if (node.nodeType === 3 && node.textContent?.trim()) {
      prose += `<p>${node.textContent.trim()}</p>`;
    }
  }
  flush();

  return {
    root: { type: 'root', format: '', indent: 0, version: 1, direction: 'ltr', children },
  } as unknown as SerializedEditorState;
}
