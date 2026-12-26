import { describe, expect, it } from 'vitest'
import type { Role } from '@jobcred/shared'

import {
  ADMIN_ONLY,
  OPS_ROLES,
  evaluateAdmin,
  evaluateAuthorization,
  evaluateOps,
} from './auth-guard'

const verifiedUser = (role: unknown) => ({
  id: 'dummy-user-id',
  role,
  emailVerified: true,
})

describe('evaluateAuthorization', () => {
  it('rejects an unauthenticated or null session', () => {
    expect(evaluateAuthorization(null, { allowedRoles: ['CANDIDATE'] })).toEqual({
      ok: false,
      error: 'UNAUTHENTICATED',
    })
  })

  it('rejects an unverified email by default', () => {
    const result = evaluateAuthorization({ id: 'dummy-user-id', role: 'CANDIDATE', emailVerified: false }, { allowedRoles: ['CANDIDATE'] })
    expect(result).toEqual({ ok: false, error: 'FORBIDDEN' })
  })

  it('allows an unverified email only when explicitly opted out', () => {
    const user = { id: 'dummy-user-id', role: 'CANDIDATE', emailVerified: false }
    expect(evaluateAuthorization(user, { allowedRoles: ['CANDIDATE'], requireEmailVerified: false })).toEqual({
      ok: true,
      context: { user: { id: 'dummy-user-id', role: 'CANDIDATE', emailVerified: false } },
    })
  })

  it('rejects missing, unknown, and invalid roles', () => {
    for (const role of [undefined, null, 'OWNER', 'candidate', 42]) {
      expect(evaluateAuthorization(verifiedUser(role), { allowedRoles: ['CANDIDATE'] })).toEqual({
        ok: false,
        error: 'FORBIDDEN',
      })
    }
  })

  it.each<Role>(['ADMIN', 'REVIEWER', 'EMPLOYER', 'CANDIDATE'])('allows %s when listed', (role) => {
    expect(evaluateAuthorization(verifiedUser(role), { allowedRoles: [role] }).ok).toBe(true)
  })

  it.each<Role>(['ADMIN', 'REVIEWER', 'EMPLOYER', 'CANDIDATE'])('rejects %s when not listed', (role) => {
    expect(evaluateAuthorization(verifiedUser(role), { allowedRoles: ['CANDIDATE'].filter((item) => item !== role) as Role[] })).toEqual({
      ok: false,
      error: 'FORBIDDEN',
    })
  })

  it('allows ADMIN-only access only for ADMIN', () => {
    expect(evaluateAdmin(verifiedUser('ADMIN')).ok).toBe(true)
    expect(evaluateAdmin(verifiedUser('REVIEWER'))).toEqual({ ok: false, error: 'FORBIDDEN' })
  })

  it('allows ops access only for ADMIN or REVIEWER', () => {
    expect(evaluateOps(verifiedUser('ADMIN')).ok).toBe(true)
    expect(evaluateOps(verifiedUser('REVIEWER')).ok).toBe(true)
    expect(evaluateOps(verifiedUser('EMPLOYER'))).toEqual({ ok: false, error: 'FORBIDDEN' })
  })

  it('does not expose sensitive or internal details in errors', () => {
    const result = evaluateAuthorization({ id: 'internal-id', role: 'UNKNOWN', emailVerified: false }, { allowedRoles: ['ADMIN'] })
    expect(result).toEqual({ ok: false, error: 'FORBIDDEN' })
    expect(JSON.stringify(result)).not.toContain('internal-id')
    expect(JSON.stringify(result)).not.toContain('UNKNOWN')
  })

  it('exports stable role lists', () => {
    expect(ADMIN_ONLY).toEqual(['ADMIN'])
    expect(OPS_ROLES).toEqual(['ADMIN', 'REVIEWER'])
  })

  it('blocks every non-admin user and unauthenticated session from the admin decision', () => {
    expect(evaluateAdmin(null)).toEqual({ ok: false, error: 'UNAUTHENTICATED' })
    expect(evaluateAdmin({ id: 'reviewer-id', role: 'REVIEWER', emailVerified: true })).toEqual({ ok: false, error: 'FORBIDDEN' })
    expect(evaluateAdmin({ id: 'employer-id', role: 'EMPLOYER', emailVerified: true })).toEqual({ ok: false, error: 'FORBIDDEN' })
    expect(evaluateAdmin({ id: 'candidate-id', role: 'CANDIDATE', emailVerified: true })).toEqual({ ok: false, error: 'FORBIDDEN' })
    expect(evaluateAdmin({ id: 'admin-id', role: 'ADMIN', emailVerified: false })).toEqual({ ok: false, error: 'FORBIDDEN' })
  })
})
