import fs from 'node:fs'
import path from 'node:path'

import { drizzle } from 'drizzle-orm/node-postgres'
import { migrate } from 'drizzle-orm/node-postgres/migrator'
import { Pool } from 'pg'

const envPath = path.resolve(process.cwd(), '.env.local')

if (fs.existsSync(envPath)) {
  for (const line of fs.readFileSync(envPath, 'utf8').split(/\r?\n/u)) {
    const match = line.match(/^([A-Za-z_][A-Za-z0-9_]*)=(.*)$/u)
    if (!match || process.env[match[1]] !== undefined) continue

    let value = match[2].trim()
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1)
    }
    process.env[match[1]] = value
  }
}

const databaseUrl = process.env.DATABASE_URL?.trim()
if (!databaseUrl) {
  throw new Error('DATABASE_URL must be set in apps/web/.env.local or the environment before migrations run.')
}

const pool = new Pool({ connectionString: databaseUrl, max: 1 })

try {
  const db = drizzle(pool)
  await migrate(db, { migrationsFolder: path.resolve(process.cwd(), 'drizzle') })
  console.log('Database migrations applied successfully.')
} finally {
  await pool.end()
}
