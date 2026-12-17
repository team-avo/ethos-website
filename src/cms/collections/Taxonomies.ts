import type { CollectionConfig } from 'payload';
import { adminOnly } from '../access';
import { revalidateOnChange, revalidateOnDelete } from '../hooks/revalidate';
import { slugField } from '../fields/slug';

/** Blog categories: /post/category/<slug>/ */
export const Categories: CollectionConfig = {
  slug: 'categories',
  admin: { useAsTitle: 'title', group: 'Posts' },
  access: { read: () => true, delete: adminOnly },
  hooks: { afterChange: [revalidateOnChange], afterDelete: [revalidateOnDelete] },
  fields: [
    { name: 'title', type: 'text', required: true },
    {
      name: 'intro',
      type: 'richText',
      admin: { description: 'Text under the heading on the category page.' },
    },
    slugField(),
  ],
};

/** Blog tags: /post/tag/<slug>/ (noindex, same as the live site). */
export const Tags: CollectionConfig = {
  slug: 'tags',
  admin: { useAsTitle: 'title', group: 'Posts' },
  access: { read: () => true, delete: adminOnly },
  hooks: { afterChange: [revalidateOnChange], afterDelete: [revalidateOnDelete] },
  fields: [{ name: 'title', type: 'text', required: true }, slugField()],
};
