import { cloudStoragePlugin } from '@payloadcms/plugin-cloud-storage';
import type { Adapter } from '@payloadcms/plugin-cloud-storage/types';
import type { PayloadRequest, Plugin } from 'payload';
import type { Pool } from 'pg';

/*
  Keeps uploaded photos in the database. Only for Vercel previews without R2, where
  files written to disk are lost. Fine for trying things out, not for a real site.
  The table is made by scripts/cms/create-preview-database.mjs.
*/
const pool = (req: PayloadRequest) => (req.payload.db as unknown as { pool: Pool }).pool;

const adapter: Adapter = () => ({
  name: 'database',
  handleUpload: async ({ file, req }) => {
    await pool(req).query(
      'insert into preview_files values ($1, $2, $3) on conflict (name) do update set type = $2, data = $3',
      [file.filename, file.mimeType, file.buffer],
    );
  },
  handleDelete: async ({ filename, req }) => {
    await pool(req).query('delete from preview_files where name = $1', [filename]);
  },
  staticHandler: async (req, { params }) => {
    const { rows } = await pool(req).query('select type, data from preview_files where name = $1', [
      params.filename,
    ]);
    if (!rows[0]) return new Response('Not found', { status: 404 });
    return new Response(new Uint8Array(rows[0].data), {
      headers: {
        'Content-Type': rows[0].type,
        'Cache-Control': 'public, max-age=3600',
        'Content-Security-Policy': "script-src 'none'",
        'X-Content-Type-Options': 'nosniff',
      },
    });
  },
});

export const databaseStorage: Plugin = cloudStoragePlugin({
  alwaysInsertFields: true,
  collections: { media: { adapter, disableLocalStorage: true } },
});
