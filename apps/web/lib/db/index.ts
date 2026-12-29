import { drizzle } from 'drizzle-orm/node-postgres'
import { Pool } from 'pg'
import * as schema from './schema'

const globalForDatabase = globalThis as typeof globalThis & {
  jobCredDatabasePool?: Pool
}

const pool = globalForDatabase.jobCredDatabasePool ?? new Pool({
  connectionString: process.env.DATABASE_URL,
  max: Number(process.env.DATABASE_POOL_MAX) || 10,
  // Fail a request after 10 seconds instead of letting it wait for a connection forever.
  connectionTimeoutMillis: 10_000,
  idleTimeoutMillis: 30_000,
})

// An idle connection can be dropped by the server; without a listener that error ends the process.
if (!globalForDatabase.jobCredDatabasePool) {
  pool.on('error', () => console.error('Database connection was lost.'))
}

if (process.env.NODE_ENV !== 'production') {
  globalForDatabase.jobCredDatabasePool = pool
}

export const db = drizzle(pool, { schema })
