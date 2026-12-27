import { describe, expect, it } from 'vitest'

import { EvidenceSchema } from './evidence-policy'

const base = { roleId: 'r', candidateId: 'c', skillId: 's', status: 'DOCUMENT_SUPPORTED', note: 'Seen in CV' }

describe('evidence status policy', () => {
  it('requires a note about what was checked', () => {
    expect(EvidenceSchema.safeParse(base).success).toBe(true)
    expect(EvidenceSchema.safeParse({ ...base, note: ' ' }).success).toBe(false)
  })

  it('does not let a reviewer mark a skill as assessed', () => {
    expect(EvidenceSchema.safeParse({ ...base, status: 'ASSESSED' }).success).toBe(false)
  })
})
