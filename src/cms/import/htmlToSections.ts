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
  photo: (src: string, alt?: string | null) => Promise<number>,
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
        photo: await photo(media.getAttribute('src')!, media.getAttribute('alt')),
        photoSide: el.matches('.has-media-on-the-right') ? 'right' : 'left',
        width: el.matches('.alignfull') ? 'full' : 'normal',
        photoSize: photoSize(el.getAttribute('style')),
        text: richText(content.innerHTML),
      });
    } else if (
      el.matches('.wp-block-details') ||
      (el.matches('.wp-block-group') && el.querySelector(':scope > details'))
    ) {
      // Collapsible questions: <details><summary>Question</summary>answer</details>
      const items = el.matches('details')
        ? [el]
        : Array.from(el.querySelectorAll(':scope > details'));
      const rest = Array.from(el.children).filter((c) => !items.includes(c));
      if (rest.length)
        unknown.push(`beside questions: ${rest.map((c) => c.className || c.tagName).join(', ')}`);
      sections.push({
        blockType: 'questions',
        blockName: items[0].querySelector('summary')!.textContent!.trim(),
        items: items.map((item) => {
          const answer = item.cloneNode(true) as Element;
          answer.querySelector('summary')!.remove();
          const inner = answer.querySelector(':scope > .wp-block-group') ?? answer;
          return {
            question: item.querySelector('summary')!.textContent!.trim(),
            answer: richText(inner.innerHTML),
          };
        }),
      });
    } else if (el.matches('figure.wp-block-image') && el.querySelector('img')) {
      const img = el.querySelector('img')!;
      sections.push({
        blockType: 'photo',
        blockName: img.getAttribute('src')!.split('/').pop(),
        photo: await photo(img.getAttribute('src')!, img.getAttribute('alt')),
        caption: el.querySelector('figcaption')?.textContent?.trim() || undefined,
        align: el.matches('.aligncenter') ? 'center' : 'left',
      });
    } else if (el.matches('.lm-download')) {
      // The live site's download box: heading, text, buttons, small print.
      const small = el.querySelector(':scope > p.text-sm');
      const text = Array.from(el.children)
        .filter((c) => PROSE.has(c.tagName) && c.tagName !== 'H2' && c !== small)
        .map((c) => c.outerHTML)
        .join('');
      sections.push({
        blockType: 'box',
        blockName: el.querySelector('h2')!.textContent!.trim(),
        heading: el.querySelector('h2')!.textContent!.trim(),
        text: text ? richText(text) : undefined,
        buttons: Array.from(el.querySelectorAll('a')).map((a) => ({
          label: a.textContent!.trim(),
          url: a.getAttribute('href')!,
          style: a.matches('.bg-highlight') ? ('filled' as const) : ('outline' as const),
        })),
        smallPrint: small?.textContent?.trim() || undefined,
      });
    } else if (el.matches('figure.wp-block-gallery')) {
      const columns = Number(el.className.match(/columns-(\d)/)?.[1] ?? 3);
      const photos: number[] = [];
      for (const img of Array.from(el.querySelectorAll('img'))) {
        photos.push(await photo(img.getAttribute('src')!, img.getAttribute('alt')));
      }
      sections.push({
        blockType: 'gallery',
        blockName: `${photos.length} photos`,
        photos,
        columns: Math.min(5, Math.max(2, columns)),
        width: el.matches('.alignfull') ? 'full' : 'normal',
        shape: /aspect-ratio:\s*4\/3/.test(el.querySelector('img')?.getAttribute('style') ?? '')
          ? 'landscape'
          : /aspect-ratio:\s*1(\/1)?\b/.test(el.querySelector('img')?.getAttribute('style') ?? '')
            ? 'square'
            : 'original',
        zoom: !!el.querySelector('.wp-lightbox-container'),
      });
    } else if (el.matches('.wp-block-query') && el.querySelector('.team_member')) {
      sections.push({ blockType: 'teamList', blockName: 'Team members' });
    } else if (el.matches('.wp-block-buttons')) {
      sections.push({
        blockType: 'buttons',
        blockName: 'Buttons',
        buttons: Array.from(el.querySelectorAll('a')).map((a) => ({
          label: a.textContent!.trim(),
          url: a.getAttribute('href')!,
          style: 'outline' as const,
        })),
      });
    } else if (el.matches('.wp-block-spacer')) {
      const px = Number(el.getAttribute('style')?.match(/height:\s*(\d+)px/)?.[1] ?? 64);
      sections.push({
        blockType: 'space',
        blockName: 'Blank space',
        height: px < 48 ? '32' : px < 82 ? '64' : '100',
      });
    } else if (el.tagName === 'SCRIPT') {
      // The tracking script the site now adds itself.
    } else {
      unknown.push(el.className || el.tagName.toLowerCase());
    }
  }
  flush();
  return { sections, unknown };
}
