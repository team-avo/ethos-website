import path from 'path';
import { fileURLToPath } from 'url';
import { buildConfig } from 'payload';
import { postgresAdapter } from '@payloadcms/db-postgres';
import { lexicalEditor } from '@payloadcms/richtext-lexical';
import { s3Storage } from '@payloadcms/storage-s3';
import { seoPlugin } from '@payloadcms/plugin-seo';
import sharp from 'sharp';

import { Users } from './cms/collections/Users';
import { Media } from './cms/collections/Media';
import { Categories, Tags } from './cms/collections/Taxonomies';
import { Posts } from './cms/collections/Posts';
import { Team } from './cms/collections/Team';
import { Blog } from './cms/globals/Blog';

const filename = fileURLToPath(import.meta.url);
const dirname = path.dirname(filename);

const r2Enabled = Boolean(process.env.R2_BUCKET);

export default buildConfig({
  admin: {
    user: Users.slug,
    importMap: { baseDir: path.resolve(dirname) },
    meta: { titleSuffix: ' | Ethos Recovery CMS' },
  },
  collections: [Posts, Categories, Tags, Team, Media, Users],
  globals: [Blog],
  editor: lexicalEditor(),
  secret: process.env.PAYLOAD_SECRET || '',
  graphQL: { disable: true },
  typescript: { outputFile: path.resolve(dirname, 'payload-types.ts') },
  db: postgresAdapter({
    pool: { connectionString: process.env.DATABASE_URL || '' },
    // Local development syncs the schema automatically; production applies the
    // committed migrations in src/cms/migrations instead.
    migrationDir: path.resolve(dirname, 'cms/migrations'),
  }),
  sharp,
  plugins: [
    seoPlugin({
      collections: ['posts', 'team'],
      uploadsCollection: 'media',
      generateTitle: ({ doc }) => `${doc?.title ?? doc?.name ?? ''} | Ethos Recovery`,
      generateDescription: ({ doc }) => doc?.excerpt ?? '',
    }),
    // Media files in Cloudflare R2 (S3-compatible). Off unless the R2 env vars are set,
    // so local development stores uploads on disk.
    s3Storage({
      enabled: r2Enabled,
      collections: { media: true },
      bucket: process.env.R2_BUCKET || '',
      config: {
        endpoint: process.env.R2_ENDPOINT || '',
        region: 'auto',
        forcePathStyle: true,
        credentials: {
          accessKeyId: process.env.R2_ACCESS_KEY_ID || '',
          secretAccessKey: process.env.R2_SECRET_ACCESS_KEY || '',
        },
      },
    }),
  ],
});
