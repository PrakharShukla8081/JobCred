import { PROCESSING_NOTICE_VERSION } from '@jobcred/shared'
import { assertProcessingConsent } from './auth-policy'
import { describe, expect, it } from 'vitest'

import { canCreateOrganization, resolvePublicSignupRole } from './auth-policy'

describe('resolvePublicSignupRole', () => {
  it('rejects elevated public roles', () => {
    expect(() => resolvePublicSignupRole('ADMIN')).toThrow('Elevated roles')
    expect(() => resolvePublicSignupRole('REVIEWER')).toThrow('Elevated roles')
  })

  it('allows only CANDIDATE and EMPLOYER public roles', () => {
    expect(resolvePublicSignupRole(undefined)).toBe('CANDIDATE')
    expect(resolvePublicSignupRole('CANDIDATE')).toBe('CANDIDATE')
    expect(resolvePublicSignupRole('EMPLOYER')).toBe('EMPLOYER')
  })
})

describe('canCreateOrganization', () => {
  it('allows only an ADMIN global role', () => {
    expect(canCreateOrganization('ADMIN')).toBe(true)
    expect(canCreateOrganization('REVIEWER')).toBe(false)
    expect(canCreateOrganization('EMPLOYER')).toBe(false)
    expect(canCreateOrganization('CANDIDATE')).toBe(false)
  })
})

describe('processing consent', () => {
  it('rejects sign up without the current notice version', () => {
    expect(() => assertProcessingConsent(undefined)).toThrow()
    expect(() => assertProcessingConsent('old')).toThrow()
    expect(() => assertProcessingConsent(PROCESSING_NOTICE_VERSION)).not.toThrow()
  })
})
