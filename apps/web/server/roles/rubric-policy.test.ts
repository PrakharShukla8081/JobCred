import { describe, expect, it } from 'vitest'

import { RubricSaveSchema, assignSkillSources, canEditRubric } from './rubric-policy'

const skill = { name: 'API design', type: 'must' as const, importance: 5, source: 'AI_PROPOSED' as const }

describe('rubric policy', () => {
  it('allows editing only in review or approved roles', () => {
    expect(canEditRubric('IN_REVIEW')).toBe(true)
    expect(canEditRubric('APPROVED')).toBe(true)
    expect(canEditRubric('DRAFT')).toBe(false)
    expect(canEditRubric('CLOSED')).toBe(false)
  })

  it('requires a must-have skill, unique names and no score fields', () => {
    const save = (skills: unknown[]) => RubricSaveSchema.safeParse({ roleId: 'r1', skills }).success
    expect(save([skill])).toBe(true)
    expect(save([])).toBe(false)
    expect(save([{ ...skill, type: 'preferred' }])).toBe(false)
    expect(save([skill, { ...skill, name: 'api design' }])).toBe(false)
    expect(save([{ ...skill, matchScore: 80 }])).toBe(false)
  })

  it('sets the skill source on the server', () => {
    const result = assignSkillSources(
      [skill, { ...skill, name: 'SQL' }],
      [skill],
    )
    expect(result.map((item) => item.source)).toEqual(['AI_PROPOSED', 'MANUAL'])
    expect(assignSkillSources([{ ...skill, importance: 3 }], [skill])[0].source).toBe('REVIEWER_EDITED')
  })
})
