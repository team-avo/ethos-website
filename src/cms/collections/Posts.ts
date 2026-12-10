import type { CollectionConfig } from 'payload';
import { publishedOrLoggedIn } from '../access';
import { slugField } from '../fields/slug';
import { legacyCssField, legacyGroup, legacyImageField } from '../fields/legacy';

/** Blog articles: /post/<slug>/ */
export const Posts: CollectionConfig = {
  slug: 'posts',
  admin: {
    useAsTitle: 'title',
    group: 'Blog',
    defaultColumns: ['title', 'publishedAt', '_status', 'updatedAt'],
    listSearchableFields: ['title', 'slug'],
  },
  access: { read: publishedOrLoggedIn },
  defaultSort: '-publishedAt',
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
            { name: 'content', type: 'richText', required: true },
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
      name: 'categories',
      type: 'relationship',
      relationTo: 'categories',
      hasMany: true,
      admin: { position: 'sidebar' },
    },
    {
      name: 'tags',
      type: 'relationship',
      relationTo: 'tags',
      hasMany: true,
      admin: { position: 'sidebar' },
    },
    legacyGroup([legacyImageField('legacyHero', 'Imported hero image'), legacyCssField]),
  ],
};
