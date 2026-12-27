import { z } from 'zod'
import { RoleRubricSkillsSchema } from '@jobcred/shared'

import { computeRubricInputHash, sanitizeRoleBriefInput } from './input'
import type { AIProvider, AIProviderRequest, RubricRoleInput, ValidatedAIResult } from './types'

export type AIServiceErrorCode = 'INVALID_ROLE_INPUT' | 'INVALID_PROVIDER_OUTPUT'

export class AIServiceError extends Error {
  readonly code: AIServiceErrorCode

  constructor(code: AIServiceErrorCode) {
    super(code)
    this.name = 'AIServiceError'
    this.code = code
  }
}

export class AIService {
  constructor(private readonly provider: AIProvider) {}

  async proposeRoleSkills(rawInput: unknown, promptVersion = 'rubric-v1'): Promise<ValidatedAIResult> {
    let sanitized: RubricRoleInput
    try {
      sanitized = sanitizeRoleBriefInput(rawInput)
    } catch {
      throw new AIServiceError('INVALID_ROLE_INPUT')
    }

    if (!sanitized.title || !sanitized.roleFamily) {
      throw new AIServiceError('INVALID_ROLE_INPUT')
    }

    const request: AIProviderRequest = { input: sanitized, promptVersion }
    const providerResponse = await this.provider.generateRoleSkills(request)

    const parsed = z.object({ skills: RoleRubricSkillsSchema }).safeParse(providerResponse)
    if (!parsed.success) {
      throw new AIServiceError('INVALID_PROVIDER_OUTPUT')
    }

    if (parsed.data.skills.some((skill) => 'percentage' in skill || 'matchScore' in skill || 'matchPercentage' in skill)) {
      throw new AIServiceError('INVALID_PROVIDER_OUTPUT')
    }

    return {
      skills: parsed.data.skills,
      aiModel: this.provider.aiModel,
      promptVersion,
      inputHash: computeRubricInputHash(sanitized),
      source: 'AI_PROPOSED',
    }
  }
}
