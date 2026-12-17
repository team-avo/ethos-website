// First step of `npm run vercel-build`: this branch's own database (see
// src/cms/preview-database.ts), with a table for uploaded photos (databaseStorage.ts).
import pg from 'pg';
import { databaseURL, previewDatabaseName } from '../../src/cms/preview-database.ts';

const address = process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL;
// Without one, pg would quietly use whatever Postgres runs on this computer.
if (!address) throw new Error('DATABASE_URL is missing.');

async function run(connectionString, work) {
  const client = new pg.Client({ connectionString });
  await client.connect();
  try {
    await work(client);
  } finally {
    await client.end();
  }
}

const name = previewDatabaseName();
if (name) {
  await run(address, async (client) => {
    const { rowCount } = await client.query('select 1 from pg_database where datname = $1', [name]);
    // The name only has a-z, 0-9 and _.
    if (!rowCount) await client.query(`create database "${name}"`);
    console.log(`Database ${name}: ${rowCount ? 'exists' : 'created'}.`);
  });
} else {
  console.log('Using the shared database.');
}

if (!process.env.R2_BUCKET) {
  await run(databaseURL(address), (client) =>
    client.query(
      'create table if not exists preview_files (name text primary key, type text not null, data bytea not null)',
    ),
  );
}
