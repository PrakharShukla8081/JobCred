import { createHash } from 'node:crypto'

// Better Auth counts by client IP, which a caller can fake with a header when no trusted proxy sets it.
// These limits count by the email address being targeted, so changing the header does not reset them.
// Trade-off: someone who knows an email address can use up its attempts for one window.
const window = 15 * 60 * 1000
const limits: Record<string, number> = {
  '/sign-in/email': 10,
  '/request-password-reset': 3,
  '/send-verification-email': 3,
}

export function accountLimitFor(path: unknown, email: unknown): { key: string; max: number; window: number } | null {
  if (typeof path !== 'string' || !Object.hasOwn(limits, path)) return null
  if (typeof email !== 'string' || !email.trim()) return null
  // Hashed so the counter table holds no email addresses.
  const hash = createHash('sha256').update(email.trim().toLowerCase()).digest('hex')
  return { key: `account:${path}:${hash}`, max: limits[path], window }
}
