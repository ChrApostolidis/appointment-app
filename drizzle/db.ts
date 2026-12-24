import { AsyncLocalStorage } from 'node:async_hooks';
import { neon } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-http';
import { drizzle as drizzlePg } from 'drizzle-orm/node-postgres';
import { Pool, type PoolClient } from 'pg';
import type { Database } from './schema';
import * as schema from './schema';

type Db = ReturnType<typeof drizzle<Database>>;

function isNeonUrl(url: string) {
  const host = URL.parse(url)?.hostname.toLowerCase() ?? '';
  return host === 'neon.tech' || host.endsWith('.neon.tech');
}

function createPool(connectionString: string) {
  const pool = new Pool({ connectionString });
  // Without listeners, a dropped connection would crash the server. The pool
  // replaces the connection, and a query that was running still rejects.
  const logError = (err: Error) => console.error('Postgres connection error:', err.message);
  pool.on('error', logError);
  pool.on('connect', (client) => client.on('error', logError));

  // Queries are built on the pool, and each could get a different connection.
  // While a batch runs, its own queries (and only those) go to its client.
  const batchClient = new AsyncLocalStorage<PoolClient>();
  const poolQuery = pool.query.bind(pool);
  pool.query = ((...args: Parameters<typeof poolQuery>) => {
    const client = batchClient.getStore();
    return client ? client.query(...args) : poolQuery(...args);
  }) as typeof pool.query;

  return { pool, batchClient };
}

// Kept on globalThis so hot reload reuses the pool instead of leaking one.
const globalForDb = globalThis as unknown as { pgPool?: ReturnType<typeof createPool> };

// Any Postgres that isn't Neon, over TCP. neon-http can only reach Neon.
function createPgDb(url: string) {
  const { pool, batchClient } = (globalForDb.pgPool ??= createPool(url));

  // Same contract as neon-http's batch(): one transaction, results in order.
  const batch = async (queries: readonly PromiseLike<unknown>[]) => {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      const results = await batchClient.run(client, async () => {
        const rows: unknown[] = [];
        for (const query of queries) rows.push(await query);
        return rows;
      });
      await client.query('COMMIT');
      client.release();
      return results;
    } catch (err) {
      // If ROLLBACK can't be sent, closing the connection rolls back too.
      await client.query('ROLLBACK').then(
        () => client.release(),
        () => client.release(true)
      );
      throw err;
    }
  };

  return Object.assign(drizzlePg<Database>(pool, { schema }), { batch }) as unknown as Db;
}

const url = process.env.DATABASE_URL;
if (!url) throw new Error('DATABASE_URL is not set');

export const db: Db = isNeonUrl(url) ? drizzle<Database>(neon(url), { schema }) : createPgDb(url);
