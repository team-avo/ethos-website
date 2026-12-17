import type { Block } from 'payload';
import { BlocksFeature, lexicalEditor } from '@payloadcms/richtext-lexical';
import { TripleClickFeature } from './editor/tripleClick';

/**
 * Raw HTML inside an article, for the few pieces of imported WordPress content the
 * editor can't express (tables, image figures, custom callout boxes). Rendered as-is.
 */
export const HtmlEmbedBlock: Block = {
  slug: 'htmlEmbed',
  labels: { singular: 'HTML embed', plural: 'HTML embeds' },
  fields: [
    {
      name: 'html',
      type: 'code',
      required: true,
      admin: {
        language: 'html',
        description: 'Advanced: raw HTML, shown exactly as written.',
      },
    },
  ],
};

/** The article editor: Payload's default tools plus the HTML embed block. */
export const articleEditor = lexicalEditor({
  features: ({ defaultFeatures }) => [
    ...defaultFeatures,
    BlocksFeature({ blocks: [HtmlEmbedBlock] }),
    TripleClickFeature(),
  ],
});
