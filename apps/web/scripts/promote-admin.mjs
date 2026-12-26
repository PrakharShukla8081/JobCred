import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'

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

const email = process.argv[2]?.trim().toLowerCase()
if (!email) throw new Error('Usage: pnpm auth:promote-admin <verified-email>')

const databaseUrl = process.env.DATABASE_URL?.trim()
if (!databaseUrl) throw new Error('DATABASE_URL is required.')

let hostname = ''
try {
  hostname = new URL(databaseUrl).hostname
} catch {
  throw new Error('DATABASE_URL must be a valid URL.')
}
if (hostname !== '127.0.0.1' && hostname !== 'localhost') {
  throw new Error('This server-only script is restricted to local databases.')
}

const pool = new Pool({ connectionString: databaseUrl, max: 1 })
const client = await pool.connect()

try {
  await client.query('BEGIN')
  const result = await client.query(
    'SELECT id, role, email_verified FROM "user" WHERE lower(email)=$1 FOR UPDATE',
    [email],
  )

  const user = result.rows[0]
  if (!user) throw new Error('Verified user not found.')
  if (!user.email_verified) throw new Error('User email is not verified.')
  if (user.role === 'ADMIN') throw new Error('User is already an ADMIN.')

  const previousRole = user.role
  await client.query('UPDATE "user" SET role=$1, updated_at=now() WHERE id=$2', ['ADMIN', user.id])
  await client.query(
    `INSERT INTO audit_event
      (id, organization_id, actor_user_id, actor_role, organization_role, action, entity_type, entity_id, subject_user_id, result, metadata, created_at)
     VALUES ($1, NULL, $2, 'ADMIN', NULL, 'USER_ROLE_CHANGED', 'user', $2, $2, 'SUCCESS', $3::jsonb, now())`,
    [crypto.randomUUID(), user.id, JSON.stringify({ previousRole, newRole: 'ADMIN', method: 'server-only-script' })],
  )
  await client.query('COMMIT')
  console.log(`Promoted ${email} to ADMIN.`)
} catch (error) {
  await client.query('ROLLBACK')
  throw error
} finally {
  client.release()
  await pool.end()
}
