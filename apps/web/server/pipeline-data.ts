// Not a 'use server' file: these reads write no view audit, so the browser must not be able to call them.
import { and, desc, eq, exists, isNull } from 'drizzle-orm'

import { RoleRubricSkillsSchema } from '@jobcred/shared'

import { db } from '@/lib/db'
import * as schema from '@/lib/db/schema'
import { OPS_ROLES, requireRole } from '@/server/auth-guard'
import { RULES_VERSION, matchCandidate } from './matching'

// Only candidates with active processing consent are ever listed or changed.
export const consented = () => exists(
  db.select({ id: schema.consentRecord.id }).from(schema.consentRecord).where(and(
    eq(schema.consentRecord.userId, schema.candidate.userId),
    eq(schema.consentRecord.stage, 'PROCESSING'),
    isNull(schema.consentRecord.withdrawnAt),
  )),
)

export async function approvedRubric(roleId: string) {
  const [rubric] = await db.select().from(schema.roleRubric)
    .where(and(eq(schema.roleRubric.jobRequirementId, roleId), eq(schema.roleRubric.status, 'APPROVED')))
    .orderBy(desc(schema.roleRubric.version))
    .limit(1)
  if (!rubric) return null
  const skills = RoleRubricSkillsSchema.safeParse(rubric.skills)
  return skills.success ? { version: rubric.version, skills: skills.data } : null
}

// Detail is available only for a candidate already added to this role.
export async function loadRoleCandidate(roleId: string, candidateId: string) {
  const guard = await requireRole(OPS_ROLES)
  if (!guard.ok) return null
  const [found] = await db.select({ id: schema.roleCandidate.id, stage: schema.roleCandidate.stage, userId: schema.candidate.userId, organizationId: schema.jobRequirement.organizationId })
    .from(schema.roleCandidate)
    .innerJoin(schema.candidate, eq(schema.roleCandidate.candidateId, schema.candidate.id))
    .innerJoin(schema.jobRequirement, eq(schema.roleCandidate.jobRequirementId, schema.jobRequirement.id))
    .where(and(eq(schema.roleCandidate.jobRequirementId, roleId), eq(schema.roleCandidate.candidateId, candidateId), consented()))
  if (!found) return null

  const [profile] = await db.select().from(schema.candidateProfileVersion)
    .where(eq(schema.candidateProfileVersion.candidateId, candidateId))
    .orderBy(desc(schema.candidateProfileVersion.version))
    .limit(1)
  const skills = await db.select().from(schema.candidateSkill).where(eq(schema.candidateSkill.candidateId, candidateId))
  const rubric = await approvedRubric(roleId)
  const match = rubric ? { ...matchCandidate(rubric.skills, skills), rubricVersion: rubric.version, rulesVersion: RULES_VERSION } : null
  return {
    actor: guard.context.user,
    link: found,
    detail: { stage: found.stage, profile: profile ?? null, skills, match },
  }
}
