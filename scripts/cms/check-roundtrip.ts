/**
 * Dry run, writes nothing: converts every post body WordPress HTML -> CMS rich text
 * -> HTML (the way the site will render it) and compares the result with the original.
 *
 *   npx payload run scripts/cms/check-roundtrip.ts --use-swc
 *
 * Compared: element structure, text, link targets/new-tab, image src/alt, list numbering.
 * Ignored (no visual effect, see src/lib/richtext-html.ts): empty id="", Gutenberg block
 * classes on headings/lists/list items, rel on links. Link title tooltips are reported.
 */
import { readFileSync } from 'fs';
import { JSDOM } from 'jsdom';
import { getPayload, type Field } from 'payload';
import config from '@payload-config';
import { editorConfigFactory } from '@payloadcms/richtext-lexical';
import type { RichTextField } from 'payload';
import { htmlToRichText } from '../../src/cms/import/htmlToRichText';
import { richTextToHTML } from '../../src/lib/richtext-html';

const IGNORED_CLASS_TAGS = new Set(['H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'UL', 'OL', 'LI', 'P']);

function findField(fields: Field[], name: string): Field | undefined {
  for (const f of fields) {
    if ('name' in f && f.name === name) return f;
    const nested = 'fields' in f ? f.fields : 'tabs' in f ? f.tabs.flatMap((t) => t.fields) : [];
    const hit = nested.length ? findField(nested as Field[], name) : undefined;
    if (hit) return hit;
  }
}

function canon(html: string, titles: string[]): string[] {
  const out: string[] = [];
  const walk = (n: Node) => {
    if (n.nodeType === 3) {
      const t = (n.textContent ?? '').replace(/\s+/g, ' ');
      if (t.trim()) out.push(`#${t.trim()}`);
      return;
    }
    if (n.nodeType !== 1) return;
    const el = n as Element;
    // A <br> as the first/last thing in a block renders as nothing.
    if (el.tagName === 'BR' && el.parentElement && /^(P|H[1-6]|LI)$/.test(el.parentElement.tagName)) {
      const meaningful = Array.from(el.parentElement.childNodes).filter(
        (c) => c.nodeType === 1 || (c.textContent ?? '').trim(),
      );
      if (meaningful[0] === el || meaningful[meaningful.length - 1] === el) return;
    }
    const attrs: string[] = [];
    for (const a of Array.from(el.attributes)) {
      if (a.name === 'id' && !a.value) continue;
      if (a.name === 'rel') continue;
      if (a.name === 'class' && IGNORED_CLASS_TAGS.has(el.tagName)) continue;
      if (a.name === 'title' && el.tagName === 'A') {
        titles.push(a.value);
        continue;
      }
      attrs.push(`${a.name}=${a.value}`);
    }
    out.push(`<${el.tagName.toLowerCase()} ${attrs.sort().join(' ')}>`);
    el.childNodes.forEach(walk);
    out.push(`</${el.tagName.toLowerCase()}>`);
  };
  new JSDOM(`<!doctype html><body>${html}</body>`).window.document.body.childNodes.forEach(walk);
  return out;
}

const payload = await getPayload({ config });
const posts = payload.config.collections.find((c) => c.slug === 'posts')!;
const field = findField(posts.fields, 'content') as RichTextField;
const editorConfig = editorConfigFactory.fromField({ field });

const full = JSON.parse(readFileSync('src/content/posts-full.json', 'utf8')) as Record<
  string,
  { html: string }
>;
let same = 0;
const lostTitles: string[] = [];
const diffs: { slug: string; a: string; b: string }[] = [];
for (const [slug, post] of Object.entries(full)) {
  const rendered = richTextToHTML(htmlToRichText(post.html, editorConfig));
  const a = canon(post.html, lostTitles);
  const b = canon(rendered, []);
  if (a.join('\n') === b.join('\n')) {
    same++;
    continue;
  }
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  diffs.push({ slug, a: a.slice(i, i + 4).join(' '), b: b.slice(i, i + 4).join(' ') });
}
console.log(`posts: ${Object.keys(full).length} | identical structure+text: ${same} | different: ${diffs.length}`);
console.log(`link title tooltips that won't carry over: ${lostTitles.length}`);
for (const d of diffs.slice(0, 12)) {
  console.log(`\n--- ${d.slug}\n  original: ${d.a.slice(0, 300)}\n  cms:      ${d.b.slice(0, 300)}`);
}
process.exit(0);
