import { drizzle } from 'drizzle-orm/node-postgres'
import { Pool } from 'pg'
import * as schema from './schema'

const globalForDatabase = globalThis as typeof globalThis & {
  pilotRequestPool?: Pool
}

const pool = globalForDatabase.pilotRequestPool ?? new Pool({
  connectionString: process.env.DATABASE_URL,
  max: 5,
})

if (process.env.NODE_ENV !== 'production') {
  globalForDatabase.pilotRequestPool = pool
}

export const db = drizzle(pool, { schema })
