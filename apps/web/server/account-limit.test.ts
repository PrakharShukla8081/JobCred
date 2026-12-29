import { describe, expect, it } from 'vitest'

import { accountLimitFor } from './account-limit'

describe('accountLimitFor', () => {
  it('gives one key per account, whatever the casing or spaces', () => {
    const first = accountLimitFor('/sign-in/email', 'A@Example.com ')
    expect(first).toEqual(accountLimitFor('/sign-in/email', 'a@example.com'))
    expect(first?.key).not.toContain('example.com')
    expect(first?.max).toBe(10)
  })

  it('ignores other paths and missing emails', () => {
    expect(accountLimitFor('/sign-up/email', 'a@example.com')).toBeNull()
    expect(accountLimitFor('toString', 'a@example.com')).toBeNull()
    expect(accountLimitFor('/sign-in/email', undefined)).toBeNull()
    expect(accountLimitFor('/sign-in/email', '  ')).toBeNull()
  })
})
