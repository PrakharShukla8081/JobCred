import { randomUUID } from 'node:crypto'
import { sql } from 'drizzle-orm'

const windowMs = 15 * 60 * 1000
const maxAttempts = 5

// Counted in the database (the table Better Auth also uses), so all server instances share the limit.
// The "lead:" prefix keeps these keys apart from the auth keys.
export async function isRateLimited(ip: string, now = Date.now()): Promise<boolean> {
  return isOverLimit(`lead:${ip}`, maxAttempts, windowMs, now)
}

// Counts one attempt for `key` and says whether it is past the limit for the current window.
export async function isOverLimit(key: string, max: number, window: number, now = Date.now()): Promise<boolean> {
  try {
    const [{ db }, { rateLimit }] = await Promise.all([import('@/lib/db'), import('@/lib/db/schema')])
    const expired = sql`${rateLimit.lastRequest} <= ${now - window}::bigint`
    const [row] = await db.insert(rateLimit)
      .values({ id: randomUUID(), key, count: 1, lastRequest: now })
      .onConflictDoUpdate({
        target: rateLimit.key,
        set: {
          count: sql`case when ${expired} then 1 else ${rateLimit.count} + 1 end`,
          lastRequest: sql`case when ${expired} then ${now}::bigint else ${rateLimit.lastRequest} end`,
        },
      })
      .returning({ count: rateLimit.count })
    return row.count > max
  } catch {
    // A limiter fault must not stop real inquiries; the lead insert reports database errors itself.
    console.error('Rate limit could not be checked.')
    return false
  }
}
