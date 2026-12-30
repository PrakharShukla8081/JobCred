import { describe, expect, it } from 'vitest'
import { authErrorMessage } from './auth-error'

describe('authErrorMessage', () => {
  it('explains rate limit, origin and server errors, and otherwise uses the fallback', () => {
    expect(authErrorMessage({ status: 429 }, 'x')).toContain('Too many')
    expect(authErrorMessage({ status: 403, code: 'INVALID_ORIGIN' }, 'x')).toContain('main address')
    expect(authErrorMessage({ status: 500 }, 'x')).toContain('server')
    expect(authErrorMessage({ status: 422 }, 'x')).toBe('x')
  })
})
