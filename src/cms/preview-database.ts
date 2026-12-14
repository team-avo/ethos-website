/*
  Vercel previews all get the same DATABASE_URL. Sharing one database would let a branch
  change the content, and even the tables, of the demo the client is looking at. So every
  branch except the demo's works in a database of its own on that server, created and
  filled on its first build (npm run vercel-build).
*/
const DEMO_BRANCH = 'feat/payload-cms';

/** This branch's own database, or undefined where DATABASE_URL is used as it is. */
export function previewDatabaseName(): string | undefined {
  // Set by next.config.ts in the built website; Vercel's own variables during the build.
  if (process.env.PREVIEW_DATABASE) return process.env.PREVIEW_DATABASE;
  if (process.env.VERCEL_ENV !== 'preview') return undefined;
  const branch = process.env.VERCEL_GIT_COMMIT_REF;
  // Without the branch's name, stop: guessing could touch the demo.
  if (!branch) throw new Error('VERCEL_GIT_COMMIT_REF is missing, so the database is unknown.');
  if (branch === DEMO_BRANCH) return undefined;
  return `preview_${branch.toLowerCase().replace(/[^a-z0-9]+/g, '_')}`.slice(0, 63);
}

export function databaseURL(address = process.env.DATABASE_URL ?? ''): string {
  const name = previewDatabaseName();
  if (!name || !address) return address;
  const url = new URL(address);
  url.pathname = `/${name}`;
  return url.toString();
}
