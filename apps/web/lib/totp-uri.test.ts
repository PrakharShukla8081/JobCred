import { describe, expect, it } from 'vitest'

import { getTotpSetupKey } from './totp-uri'

describe('getTotpSetupKey', () => {
  it('reads the secret from an otpauth URI', () => {
    expect(getTotpSetupKey('otpauth://totp/JobCred:a%40example.com?secret=ABC234&issuer=JobCred')).toBe('ABC234')
  })

  it('returns an empty string for anything else', () => {
    for (const value of ['', 'not a url', 'https://example.com/?secret=ABC', 'otpauth://totp/JobCred']) {
      expect(getTotpSetupKey(value)).toBe('')
    }
  })
})
