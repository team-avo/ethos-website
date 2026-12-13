import type { CollectionConfig } from 'payload';
import { adminOnly } from '../access';

/**
 * Images and files uploaded in the CMS. Stored in Cloudflare R2 when the R2 env vars
 * are set (see payload.config.ts), on local disk otherwise (development).
 * Existing WordPress images keep living in public/images/wp so old URLs keep working.
 */
export const Media: CollectionConfig = {
  slug: 'media',
  admin: { group: 'Content' },
  access: { read: () => true, delete: adminOnly },
  fields: [
    {
      name: 'alt',
      type: 'text',
      required: true,
      admin: { description: 'Describe the image for screen readers and Google.' },
    },
  ],
  upload: {
    mimeTypes: ['image/*', 'application/pdf'],
    // Widths for responsive srcset; originals are kept too.
    imageSizes: [
      { name: 'small', width: 400 },
      { name: 'medium', width: 768 },
      { name: 'large', width: 1200 },
      { name: 'xlarge', width: 1920 },
    ],
    formatOptions: { format: 'webp', options: { quality: 82 } },
  },
};
