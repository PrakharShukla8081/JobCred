import { describe, expect, it } from 'vitest'

import { canAssign, coversRubric } from './review-policy'

describe('review policy', () => {
  it('needs every rubric skill rated once', () => {
    const rubric = [{ name: 'Java' }, { name: 'SQL' }]
    expect(coversRubric(rubric, [{ skill: 'Java' }, { skill: 'SQL' }])).toBe(true)
    expect(coversRubric(rubric, [{ skill: 'Java' }])).toBe(false)
    expect(coversRubric(rubric, [{ skill: 'Java' }, { skill: 'Java' }])).toBe(false)
  })

  it('does not let a reviewer take over or assign others', () => {
    const reviewer = { id: 'r1', role: 'REVIEWER' }
    expect(canAssign(reviewer, null, 'r1')).toBe(true)
    expect(canAssign(reviewer, 'r2', 'r1')).toBe(false)
    expect(canAssign(reviewer, null, 'r2')).toBe(false)
  })
})
