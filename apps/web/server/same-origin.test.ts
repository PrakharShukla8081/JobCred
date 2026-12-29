import { describe, expect, it } from 'vitest'

import { isSameOrigin } from './same-origin'

describe('isSameOrigin', () => {
  it('accepts only an origin with the same host', () => {
    expect(isSameOrigin('https://jobcred.in', 'jobcred.in')).toBe(true)
    for (const origin of [null, '', 'null', 'not a url', 'https://example.com']) {
      expect(isSameOrigin(origin, 'jobcred.in')).toBe(false)
    }
  })
})
