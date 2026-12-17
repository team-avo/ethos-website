import type { GlobalConfig } from 'payload';
import { revalidateGlobal } from '../hooks/revalidate';

/** Settings for the blog index at /blog/. */
export const Blog: GlobalConfig = {
  slug: 'blog',
  label: 'Blog settings',
  admin: { group: 'Settings' },
  access: { read: () => true },
  hooks: { afterChange: [revalidateGlobal] },
  fields: [{ name: 'title', type: 'text', required: true, defaultValue: 'Ethos Journal' }],
};
