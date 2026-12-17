import type { CollectionConfig } from 'payload';
import { revalidateOnChange, revalidateOnDelete } from '../hooks/revalidate';
import { adminOnly, publishedOrLoggedIn } from '../access';
import { previewURL } from '../preview';
import { toSlug } from '../fields/slug';
import { legacyGroup } from '../fields/legacy';
import { pageBlocks } from '../blocks';
import { isCodedPage, isRedirected } from '../../data/coded-pages';

/** "/Programs/Our Approach/" -> "programs/our-approach" */
const toAddress = (input: string) => input.split('/').map(toSlug).filter(Boolean).join('/');

/** Pages built from sections (src/cms/blocks): /<address>/ */
export const Pages: CollectionConfig = {
  slug: 'pages',
  admin: {
    useAsTitle: 'title',
    group: 'Pages',
    defaultColumns: ['title', 'slug', '_status', 'updatedAt'],
    listSearchableFields: ['title', 'slug'],
    preview: (doc, { req }) => previewURL('pages', doc.slug, req),
  },
  access: { read: publishedOrLoggedIn, delete: adminOnly },
  hooks: { afterChange: [revalidateOnChange], afterDelete: [revalidateOnDelete] },
  // The second field also sorts a document's versions. Without it, restoring an old version
  // left Publish greyed out, because Payload gives the restored copy its original date.
  defaultSort: ['title', '-updatedAt'],
  versions: {
    maxPerDoc: 30,
    drafts: { autosave: { interval: 1500 }, schedulePublish: true },
  },
  fields: [
    { name: 'title', type: 'text', required: true },
    {
      name: 'sections',
      type: 'blocks',
      required: true,
      labels: { singular: 'Section', plural: 'Sections' },
      blocks: pageBlocks,
      admin: {
        initCollapsed: true,
        description: 'The page from top to bottom. Open a section to edit it, drag to reorder.',
      },
    },
    {
      name: 'slug',
      type: 'text',
      label: 'Page address',
      required: true,
      unique: true,
      index: true,
      validate: (value: unknown) => {
        if (typeof value !== 'string' || !value) return 'Every page needs an address.';
        if (isCodedPage(value)) return 'This address belongs to another page of the website.';
        if (isRedirected(value)) return 'This old address forwards to another page.';
        return true;
      },
      hooks: {
        beforeValidate: [
          ({ value, data }) => {
            const source = typeof value === 'string' && value.trim() ? value : data?.title;
            return typeof source === 'string' ? toAddress(source) : value;
          },
        ],
      },
      admin: {
        position: 'sidebar',
        description:
          'What comes after the site\'s name, e.g. "our-approach". Filled in from the title if left empty. Changing it on a published page breaks existing links.',
      },
    },
    {
      name: 'featuredPhoto',
      type: 'upload',
      relationTo: 'media',
      label: 'Featured photo',
      filterOptions: { mimeType: { contains: 'image' } },
      admin: {
        position: 'sidebar',
        description:
          "Optional. Shown wide under the page title, like WordPress's featured image. Not shown when the page starts with a Banner.",
      },
    },
    legacyGroup([
      {
        name: 'legacyHead',
        type: 'json',
        label: 'Imported page head',
        admin: {
          description:
            'Social-share and structured data from WordPress. The SEO title and description take priority.',
        },
      },
    ]),
  ],
};
