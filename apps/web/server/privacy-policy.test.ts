import { describe, expect, it } from 'vitest'

import { DataRequestSchema, DataRequestUpdateSchema, nextRequestStatuses } from './privacy-policy'

describe('data request policy', () => {
  it('accepts only known types with details', () => {
    expect(DataRequestSchema.safeParse({ type: 'DELETION', details: 'Delete my data' }).success).toBe(true)
    expect(DataRequestSchema.safeParse({ type: 'EXPORT', details: 'x' }).success).toBe(false)
    expect(DataRequestSchema.safeParse({ type: 'CORRECTION', details: '   ' }).success).toBe(false)
  })

  it('does not reopen or skip to completed', () => {
    expect(nextRequestStatuses('OPEN')).not.toContain('COMPLETED')
    expect(nextRequestStatuses('COMPLETED')).toEqual([])
    expect(nextRequestStatuses('REJECTED')).toEqual([])
  })

  it('requires a note to close a request', () => {
    const base = { requestId: 'r1', nextStatus: 'REJECTED' }
    expect(DataRequestUpdateSchema.safeParse({ ...base, note: '' }).success).toBe(false)
    expect(DataRequestUpdateSchema.safeParse({ ...base, note: 'Duplicate' }).success).toBe(true)
  })
})
