import { describe, expect, it } from 'vitest'

import { StageSchema, candidateCode, isWorkableRole, nextStep } from './pipeline-policy'

describe('next step', () => {
  it('follows the shortlist first, then the stage', () => {
    expect(nextStep('ADDED', false, 'NONE')).toBe('Assign a reviewer')
    expect(nextStep('IN_REVIEW', true, 'NONE')).toBe('Write the review')
    expect(nextStep('REVIEWED', true, 'NONE')).toBe('Decide on the shortlist')
    expect(nextStep('REVIEWED', true, 'WAITING')).toBe('Waiting for the candidate')
    expect(nextStep('REVIEWED', true, 'SHARED')).toBe('Sharing allowed')
  })
})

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
