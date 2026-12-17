import type { CollectionConfig } from 'payload';
import { adminOnly } from '../access';

/**
 * Who changed what, and when. Written only by the hooks in hooks/activity.ts; nobody can
 * add, edit or delete a line by hand, so it stays a true record.
 */
export const Activity: CollectionConfig = {
  slug: 'activity',
  labels: { singular: 'Activity', plural: 'Activity log' },
  admin: {
    group: 'Settings',
    useAsTitle: 'itemTitle',
    defaultColumns: ['updatedAt', 'who', 'action', 'area', 'itemTitle', 'changes'],
    listSearchableFields: ['who', 'itemTitle', 'changes'],
    description: 'Every change made in the CMS: who did it, to what, and when. Newest first.',
    pagination: { defaultLimit: 50 },
    hidden: ({ user }) => user?.role !== 'admin',
  },
  access: {
    read: adminOnly,
    create: () => false,
    update: () => false,
    delete: () => false,
  },
  defaultSort: '-updatedAt',
  timestamps: true,
  fields: [
    {
      // Payload's own timestamp, renamed for the list.
      name: 'updatedAt',
      type: 'date',
      label: 'When',
      admin: { readOnly: true, date: { displayFormat: 'MMM d, yyyy, h:mm a' } },
    },
    { name: 'who', type: 'text', label: 'Who', admin: { readOnly: true } },
    {
      name: 'action',
      type: 'select',
      label: 'Did',
      required: true,
      admin: { readOnly: true },
      options: [
        { label: 'Created', value: 'created' },
        { label: 'Edited', value: 'edited' },
        { label: 'Edited the draft', value: 'editedDraft' },
        { label: 'Published', value: 'published' },
        { label: 'Unpublished', value: 'unpublished' },
        { label: 'Deleted', value: 'deleted' },
        { label: 'Uploaded', value: 'uploaded' },
        { label: 'Logged in', value: 'loggedIn' },
      ],
    },
    { name: 'area', type: 'text', label: 'Kind', admin: { readOnly: true } },
    { name: 'itemTitle', type: 'text', label: 'Item', admin: { readOnly: true } },
    {
      name: 'changes',
      type: 'text',
      label: 'What changed',
      admin: { readOnly: true },
    },
    {
      name: 'item',
      type: 'relationship',
      label: 'Open the item',
      relationTo: ['pages', 'posts', 'team', 'media', 'categories', 'tags', 'users'],
      admin: { readOnly: true },
    },
    {
      name: 'user',
      type: 'relationship',
      relationTo: 'users',
      admin: { readOnly: true, position: 'sidebar' },
    },
  ],
};
