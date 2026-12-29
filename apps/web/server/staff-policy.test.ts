import { describe, expect, it } from 'vitest'

import { StaffChangeSchema, reviewerChange } from './staff-policy'

const account = { id: 'u1', role: 'CANDIDATE', emailVerified: true, hasCandidateData: false, isMember: false }

describe('reviewer access', () => {
  it('is granted only to a verified account without candidate or employer data', () => {
    expect(reviewerChange('GRANT', account)).toEqual({ ok: true, role: 'REVIEWER' })
    expect(reviewerChange('GRANT', null)).toEqual({ ok: false, error: 'NOT_FOUND' })
    expect(reviewerChange('GRANT', { ...account, emailVerified: false })).toEqual({ ok: false, error: 'NOT_VERIFIED' })
    for (const change of [{ hasCandidateData: true }, { isMember: true }, { role: 'EMPLOYER' }, { role: 'ADMIN' }, { role: 'REVIEWER' }]) {
      expect(reviewerChange('GRANT', { ...account, ...change })).toEqual({ ok: false, error: 'NOT_ELIGIBLE' })
    }
  })

  it('can be taken back only from a reviewer, never from an admin', () => {
    expect(reviewerChange('REVOKE', { ...account, role: 'REVIEWER' })).toEqual({ ok: true, role: 'CANDIDATE' })
    expect(reviewerChange('REVOKE', { ...account, role: 'ADMIN' })).toEqual({ ok: false, error: 'NOT_ELIGIBLE' })
  })

  it('does not accept any other role from the browser', () => {
    expect(StaffChangeSchema.safeParse({ email: 'a@example.com', action: 'GRANT', role: 'ADMIN' }).success).toBe(false)
    expect(StaffChangeSchema.parse({ email: ' A@Example.com ', action: 'GRANT' }).email).toBe('a@example.com')
  })
})
