import path from 'path';
import { fileURLToPath } from 'url';
import { buildConfig } from 'payload';
import { postgresAdapter } from '@payloadcms/db-postgres';
import { lexicalEditor } from '@payloadcms/richtext-lexical';
import { s3Storage } from '@payloadcms/storage-s3';
import { seoPlugin } from '@payloadcms/plugin-seo';
import { nodemailerAdapter } from '@payloadcms/email-nodemailer';
import sharp from 'sharp';

import { Users } from './cms/collections/Users';
import { Media } from './cms/collections/Media';
import { Categories, Tags } from './cms/collections/Taxonomies';
import { Pages } from './cms/collections/Pages';
import { Posts } from './cms/collections/Posts';
import { Team } from './cms/collections/Team';
import { Activity } from './cms/collections/Activity';
import { logGlobal, logLogin, withActivityLog } from './cms/hooks/activity';
import { Blog } from './cms/globals/Blog';
import { livePreview } from './cms/preview';
import { generateDescription, generateURL } from './cms/seo';
import { databaseURL } from './cms/preview-database';
import { databaseStorage } from './cms/storage/databaseStorage';

const filename = fileURLToPath(import.meta.url);
const dirname = path.dirname(filename);

const r2Enabled = Boolean(process.env.R2_BUCKET);
const smtpPort = Number(process.env.SMTP_PORT || 587);

/*
  Email (password resets). Sent through SMTP only when SMTP_HOST is set. Without it,
  emails are printed to the server log (development). Never call nodemailerAdapter()
  without settings: it would create a test account on an external service.
*/
const email = process.env.SMTP_HOST
  ? nodemailerAdapter({
      defaultFromAddress: process.env.EMAIL_FROM_ADDRESS || 'no-reply@ethosrecovery.com',
      defaultFromName: process.env.EMAIL_FROM_NAME || 'Ethos Recovery',
      transportOptions: {
        host: process.env.SMTP_HOST,
        port: smtpPort,
        secure: smtpPort === 465,
        auth: process.env.SMTP_USER
          ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
          : undefined,
      },
    })
  : undefined;

/*
  Media files: in Cloudflare R2 (S3-compatible) when the R2 env vars are set, on disk
  otherwise (development). Vercel has no disk to keep them on, so its previews put them
  in their database.
*/
const mediaStorage =
  process.env.VERCEL && !r2Enabled
    ? databaseStorage
    : s3Storage({
        enabled: r2Enabled,
        // Same database columns with and without R2. Otherwise migrations, which are
        // created without it, miss a column and every upload fails once R2 is on.
        alwaysInsertFields: true,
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
      });

export default buildConfig({
  admin: {
    user: Users.slug,
    importMap: { baseDir: path.resolve(dirname) },
    meta: { titleSuffix: ' | Ethos Recovery CMS' },
    // A menu and a first screen laid out like WordPress's (src/cms/admin).
    components: { Nav: '@/cms/admin/Nav#Nav' },
    dashboard: {
      widgets: [
        { slug: 'welcome', label: 'Welcome', Component: '@/cms/admin/Dashboard#Welcome' },
        { slug: 'glance', label: 'At a Glance', Component: '@/cms/admin/Dashboard#AtAGlance' },
        { slug: 'drafts', label: 'Drafts in progress', Component: '@/cms/admin/Dashboard#Drafts' },
        {
          slug: 'activity',
          label: 'Recent activity',
          Component: '@/cms/admin/Dashboard#RecentActivity',
        },
      ],
      defaultLayout: ({ req }) => [
        { widgetSlug: 'welcome', width: 'full' },
        { widgetSlug: 'glance', width: 'medium' },
        { widgetSlug: 'drafts', width: 'medium' },
        // The log is for admins only.
        ...(req.user?.role === 'admin' ? [{ widgetSlug: 'activity', width: 'full' } as const] : []),
        { widgetSlug: 'collections', width: 'full' },
      ],
    },
    // Draft preview of pages, posts and team profiles beside the editor (src/cms/preview.ts).
    livePreview,
  },
  // Public address of this site, e.g. https://www.ethosrecovery.com. Links in emails
  // (password resets) are built from it; without it Payload won't trust the request's
  // Host header for those links, by design.
  serverURL: process.env.PAYLOAD_SERVER_URL || '',
  email,
  // In WordPress's menu order (see cms/admin/Nav.tsx). Each records its changes in the
  // activity log.
  collections: [
    ...[Posts, Categories, Tags, Media, Pages, Team].map(withActivityLog),
    withActivityLog({ ...Users, hooks: { ...Users.hooks, afterLogin: [logLogin] } }),
    Activity,
  ],
  globals: [
    {
      ...Blog,
      hooks: { ...Blog.hooks, afterChange: [...(Blog.hooks?.afterChange ?? []), logGlobal] },
    },
  ],
  editor: lexicalEditor(),
  secret: process.env.PAYLOAD_SECRET || '',
  graphQL: { disable: true },
  typescript: { outputFile: path.resolve(dirname, 'payload-types.ts') },
  db: postgresAdapter({
    pool: { connectionString: databaseURL() },
    // Local development syncs the schema automatically; production applies the
    // committed migrations in src/cms/migrations instead.
    migrationDir: path.resolve(dirname, 'cms/migrations'),
  }),
  sharp,
  plugins: [
    seoPlugin({
      collections: ['pages', 'posts', 'team'],
      uploadsCollection: 'media',
      generateTitle: ({ doc }) => `${doc?.title ?? doc?.name ?? ''} | Ethos Recovery`,
      generateDescription,
      generateURL,
    }),
    mediaStorage,
  ],
});
