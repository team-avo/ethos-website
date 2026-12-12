import pg from 'pg';
import { attachDatabasePool } from '@vercel/functions/db-connections';

/**
 * On Vercel, an idle server is paused with its database connections still open. The
 * database closes them in the meantime, and the next request hangs waiting on a dead
 * connection. This pool tells Vercel to keep the server awake until idle connections
 * are closed. On a normal always-on server it isn't used.
 */
class VercelPool extends pg.Pool {
  constructor(options?: pg.PoolConfig) {
    super(options);
    attachDatabasePool(this);
  }
}

const onVercel = Boolean(process.env.VERCEL);

/** node-postgres for the Payload adapter; undefined = the adapter's own copy. */
export const pgDriver = onVercel ? ({ ...pg, Pool: VercelPool } as unknown as typeof pg) : undefined;

export const poolOptions: pg.PoolConfig = {
  connectionString: process.env.DATABASE_URL || '',
  ...(onVercel && {
    idleTimeoutMillis: 5_000,
    // Fail with an error instead of hanging if the database can't be reached.
    connectionTimeoutMillis: 10_000,
  }),
};
