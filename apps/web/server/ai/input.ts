import { createHash } from 'node:crypto'

import type { RubricRoleInput } from './types'

const protectedKeys = new Set([
  'name',
  'email',
  'phone',
  'gender',
  'photo',
  'dob',
  'date_of_birth',
  'age',
  'address',
])

export function sanitizeRoleBriefInput(input: unknown): RubricRoleInput {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    throw new Error('INVALID_ROLE_INPUT')
  }

  const source = input as Record<string, unknown>
  for (const key of Object.keys(source)) {
    if (protectedKeys.has(key.trim().toLowerCase())) {
      delete source[key]
    }
  }

  const mandatoryRequirements = Array.isArray(source.mandatoryRequirements)
    ? source.mandatoryRequirements
        .filter((item): item is string => typeof item === 'string')
        .map((item) => item.trim())
        .filter(Boolean)
        .slice(0, 100)
    : null

  return {
    title: typeof source.title === 'string' ? source.title.trim().slice(0, 160) : '',
    roleFamily: typeof source.roleFamily === 'string' ? source.roleFamily.trim().toLowerCase().slice(0, 160) : '',
    experienceMin: typeof source.experienceMin === 'number' ? source.experienceMin : null,
    experienceMax: typeof source.experienceMax === 'number' ? source.experienceMax : null,
    description: typeof source.description === 'string' ? source.description.trim().slice(0, 4000) : null,
    roleBrief: typeof source.roleBrief === 'string' ? source.roleBrief.trim().slice(0, 4000) : null,
    mandatoryRequirements,
    notes: typeof source.notes === 'string' ? source.notes.trim().slice(0, 4000) : null,
  }
}

export function computeRubricInputHash(input: RubricRoleInput): string {
  const normalized = {
    title: input.title.trim().toLowerCase(),
    roleFamily: input.roleFamily.trim().toLowerCase(),
    experienceMin: input.experienceMin ?? null,
    experienceMax: input.experienceMax ?? null,
    description: input.description?.trim() ?? null,
    roleBrief: input.roleBrief?.trim() ?? null,
    mandatoryRequirements: (input.mandatoryRequirements ?? [])
      .filter((item): item is string => typeof item === 'string')
      .map((item) => item.trim())
      .filter(Boolean),
    notes: input.notes?.trim() || null,
  }

  return createHash('sha256').update(JSON.stringify(normalized)).digest('hex')
}
