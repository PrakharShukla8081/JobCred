import { describe, expect, it } from 'vitest'

import { matchCandidate } from './matching'

const required = [{ name: 'Java', type: 'must' }, { name: 'SQL', type: 'must' }, { name: 'Docker', type: 'preferred' }]
const held = (status: string, ...names: string[]) => names.map((name) => ({ name, evidenceStatus: status }))

describe('matchCandidate', () => {
  it('never calls self-reported skills a strong match', () => {
    expect(matchCandidate(required, held('SELF_REPORTED', 'java', 'sql', 'docker')).band).toBe('Partial match')
  })

  it('is strong only when every must-have is supported', () => {
    expect(matchCandidate(required, held('ASSESSED', 'Java', 'SQL')).band).toBe('Strong match')
  })

  it('reports missing skills without any score', () => {
    const result = matchCandidate(required, held('SELF_REPORTED', 'JavaScript'))
    expect(result.band).toBe('Insufficient evidence')
    expect(result.rows.every((row) => row.result === 'NOT_FOUND')).toBe(true)
    expect(Object.keys(result)).toEqual(['band', 'rows'])
  })
})
