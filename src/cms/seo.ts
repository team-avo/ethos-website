import type { GenerateDescription, GenerateURL } from '@payloadcms/plugin-seo/types';
import { PATHS } from './preview';

const MAX = 150;

type Node = { text?: string; children?: Node[] };
const textOf = (node?: Node): string => node?.text ?? (node?.children ?? []).map(textOf).join(' ');

/** "Auto-generate" next to the SEO description: the excerpt, or how a page's text starts. */
export const generateDescription: GenerateDescription = ({ doc }) => {
  if (doc?.excerpt) return doc.excerpt;
  const sections: { text?: { root?: Node } }[] = doc?.sections ?? [];
  const text = sections
    .map((s) => textOf(s.text?.root))
    .join(' ')
    .replace(/\s+/g, ' ')
    .trim();
  // Nothing to build it from: keep what is there.
  if (!text) return doc?.meta?.description ?? '';
  return text.length > MAX ? `${text.slice(0, MAX - 2).replace(/\s\S*$/, '')}...` : text;
};

/** The address shown in the search result preview. */
export const generateURL: GenerateURL = ({ doc, collectionSlug }) =>
  `https://www.ethosrecovery.com${(collectionSlug && doc?.slug && PATHS[collectionSlug]?.(doc.slug)) || '/'}`;
