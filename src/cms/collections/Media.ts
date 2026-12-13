import type { CollectionConfig } from 'payload';
import { adminOnly } from '../access';

const webp = { format: 'webp', options: { quality: 82 } } as const;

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
    // Widths for responsive srcset. `formatOptions` below only covers the full-size image.
    imageSizes: [
      { name: 'small', width: 400, formatOptions: webp },
      { name: 'medium', width: 768, formatOptions: webp },
      { name: 'large', width: 1200, formatOptions: webp },
      { name: 'xlarge', width: 1920, formatOptions: webp },
    ],
    formatOptions: webp,
    // Photos straight from a camera are far larger than any screen needs.
    resizeOptions: { width: 2560, withoutEnlargement: true },
  },
};
