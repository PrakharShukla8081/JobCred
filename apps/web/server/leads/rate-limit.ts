import { Ratelimit } from '@upstash/ratelimit'
import { Redis } from '@upstash/redis'

const windowMs = 15 * 60 * 1000
const maxAttempts = 5
const attemptsByIp = new Map<string, { count: number; resetAt: number }>()
const redisUrl = process.env.UPSTASH_REDIS_REST_URL
const redisToken = process.env.UPSTASH_REDIS_REST_TOKEN
const sharedRateLimiter = redisUrl && redisToken
  ? new Ratelimit({
      redis: new Redis({ url: redisUrl, token: redisToken }),
      limiter: Ratelimit.slidingWindow(maxAttempts, '15 m'),
      prefix: 'jobcred:lead-form',
    })
  : null
let hasWarnedAboutMissingRedis = false

function isMemoryRateLimited(ip: string, now: number): boolean {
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

export async function isRateLimited(ip: string, now = Date.now()): Promise<boolean> {
  if (sharedRateLimiter) {
    const { success } = await sharedRateLimiter.limit(ip)
    return !success
  }

  if (process.env.NODE_ENV === 'production' && !hasWarnedAboutMissingRedis) {
    hasWarnedAboutMissingRedis = true
    console.warn('Upstash Redis credentials are missing; lead rate limiting is process-local.')
  }

  return isMemoryRateLimited(ip, now)
}
