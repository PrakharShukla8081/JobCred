import { describe, expect, it } from 'vitest'

import { evaluateAuthorization, OPS_ROLES } from './auth-guard'
import { isMfaRole, isStaffMfaRequired, mfaAuditAction } from './mfa-policy'

const user = (role: string, twoFactorEnabled?: boolean) => ({ id: 'dummy-user-id', role, emailVerified: true, twoFactorEnabled })

describe('staff MFA', () => {
  it('applies only to ADMIN and REVIEWER', () => {
    expect(['ADMIN', 'REVIEWER', 'EMPLOYER', 'CANDIDATE', undefined].map(isMfaRole)).toEqual([true, true, false, false, false])
  })

  it('is required only when the setting is "true"', () => {
    expect(isStaffMfaRequired('true')).toBe(true)
    for (const value of [undefined, '', 'false', '1']) expect(isStaffMfaRequired(value)).toBe(false)
  })

  it('blocks staff without MFA when required', () => {
    for (const enabled of [undefined, false]) {
      expect(evaluateAuthorization(user('REVIEWER', enabled), { allowedRoles: OPS_ROLES, requireStaffMfa: true })).toEqual({
        ok: false,
        error: 'FORBIDDEN',
        reason: 'MFA_REQUIRED',
      })
    }
    expect(evaluateAuthorization(user('ADMIN', true), { allowedRoles: OPS_ROLES, requireStaffMfa: true }).ok).toBe(true)
    expect(evaluateAuthorization(user('ADMIN'), { allowedRoles: OPS_ROLES }).ok).toBe(true)
  })

  it('does not ask other roles for MFA or reveal it to disallowed roles', () => {
    expect(evaluateAuthorization(user('CANDIDATE'), { allowedRoles: ['CANDIDATE'], requireStaffMfa: true }).ok).toBe(true)
    expect(evaluateAuthorization(user('ADMIN'), { allowedRoles: ['CANDIDATE'], requireStaffMfa: true })).toEqual({ ok: false, error: 'FORBIDDEN' })
  })

  it('records only enrolment and disabling', () => {
    expect(mfaAuditAction('/two-factor/verify-totp', true)).toBe('MFA_ENABLED')
    expect(mfaAuditAction('/two-factor/disable', false)).toBe('MFA_DISABLED')
    expect(mfaAuditAction('/verify-email', true)).toBeNull()
    expect(mfaAuditAction(undefined, false)).toBeNull()
  })
})
