import { describe, expect, it } from 'vitest'

import { MockAIProvider } from './mock-provider'
import { AIService, AIServiceError } from './service'
import { computeRubricInputHash, sanitizeRoleBriefInput } from './input'
import type { AIProvider } from './types'

const validRole = {
  title: 'Backend Engineer',
  roleFamily: 'backend',
  experienceMin: 3,
  experienceMax: 6,
  description: 'Build API services.',
  roleBrief: 'Own backend services and integrations.',
  mandatoryRequirements: ['API development'],
}

describe('MockAIProvider', () => {
  it('returns Zod-compliant backend skills', async () => {
    const result = await new AIService(new MockAIProvider()).proposeRoleSkills(validRole)
    expect(result.source).toBe('AI_PROPOSED')
    expect(result.skills.length).toBeGreaterThan(0)
    expect(result.skills.every((skill) => ['must', 'preferred', 'transferable'].includes(skill.type))).toBe(true)
    expect(result.skills.some((skill) => skill.name.toLowerCase().includes('backend'))).toBe(true)
  })

  it('returns Zod-compliant devops/cloud skills', async () => {
    const result = await new AIService(new MockAIProvider()).proposeRoleSkills({
      title: 'Cloud Engineer',
      roleFamily: 'devops/cloud',
      description: 'Operate infrastructure and CI/CD pipelines.',
      roleBrief: 'Improve cloud reliability.',
    })
    expect(result.skills.some((skill) => skill.name.toLowerCase().includes('ci/cd') || skill.name.toLowerCase().includes('cloud'))).toBe(true)
    expect(result.skills.every((skill) => !('percentage' in skill) && !('matchScore' in skill))).toBe(true)
  })
})

describe('AIService', () => {
  it('rejects malformed provider output with INVALID_PROVIDER_OUTPUT', async () => {
    const malformedProvider: AIProvider = {
      aiModel: 'malformed-provider',
      generateRoleSkills: async () => ({ skills: [{ name: '', type: 'must', source: 'AI_PROPOSED' }] }),
    }

    await expect(new AIService(malformedProvider).proposeRoleSkills(validRole)).rejects.toMatchObject({ code: 'INVALID_PROVIDER_OUTPUT' } satisfies Partial<AIServiceError>)
  })

  it('always returns provenance metadata', async () => {
    const result = await new AIService(new MockAIProvider()).proposeRoleSkills(validRole)
    expect(result.aiModel).toBe('jobcred-mock-rubric-v1')
    expect(result.promptVersion).toBe('rubric-v1')
    expect(result.inputHash).toMatch(/^[a-f0-9]{64}$/)
    expect(result.source).toBe('AI_PROPOSED')
  })

  it('uses deterministic hashes and changes when role input changes', () => {
    const sanitized = sanitizeRoleBriefInput(validRole)
    const same = sanitizeRoleBriefInput(validRole)
    const changed = sanitizeRoleBriefInput({ ...validRole, roleFamily: 'devops/cloud' })

    expect(computeRubricInputHash(sanitized)).toBe(computeRubricInputHash(same))
    expect(computeRubricInputHash(sanitized)).not.toBe(computeRubricInputHash(changed))
  })

  it('excludes personal and protected fields from sanitized provider input', () => {
    const sanitized = sanitizeRoleBriefInput({
      ...validRole,
      name: 'Private Name',
      email: 'private@example.com',
      phone: '+10000000000',
      gender: 'private',
      photo: 'private.jpg',
      dob: '2000-01-01',
      age: 25,
      address: 'Private address',
    })

    expect(sanitized).not.toHaveProperty('name')
    expect(sanitized).not.toHaveProperty('email')
    expect(sanitized).not.toHaveProperty('phone')
    expect(sanitized).not.toHaveProperty('gender')
    expect(sanitized).not.toHaveProperty('photo')
    expect(sanitized).not.toHaveProperty('dob')
    expect(sanitized).not.toHaveProperty('age')
    expect(sanitized).not.toHaveProperty('address')
  })
})
