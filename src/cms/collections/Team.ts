import type { CollectionConfig } from 'payload';
import { revalidateOnChange, revalidateOnDelete } from '../hooks/revalidate';
import { adminOnly, publishedOrLoggedIn } from '../access';
import { previewURL } from '../preview';
import { slugField } from '../fields/slug';
import { legacyCssField, legacyGroup, legacyImageField } from '../fields/legacy';

/** Team profiles: /team/<slug>/, and the cards on /meet-our-team/. */
export const Team: CollectionConfig = {
  slug: 'team',
  labels: { singular: 'Team member', plural: 'Team' },
  admin: {
    useAsTitle: 'name',
    group: 'Team',
    defaultColumns: ['name', 'role', 'order', '_status'],
    preview: (doc, { req }) => previewURL('team', doc.slug, req),
  },
  access: { read: publishedOrLoggedIn, delete: adminOnly },
  hooks: { afterChange: [revalidateOnChange], afterDelete: [revalidateOnDelete] },
  // The second field also sorts a document's versions. Without it, restoring an old version
  // left Publish greyed out, because Payload gives the restored copy its original date.
  defaultSort: ['order', '-updatedAt'],
  versions: { maxPerDoc: 20, drafts: { autosave: { interval: 1500 } } },
  fields: [
    { name: 'name', type: 'text', required: true },
    {
      name: 'credentials',
      type: 'text',
      admin: { description: 'Shown after the name, e.g. ", CADC-III, CCMI-M".' },
    },
    { name: 'role', type: 'text' },
    {
      name: 'summary',
      type: 'textarea',
      admin: { description: 'A sentence or two, shown under the name on Meet Our Team.' },
    },
    { name: 'photo', type: 'upload', relationTo: 'media' },
    { name: 'bio', type: 'richText' },
    slugField('name'),
    {
      name: 'order',
      type: 'number',
      admin: { position: 'sidebar', description: 'Lower numbers are shown first.' },
    },
    legacyGroup([
      legacyImageField('legacyPhoto', 'Imported photo'),
      legacyCssField,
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
