import { describe, expect, it } from 'vitest'

import { isBlockedAuthPath } from './auth-routes'

describe('blocked auth routes', () => {
  it('blocks the organization endpoints, including disguised paths', () => {
    for (const path of [
      '/api/auth/organization/accept-invitation',
      '/api/auth/organization/delete',
      '/api/auth//organization/delete',
      '/api/auth/Organization/delete',
      '/api/auth/organiz%61tion/delete',
      '/api/auth/%E0%A4%A',
    ]) expect(isBlockedAuthPath(path)).toBe(true)
  })

  it('leaves sign in, sign up and verification open', () => {
    for (const path of ['/api/auth/sign-in/email', '/api/auth/sign-up/email', '/api/auth/verify-email', '/api/auth/get-session']) {
      expect(isBlockedAuthPath(path)).toBe(false)
    }
  })
})
