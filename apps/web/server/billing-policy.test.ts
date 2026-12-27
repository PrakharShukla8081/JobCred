import { describe, expect, it } from 'vitest'

import { BillingSchema } from './billing-policy'

const base = { roleId: 'r1', feeInr: '15000', invoiceReference: 'INV-001', status: 'INVOICED' }

describe('billing policy', () => {
  it('accepts a complete record and reads the fee as a number', () => {
    expect(BillingSchema.parse(base).feeInr).toBe(15000)
  })

  it('rejects a fee that is empty, negative, fractional or too large', () => {
    for (const feeInr of ['', '-1', '10.5', '1e4', '10000001']) {
      expect(BillingSchema.safeParse({ ...base, feeInr }).success).toBe(false)
    }
  })

  it('needs a fee and a reference once invoiced or paid', () => {
    for (const status of ['INVOICED', 'PAID']) {
      expect(BillingSchema.safeParse({ ...base, status, invoiceReference: ' ' }).success).toBe(false)
      expect(BillingSchema.safeParse({ ...base, status, feeInr: '0' }).success).toBe(false)
    }
  })

  it('allows an empty reference before invoicing or when waived', () => {
    for (const status of ['NOT_INVOICED', 'WAIVED']) {
      expect(BillingSchema.safeParse({ ...base, status, feeInr: '0', invoiceReference: '' }).success).toBe(true)
    }
  })

  it('rejects unknown statuses and extra fields', () => {
    expect(BillingSchema.safeParse({ ...base, status: 'REFUNDED' }).success).toBe(false)
    expect(BillingSchema.safeParse({ ...base, cardNumber: 'x' }).success).toBe(false)
  })
})
