import { describe, expect, it } from 'vitest'

import { StageSchema, candidateCode, isWorkableRole } from './pipeline-policy'

describe('pipeline policy', () => {
  it('blocks draft, paused and closed roles', () => {
    expect(['DRAFT', 'PAUSED', 'CLOSED'].some(isWorkableRole)).toBe(false)
  })

  it('has no reject stage', () => {
    expect(StageSchema.safeParse({ roleId: 'r', candidateId: 'c', stage: 'REJECTED' }).success).toBe(false)
  })

  it('builds a code without personal details', () => {
    expect(candidateCode('ab12cd34-0000')).toBe('C-AB12CD34')
  })
})
