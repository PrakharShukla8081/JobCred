import type { RoleRubricSkill } from '@jobcred/shared'

export type RubricRoleInput = {
  title: string
  roleFamily: string
  experienceMin?: number | null
  experienceMax?: number | null
  description?: string | null
  roleBrief?: string | null
  mandatoryRequirements?: unknown[] | null
  notes?: string | null
}

export type AIProviderRequest = {
  input: RubricRoleInput
  promptVersion: string
}

export type AIProviderResponse = {
  skills: unknown
}

export type AIProvider = {
  aiModel: string
  generateRoleSkills(request: AIProviderRequest): Promise<AIProviderResponse>
}

export type ValidatedAIResult = {
  skills: RoleRubricSkill[]
  aiModel: string
  promptVersion: string
  inputHash: string
  source: 'AI_PROPOSED'
}
