import { describe, expect, it } from 'vitest'

import { SearchSchema, matchesSearch } from './pipeline-policy'

const item = { headline: 'Backend developer', skills: ['Java', 'SQL'] }

describe('candidate search', () => {
  it('matches a whole skill name, so Java does not match JavaScript', () => {
    expect(matchesSearch(item, { skill: 'java', keyword: '' })).toBe(true)
    expect(matchesSearch({ ...item, skills: ['JavaScript'] }, { skill: 'java', keyword: '' })).toBe(false)
  })

  it('needs every filter to match, and ignores bad input', () => {
    expect(matchesSearch(item, { skill: 'sql', keyword: 'frontend' })).toBe(false)
    expect(matchesSearch(item, SearchSchema.parse({ skill: ['x'] }))).toBe(true)
  })
})
