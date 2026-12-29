import { sql } from 'drizzle-orm'

import { db } from '@/lib/db'

export const dynamic = 'force-dynamic'

// For an uptime monitor. It says only whether the app can reach a migrated database.
export async function GET() {
  try {
    await db.execute(sql`select 1 from rate_limit limit 1`)
    return Response.json({ ok: true }, { headers: { 'Cache-Control': 'no-store' } })
  } catch {
    return Response.json({ ok: false }, { status: 503, headers: { 'Cache-Control': 'no-store' } })
  }
}
