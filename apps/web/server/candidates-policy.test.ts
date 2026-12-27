import { describe, expect, it } from 'vitest'

import { ProfileInputSchema, SkillNameSchema } from './candidates-policy'

describe('candidate input', () => {
  it('rejects protected or unknown profile fields', () => {
    const profile = { headline: 'Backend developer', experience: [], education: [], projects: [] }
    expect(ProfileInputSchema.safeParse(profile).success).toBe(true)
    expect(ProfileInputSchema.safeParse({ ...profile, dob: '2000-01-01' }).success).toBe(false)
  })

  it('does not let a candidate set an evidence status', () => {
    expect(SkillNameSchema.safeParse({ name: 'SQL', evidenceStatus: 'ASSESSED' }).success).toBe(false)
  })
})
