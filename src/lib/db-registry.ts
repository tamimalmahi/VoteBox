import 'server-only';
import { Pool, type QueryResult, type QueryResultRow } from 'pg';

declare global {
  var __voteboxRegistryPool: Pool | undefined;
}

function shouldUseSsl(connectionString: string): boolean {
  if (connectionString.includes('sslmode=disable')) return false;
  if (
    connectionString.includes('localhost') ||
    connectionString.includes('127.0.0.1')
  ) {
    return false;
  }
  return true;
}

/**
 * Returns the singleton PostgreSQL Pool for DB 1 (Room & Voter Registry).
 * Reused across hot reloads in dev and across invocations in production.
 */
export function getRegistryPool(): Pool {
  if (globalThis.__voteboxRegistryPool) {
    return globalThis.__voteboxRegistryPool;
  }

  const connectionString = process.env.REGISTRY_DATABASE_URL;
  if (!connectionString) {
    throw new Error(
      'REGISTRY_DATABASE_URL is not configured. Set it before querying DB 1.'
    );
  }

  const pool = new Pool({
    connectionString,
    max: 10,
    idleTimeoutMillis: 30_000,
    connectionTimeoutMillis: 10_000,
    ssl: shouldUseSsl(connectionString) ? { rejectUnauthorized: false } : undefined,
  });

  pool.on('error', (err) => {
    console.error('[VoteBox] PostgreSQL registry pool error:', err.message);
  });

  globalThis.__voteboxRegistryPool = pool;

  return pool;
}

/**
 * Executes a parameterized SQL query against DB 1 (Room & Voter Registry).
 */
export async function queryRegistry<T extends QueryResultRow = QueryResultRow>(
  text: string,
  params?: unknown[]
): Promise<QueryResult<T>> {
  const pool = getRegistryPool();
  return pool.query<T>(text, params);
}
