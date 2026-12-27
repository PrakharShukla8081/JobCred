import { describe, expect, it } from 'vitest'

import { FeedbackSchema } from './feedback-policy'

const input = { roleId: 'r', candidateId: 'c', stage: 'INTERVIEW', comment: '  Round one  ' }

describe('employer feedback input', () => {
  it('accepts a known stage and trims the comment', () => {
    expect(FeedbackSchema.parse(input).comment).toBe('Round one')
  })

  it('rejects unknown stages, long comments and extra fields', () => {
    expect(FeedbackSchema.safeParse({ ...input, stage: 'AUTO_REJECTED' }).success).toBe(false)
    expect(FeedbackSchema.safeParse({ ...input, comment: 'x'.repeat(1001) }).success).toBe(false)
    expect(FeedbackSchema.safeParse({ ...input, organizationId: 'other' }).success).toBe(false)
  })
})
