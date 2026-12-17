import type { CollectionConfig } from 'payload';
import { revalidateOnChange, revalidateOnDelete } from '../hooks/revalidate';
import { adminOnly, publishedOrLoggedIn } from '../access';
import { previewURL } from '../preview';
import { slugField } from '../fields/slug';
import { legacyCssField, legacyGroup, legacyImageField } from '../fields/legacy';
import { articleEditor } from '../richtext';

/** Blog articles: /post/<slug>/ */
export const Posts: CollectionConfig = {
  slug: 'posts',
  admin: {
    useAsTitle: 'title',
    group: 'Posts',
    defaultColumns: ['title', 'publishedAt', '_status', 'updatedAt'],
    listSearchableFields: ['title', 'slug'],
    preview: (doc, { req }) => previewURL('posts', doc.slug, req),
  },
  access: { read: publishedOrLoggedIn, delete: adminOnly },
  hooks: { afterChange: [revalidateOnChange], afterDelete: [revalidateOnDelete] },
  // The second field also sorts a document's versions. Without it, restoring an old version
  // left Publish greyed out, because Payload gives the restored copy its original date.
  defaultSort: ['-publishedAt', '-updatedAt'],
  versions: {
    maxPerDoc: 30,
    drafts: { autosave: { interval: 1500 }, schedulePublish: true },
  },
  fields: [
    { name: 'title', type: 'text', required: true },
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Content',
          fields: [
            {
              name: 'heroImage',
              type: 'upload',
              relationTo: 'media',
              admin: { description: 'Large photo at the top of the article.' },
            },
            { name: 'content', type: 'richText', required: true, editor: articleEditor },
          ],
        },
        {
          label: 'Listing',
          fields: [
            {
              name: 'excerpt',
              type: 'textarea',
              admin: { description: 'Short summary shown on blog cards.' },
            },
            {
              name: 'relatedSidebar',
              type: 'relationship',
              relationTo: 'posts',
              hasMany: true,
              label: 'Related articles (sidebar)',
            },
            {
              name: 'relatedGrid',
              type: 'relationship',
              relationTo: 'posts',
              hasMany: true,
              label: 'Related articles (below the article)',
            },
          ],
        },
      ],
    },
    slugField(),
    {
      name: 'publishedAt',
      type: 'date',
      required: true,
      label: 'Date shown on the article',
      defaultValue: () => new Date().toISOString(),
      admin: { position: 'sidebar', date: { pickerAppearance: 'dayOnly' } },
    },
    {
      name: 'category',
      type: 'relationship',
      relationTo: 'categories',
      required: true,
      admin: { position: 'sidebar', description: 'Shown on the blog card.' },
    },
    {
      name: 'tags',
      type: 'relationship',
      relationTo: 'tags',
      hasMany: true,
      admin: { position: 'sidebar' },
    },
    legacyGroup([
      legacyImageField('legacyHero', 'Imported hero image'),
      {
        name: 'legacyCardImage',
        type: 'text',
        admin: { description: 'Card thumbnail from WordPress, when it differs from the hero.' },
      },
      legacyCssField,
      {
        name: 'plainTitle',
        type: 'text',
        admin: { description: 'Title with straight quotes, used in Related Posts.' },
      },
      {
        name: 'legacyHead',
        type: 'json',
        label: 'Imported page head',
        admin: {
          description:
            'Social-share and structured data from WordPress. The SEO title and description fields below take priority.',
        },
      },
    ]),
  ],
};
