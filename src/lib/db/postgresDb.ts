import { Pool, type PoolClient, type PoolConfig } from "pg";
import type { Db, SqlParam } from "./sql";

type Queryable = Pool | PoolClient;

const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1", "::1"]);

/**
 * Encrypt everything except a local test database. Supabase signs its certificates with its
 * own CA, which Node doesn't trust by default, so the certificate isn't verified.
 */
function sslFor(url: string): PoolConfig["ssl"] {
  return LOCAL_HOSTS.has(new URL(url).hostname) ? false : { rejectUnauthorized: false };
}

/**
 * Pool settings for Supabase's transaction pooler (port 6543). pg sends one query at a time
 * per connection and uses unnamed statements, both of which the pooler supports.
 */
function poolConfig(url: string): PoolConfig {
  return {
    connectionString: url,
    ssl: sslFor(url),
    max: 5,
    idleTimeoutMillis: 5_000,
    connectionTimeoutMillis: 10_000,
    // A stuck query fails with an error rather than leaving a page loading forever.
    query_timeout: 20_000,
  };
}

async function runTransaction<T>(pool: Pool, end: () => Promise<void>, fn: (tx: Db) => Promise<T>): Promise<T> {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const result = await fn(wrap(client, pool, end));
    await client.query("COMMIT");
    return result;
  } catch (error) {
    await client.query("ROLLBACK").catch((rollbackError: unknown) => {
      console.error("Rollback failed", rollbackError);
    });
    throw error;
  } finally {
    client.release();
  }
}

/** `pool` is set only outside a transaction; inside one, nested transactions reuse its client. */
function wrap(conn: Queryable, pool: Pool | undefined, end: () => Promise<void>): Db {
  const db: Db = {
    query: async <T>(text: string, params: SqlParam[] = []) => (await conn.query(text, params)).rows as T[],
    transaction: (fn) => (conn === pool ? runTransaction(pool, end, fn) : fn(db)),
    exec: async (text) => {
      await conn.query(text);
    },
    end,
  };
  return db;
}

export interface PostgresDbOptions {
  /** Hands the pool to the host, e.g. Vercel's attachDatabasePool, to manage idle connections. */
  attachPool?: (pool: Pool) => void;
}

export function createPostgresDb(url: string, { attachPool }: PostgresDbOptions = {}): Db {
  const pool = new Pool(poolConfig(url));
  // An idle connection dropped by the server emits here; without a listener it would crash the process.
  pool.on("error", (error) => console.error("Idle database connection failed", error.message));
  attachPool?.(pool);
  return wrap(pool, pool, () => pool.end());
}
