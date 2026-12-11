const windowMs = 15 * 60 * 1000
const maxAttempts = 5
const attemptsByIp = new Map<string, { count: number; resetAt: number }>()

export function isRateLimited(ip: string, now = Date.now()): boolean {
  const current = attemptsByIp.get(ip)

  if (!current || current.resetAt <= now) {
    attemptsByIp.set(ip, { count: 1, resetAt: now + windowMs })
    return false
  }

  if (current.count >= maxAttempts) return true

  current.count += 1
  if (attemptsByIp.size > 1000) {
    for (const [key, value] of attemptsByIp) {
      if (value.resetAt <= now) attemptsByIp.delete(key)
    }
  }

  return false
}
