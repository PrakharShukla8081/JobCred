import { describe, expect, it } from 'vitest'

import { ReportFilterSchema, dayAfter, toCsv } from './reporting-policy'

describe('admin reporting', () => {
  it('drops invalid filters and keeps valid ones', () => {
    const parsed = ReportFilterSchema.parse({ from: 'yesterday', status: 'CLOSED', family: '' })
    expect(parsed.from).toBeUndefined()
    expect(parsed.family).toBeUndefined()
    expect(parsed.status).toBe('CLOSED')
  })

  it('includes the whole end day in India time', () => {
    expect(dayAfter('2026-12-27').toISOString()).toBe('2026-12-27T18:30:00.000Z')
  })

  it('escapes quotes and neutralises spreadsheet formulas', () => {
    expect(toCsv([['=1+1', 'a "b"', 3]])).toBe('"\'=1+1","a ""b""","3"')
  })
})
