import { z } from 'zod'
import { RoleRubricSkillSchema, type RoleRubricSkill } from '@jobcred/shared'

export const RubricRoleIdSchema = z.object({ roleId: z.string().trim().min(1).max(128) })

export const RubricApproveSchema = RubricRoleIdSchema.extend({
  rubricId: z.string().trim().min(1).max(128),
})

export const RubricSaveSchema = RubricRoleIdSchema.extend({
  skills: z.array(RoleRubricSkillSchema.strict()).min(1).max(50),
}).superRefine((value, context) => {
  const names = value.skills.map((skill) => skill.name.toLowerCase())
  if (new Set(names).size !== names.length) {
    context.addIssue({ code: 'custom', path: ['skills'], message: 'Skill names must be unique.' })
  }
  if (!value.skills.some((skill) => skill.type === 'must')) {
    context.addIssue({ code: 'custom', path: ['skills'], message: 'Add at least one must-have skill.' })
  }
})

export function canEditRubric(roleStatus: string): boolean {
  return roleStatus === 'IN_REVIEW' || roleStatus === 'APPROVED'
}

// The server decides the source: a client can never label its own edit as AI output.
export function assignSkillSources(next: RoleRubricSkill[], previous: RoleRubricSkill[]): RoleRubricSkill[] {
  const fingerprint = (skill: RoleRubricSkill) =>
    JSON.stringify([skill.name, skill.type, skill.level ?? null, skill.importance ?? null, skill.rationale ?? null])
  const known = new Map(previous.map((skill) => [skill.name.toLowerCase(), skill]))

  return next.map((skill) => {
    const before = known.get(skill.name.toLowerCase())
    if (!before) return { ...skill, source: 'MANUAL' }
    return { ...skill, source: fingerprint(before) === fingerprint(skill) ? before.source : 'REVIEWER_EDITED' }
  })
}
