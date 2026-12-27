import { describe, expect, it } from 'vitest'

import { getSafeInternalRedirect } from './internal-redirect'

describe('internal redirect', () => {
  it('keeps a path inside the site', () => {
    expect(getSafeInternalRedirect('/accept-invitation?id=abc')).toBe('/accept-invitation?id=abc')
  })

  it('rejects outside addresses, including ones hidden with control characters', () => {
    for (const value of ['https://evil.example', '//evil.example', '/\\evil.example', '/\t/evil.example', '/\n/evil.example', '/\r/evil.example']) {
      expect(getSafeInternalRedirect(value)).toBe('/account')
    }
  })
})
