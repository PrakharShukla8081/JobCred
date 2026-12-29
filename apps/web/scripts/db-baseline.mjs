// Prepares a database that was created with "drizzle-kit push" for "pnpm db:migrate".
// It only records that the first migrations are already in place; it never changes or deletes a lead.
//   pnpm db:baseline            checks and changes nothing
//   pnpm db:baseline --apply    writes the migration history
import crypto from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'

import { Pool } from 'pg'

const envPath = path.resolve(process.cwd(), '.env.local')
if (fs.existsSync(envPath)) {
  for (const line of fs.readFileSync(envPath, 'utf8').split(/\r?\n/u)) {
    const match = line.match(/^([A-Za-z_][A-Za-z0-9_]*)=(.*)$/u)
    if (!match || process.env[match[1]] !== undefined) continue
    let value = match[2].trim()
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) value = value.slice(1, -1)
    process.env[match[1]] = value
  }
}

const LEAD_COLUMNS = {
  id: 'uuid', type: 'USER-DEFINED', name: 'character varying', email: 'character varying', company: 'character varying',
  organization: 'character varying', role_to_hire: 'character varying', partnership_type: 'character varying', message: 'text',
  consent_to_contact: 'boolean', consent_at: 'timestamp with time zone', created_at: 'timestamp with time zone',
}
const FIRST_TYPES = ['employer_pilot', 'contact', 'partnership']

const stop = (message) => {
  console.error(`STOP: ${message}\nNothing was changed.`)
  process.exitCode = 1
}

const databaseUrl = process.env.DATABASE_URL?.trim()
if (!databaseUrl) throw new Error('DATABASE_URL must be set in apps/web/.env.local or the environment.')
const { hostname, pathname } = new URL(databaseUrl)
const apply = process.argv.includes('--apply')
console.log(`Database: ${hostname}${pathname}`)

const pool = new Pool({ connectionString: databaseUrl, max: 1 })
const client = await pool.connect()

async function run() {
  const tables = (await client.query("SELECT table_name FROM information_schema.tables WHERE table_schema = 'public'")).rows.map((row) => row.table_name)
  const historyTable = (await client.query("SELECT to_regclass('drizzle.__drizzle_migrations') IS NOT NULL AS found")).rows[0].found
  const history = historyTable ? Number((await client.query('SELECT count(*) FROM drizzle.__drizzle_migrations')).rows[0].count) : 0

  if (history > 0) return stop('This database already has a migration history. Run "pnpm db:migrate" only.')
  if (!tables.includes('leads')) return stop('There is no leads table. If the database is empty, run "pnpm db:migrate" only.')
  if (tables.includes('user') || tables.includes('audit_event')) return stop('Newer tables exist without a migration history. This needs a manual check.')
  if (tables.includes('pilot_requests')) return stop('The old pilot_requests table still exists. This needs a manual check.')

  const columns = Object.fromEntries((await client.query("SELECT column_name, data_type FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'leads'")).rows.map((row) => [row.column_name, row.data_type]))
  const names = new Set([...Object.keys(columns), ...Object.keys(LEAD_COLUMNS)])
  const different = [...names].filter((name) => columns[name] !== LEAD_COLUMNS[name])
  if (different.length > 0) return stop(`The leads table differs from the first migration in: ${different.join(', ')}.`)

  const types = (await client.query("SELECT e.enumlabel FROM pg_enum e JOIN pg_type t ON t.oid = e.enumtypid WHERE t.typname = 'lead_type'")).rows.map((row) => row.enumlabel)
  const unexpected = types.filter((type) => ![...FIRST_TYPES, 'candidate_interest'].includes(type))
  if (unexpected.length > 0 || FIRST_TYPES.some((type) => !types.includes(type))) return stop(`Unexpected lead types: ${types.join(', ')}.`)

  const folder = path.resolve(process.cwd(), 'drizzle')
  const journal = JSON.parse(fs.readFileSync(path.join(folder, 'meta/_journal.json'), 'utf8')).entries
  // The second migration only adds this value, so it can still run normally when the value is missing.
  const done = journal.slice(0, types.includes('candidate_interest') ? 2 : 1)
  const leads = Number((await client.query('SELECT count(*) FROM leads')).rows[0].count)
  console.log(`Leads: ${leads} (write this number down)`)
  console.log(`Already in place: ${done.map((entry) => entry.tag).join(', ')}`)
  console.log(`"pnpm db:migrate" will then run: ${journal.length - done.length} migrations`)

  if (!apply) {
    console.log('\nCheck passed. Nothing was changed. Take a backup, then run: pnpm db:baseline --apply')
    return
  }

  await client.query('BEGIN')
  try {
    await client.query('CREATE SCHEMA IF NOT EXISTS drizzle')
    await client.query('CREATE TABLE IF NOT EXISTS drizzle.__drizzle_migrations (id SERIAL PRIMARY KEY, hash text NOT NULL, created_at bigint)')
    await client.query('LOCK TABLE drizzle.__drizzle_migrations IN EXCLUSIVE MODE')
    if (Number((await client.query('SELECT count(*) FROM drizzle.__drizzle_migrations')).rows[0].count) > 0) throw new Error('Another process wrote a migration history.')
    for (const entry of done) {
      const hash = crypto.createHash('sha256').update(fs.readFileSync(path.join(folder, `${entry.tag}.sql`))).digest('hex')
      await client.query('INSERT INTO drizzle.__drizzle_migrations (hash, created_at) VALUES ($1, $2)', [hash, entry.when])
    }
    await client.query('COMMIT')
  } catch (error) {
    await client.query('ROLLBACK')
    throw error
  }
  console.log('\nMigration history written. Next: pnpm db:migrate')
}

try {
  await run()
} finally {
  client.release()
  await pool.end()
}
