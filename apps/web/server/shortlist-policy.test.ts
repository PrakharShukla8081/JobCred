import { describe, expect, it } from 'vitest'

import { canApprove } from './shortlist-policy'

describe('shortlist approval', () => {
  const ok = { hasProcessing: true, hasSharing: true }

  it('needs at least one candidate', () => {
    expect(canApprove([])).toBe(false)
  })

  it('blocks the whole shortlist if one consent is missing', () => {
    expect(canApprove([ok])).toBe(true)
    expect(canApprove([ok, { hasProcessing: true, hasSharing: false }])).toBe(false)
    expect(canApprove([{ hasProcessing: false, hasSharing: true }])).toBe(false)
  })
})
