import type { CollectionConfig } from 'payload';
import { slugField } from '../fields/slug';

/** Blog categories: /post/category/<slug>/ */
export const Categories: CollectionConfig = {
  slug: 'categories',
  admin: { useAsTitle: 'title', group: 'Blog' },
  access: { read: () => true },
  fields: [{ name: 'title', type: 'text', required: true }, slugField()],
};

/** Blog tags: /post/tag/<slug>/ (noindex, same as the live site). */
export const Tags: CollectionConfig = {
  slug: 'tags',
  admin: { useAsTitle: 'title', group: 'Blog' },
  access: { read: () => true },
  fields: [{ name: 'title', type: 'text', required: true }, slugField()],
};
