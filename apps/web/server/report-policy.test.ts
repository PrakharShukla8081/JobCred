import { describe, expect, it } from 'vitest'

import { canShowCandidate, latestAsOf } from './report-policy'

describe('employer report policy', () => {
  it('needs both processing consent and sharing consent for this role', () => {
    const processing = { stage: 'PROCESSING', jobRequirementId: null }
    const sharing = { stage: 'SHARING', jobRequirementId: 'role-1' }
    expect(canShowCandidate([processing, sharing], 'role-1')).toBe(true)
    expect(canShowCandidate([processing, sharing], 'role-2')).toBe(false)
    expect(canShowCandidate([processing], 'role-1')).toBe(false)
    expect(canShowCandidate([sharing], 'role-1')).toBe(false)
  })

  it('ignores anything created after approval', () => {
    const items = [1, 2, 3].map((day) => ({ day, createdAt: new Date(2026, 0, day) }))
    expect(latestAsOf(items, new Date(2026, 0, 2))?.day).toBe(2)
    expect(latestAsOf(items, new Date(2025, 0, 1))).toBeNull()
  })
})
