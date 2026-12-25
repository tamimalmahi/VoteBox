import 'server-only';
import { Pool, type QueryResult, type QueryResultRow } from 'pg';
import type { ConnectionOptions } from 'node:tls';
import { getRegistryDatabaseCaCert, getRegistryDatabaseUrl } from '@/lib/env';

declare global {
  var __voteboxRegistryPool: Pool | undefined;
}

export function getRegistrySslConfig(
  connectionString: string,
  caCert: string | undefined = getRegistryDatabaseCaCert()
): ConnectionOptions | undefined {
  if (connectionString.includes('sslmode=disable')) return undefined;
  if (
    connectionString.includes('localhost') ||
    connectionString.includes('127.0.0.1')
  ) {
    return undefined;
  }
  return {
    rejectUnauthorized: true,
    ...(caCert ? { ca: caCert } : {}),
  };
}

/**
 * Returns the singleton PostgreSQL Pool for DB 1 (Room & Voter Registry).
 * Reused across hot reloads in dev and across invocations in production.
 */
export function getRegistryPool(): Pool {
  if (globalThis.__voteboxRegistryPool) {
    return globalThis.__voteboxRegistryPool;
  }

  const connectionString = getRegistryDatabaseUrl();

  const pool = new Pool({
    connectionString,
    max: 10,
    idleTimeoutMillis: 30_000,
    connectionTimeoutMillis: 10_000,
    ssl: getRegistrySslConfig(connectionString),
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
