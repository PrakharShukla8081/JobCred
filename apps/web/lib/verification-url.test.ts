import { describe, expect, it } from 'vitest'

import { verificationCallback, withVerificationResultPage } from './verification-url'

const link = (callback: string) => `http://localhost:3000/api/auth/verify-email?token=abc&callbackURL=${encodeURIComponent(callback)}`
const callbackOf = (value: string) => new URL(value).searchParams.get('callbackURL')

describe('verification links', () => {
  it('always end on the result page and keep the token', () => {
    const result = withVerificationResultPage(link('/account'))
    expect(callbackOf(result)).toBe('/verify-email?verified=1')
    expect(new URL(result).searchParams.get('token')).toBe('abc')
  })

  it('remember an invitation, but never another site', () => {
    expect(callbackOf(withVerificationResultPage(link('/accept-invitation?id=1')))).toBe('/verify-email?verified=1&next=%2Faccept-invitation%3Fid%3D1')
    expect(verificationCallback('//evil.example')).toBe('/verify-email?verified=1')
  })

  it('leave a link that already ends there alone', () => {
    expect(callbackOf(withVerificationResultPage(link('/verify-email?verified=1')))).toBe('/verify-email?verified=1')
  })
})
