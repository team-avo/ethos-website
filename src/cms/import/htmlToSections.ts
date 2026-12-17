import { JSDOM } from 'jsdom';
import type { SanitizedServerEditorConfig } from '@payloadcms/richtext-lexical';
import type { Page } from '../../payload-types';
import { htmlToRichText } from './htmlToRichText';

const PROSE = new Set(['P', 'H2', 'H3', 'H4', 'UL', 'OL', 'BLOCKQUOTE', 'HR']);

type Sections = Page['sections'];

/** WordPress's "grid-template-columns:auto 30%" -> the nearest photo size. */
function photoSize(style: string | null): 'half' | '40' | '30' {
  const percent = Number(style?.match(/(\d+)%/)?.[1] ?? 50);
  return percent >= 45 ? 'half' : percent >= 35 ? '40' : '30';
}

/**
 * A WordPress page body -> page sections. Text becomes Text sections, split where
 * something else sits in between. Kinds of content it doesn't know yet are returned in
 * `unknown` and left out, so check that list before trusting the result.
 */
export async function htmlToSections(
  html: string,
  editor: SanitizedServerEditorConfig,
  /** Finds or uploads the photo; returns its id in the CMS. */
  photo: (src: string) => Promise<number>,
): Promise<{ sections: Sections; unknown: string[] }> {
  const body = new JSDOM(`<!doctype html><body>${html}</body>`).window.document.body;
  const sections: Sections = [];
  const unknown: string[] = [];
  const richText = (source: string) => htmlToRichText(source, editor) as never;

  /** Shown on the closed section in the editor: its heading, or how the text starts. */
  const nameOf = (source: string) => {
    const part = new JSDOM(source).window.document.body;
    const text = (part.querySelector('h2, h3, h4') ?? part)
      .textContent!.trim()
      .replace(/\s+/g, ' ');
    return text.length > 40 ? `${text.slice(0, 40).replace(/\s\S*$/, '')}...` : text;
  };

  let prose = '';
  const flush = () => {
    if (prose)
      sections.push({ blockType: 'text', blockName: nameOf(prose), text: richText(prose) });
    prose = '';
  };

  for (const el of Array.from(body.children)) {
    if (PROSE.has(el.tagName)) {
      // WordPress left empty paragraphs behind; they only add blank space.
      if (el.textContent?.trim() || el.tagName === 'HR') prose += el.outerHTML;
      continue;
    }
    flush();
    const iframe = el.matches('.wp-block-embed') && el.querySelector('iframe');
    const media = el.matches('.wp-block-media-text') && el.querySelector('figure img');
    if (iframe) {
      sections.push({
        blockType: 'video',
        blockName: iframe.title,
        url: iframe.src,
        title: iframe.title,
        size: 'small',
      });
    } else if (media) {
      const content = el.querySelector('.wp-block-media-text__content')!;
      for (const child of Array.from(content.children)) {
        if (!PROSE.has(child.tagName)) unknown.push(`inside photo and text: ${child.className}`);
      }
      sections.push({
        blockType: 'photoText',
        blockName: nameOf(content.innerHTML),
        photo: await photo(media.getAttribute('src')!),
        photoSide: el.matches('.has-media-on-the-right') ? 'right' : 'left',
        width: el.matches('.alignfull') ? 'full' : 'normal',
        photoSize: photoSize(el.getAttribute('style')),
        text: richText(content.innerHTML),
      });
    } else {
      unknown.push(el.className || el.tagName.toLowerCase());
    }
  }
  flush();
  return { sections, unknown };
}
