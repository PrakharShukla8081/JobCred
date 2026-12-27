'use server'

import { randomUUID } from 'node:crypto'
import { and, desc, eq, exists, inArray, isNull, notInArray } from 'drizzle-orm'

import { RoleRubricSkillsSchema } from '@jobcred/shared'

import { db } from '@/lib/db'
import * as schema from '@/lib/db/schema'
import { writeAuditEvent } from '@/server/audit'
import { OPS_ROLES, requireRole } from '@/server/auth-guard'
import { RULES_VERSION, matchCandidate } from './matching'
import { AddCandidateSchema, SearchSchema, StageSchema, isWorkableRole, matchesSearch } from './pipeline-policy'

// Only candidates with active processing consent are ever listed or changed.
const consented = () => exists(
  db.select({ id: schema.consentRecord.id }).from(schema.consentRecord).where(and(
    eq(schema.consentRecord.userId, schema.candidate.userId),
    eq(schema.consentRecord.stage, 'PROCESSING'),
    isNull(schema.consentRecord.withdrawnAt),
  )),
)

async function latestHeadlines(candidateIds: string[]) {
  const headlines = new Map<string, string>()
  if (candidateIds.length === 0) return headlines
  const versions = await db.select().from(schema.candidateProfileVersion)
    .where(inArray(schema.candidateProfileVersion.candidateId, candidateIds))
    .orderBy(desc(schema.candidateProfileVersion.version))
  for (const item of versions) if (!headlines.has(item.candidateId)) headlines.set(item.candidateId, item.headline)
  return headlines
}

async function approvedRubric(roleId: string) {
  const [rubric] = await db.select().from(schema.roleRubric)
    .where(and(eq(schema.roleRubric.jobRequirementId, roleId), eq(schema.roleRubric.status, 'APPROVED')))
    .orderBy(desc(schema.roleRubric.version))
    .limit(1)
  if (!rubric) return null
  const skills = RoleRubricSkillsSchema.safeParse(rubric.skills)
  return skills.success ? { version: rubric.version, skills: skills.data } : null
}

export async function getRoleWorkspace(roleId: string, searchInput: unknown = {}) {
  const guard = await requireRole(OPS_ROLES)
  if (!guard.ok) return null
  const role = await db.query.jobRequirement.findFirst({ where: eq(schema.jobRequirement.id, roleId) })
  if (!role || role.status === 'DRAFT') return null

  const rows = await db.select({ candidateId: schema.roleCandidate.candidateId, stage: schema.roleCandidate.stage })
    .from(schema.roleCandidate)
    .innerJoin(schema.candidate, eq(schema.roleCandidate.candidateId, schema.candidate.id))
    .where(and(eq(schema.roleCandidate.jobRequirementId, roleId), consented()))
    .orderBy(desc(schema.roleCandidate.createdAt))

  const added = db.select({ id: schema.roleCandidate.candidateId }).from(schema.roleCandidate)
    .where(eq(schema.roleCandidate.jobRequirementId, roleId))
  const available = await db.select({ candidateId: schema.candidate.id }).from(schema.candidate)
    .where(and(notInArray(schema.candidate.id, added), consented()))
    .orderBy(desc(schema.candidate.createdAt))
    .limit(500)

  const ids = rows.map((row) => row.candidateId)
  const headlines = await latestHeadlines([...ids, ...available.map((item) => item.candidateId)])
  const allIds = [...ids, ...available.map((item) => item.candidateId)]
  const skills = allIds.length ? await db.select().from(schema.candidateSkill).where(inArray(schema.candidateSkill.candidateId, allIds)) : []
  const skillsOf = (candidateId: string) => skills.filter((skill) => skill.candidateId === candidateId).map((skill) => skill.name)

  const search = SearchSchema.parse(searchInput)
  if (search.skill || search.keyword) {
    // The search is logged without the typed text, which could contain a name.
    await writeAuditEvent({
      organizationId: role.organizationId, actorUserId: guard.context.user.id, actorRole: guard.context.user.role,
      action: 'CANDIDATE_SEARCHED', entityType: 'job_requirement', entityId: roleId, result: 'SUCCESS',
      metadata: { bySkill: Boolean(search.skill), byKeyword: Boolean(search.keyword) },
    })
  }

  const rubric = await approvedRubric(roleId)

  return {
    title: role.title,
    rubricVersion: rubric?.version ?? null,
    workable: isWorkableRole(role.status),
    search,
    candidates: rows
      .map((row) => ({
        ...row,
        headline: headlines.get(row.candidateId) ?? '',
        skills: skillsOf(row.candidateId),
        band: rubric ? matchCandidate(rubric.skills, skills.filter((skill) => skill.candidateId === row.candidateId)).band : null,
      }))
      .filter((item) => matchesSearch(item, search)),
    available: available
      .map((item) => ({ ...item, headline: headlines.get(item.candidateId) ?? '', skills: skillsOf(item.candidateId) }))
      .filter((item) => matchesSearch(item, search)),
  }
}

async function context(roleId: string, candidateId: string) {
  const guard = await requireRole(OPS_ROLES)
  if (!guard.ok) return null
  const role = await db.query.jobRequirement.findFirst({ where: eq(schema.jobRequirement.id, roleId) })
  if (!role || !isWorkableRole(role.status)) return null
  const [eligible] = await db.select({ userId: schema.candidate.userId }).from(schema.candidate)
    .where(and(eq(schema.candidate.id, candidateId), consented()))
  if (!eligible) return null
  return { actor: guard.context.user, organizationId: role.organizationId, subjectUserId: eligible.userId }
}

export async function addRoleCandidate(input: unknown) {
  const parsed = AddCandidateSchema.safeParse(input)
  if (!parsed.success) return { ok: false }
  const { roleId, candidateId } = parsed.data
  const found = await context(roleId, candidateId)
  if (!found) return { ok: false }

  return db.transaction(async (tx) => {
    const id = randomUUID()
    const created = await tx.insert(schema.roleCandidate)
      .values({ id, jobRequirementId: roleId, candidateId, addedByUserId: found.actor.id })
      .onConflictDoNothing()
      .returning({ id: schema.roleCandidate.id })
    if (created.length === 0) return { ok: false }
    await writeAuditEvent({
      organizationId: found.organizationId, actorUserId: found.actor.id, actorRole: found.actor.role,
      action: 'ROLE_CANDIDATE_ADDED', entityType: 'role_candidate', entityId: id,
      subjectUserId: found.subjectUserId, result: 'SUCCESS',
    }, tx as never)
    return { ok: true }
  })
}

export async function setRoleCandidateStage(input: unknown) {
  const parsed = StageSchema.safeParse(input)
  if (!parsed.success) return { ok: false }
  const { roleId, candidateId, stage } = parsed.data
  const found = await context(roleId, candidateId)
  if (!found) return { ok: false }

  return db.transaction(async (tx) => {
    const [updated] = await tx.update(schema.roleCandidate).set({ stage })
      .where(and(eq(schema.roleCandidate.jobRequirementId, roleId), eq(schema.roleCandidate.candidateId, candidateId)))
      .returning({ id: schema.roleCandidate.id })
    if (!updated) return { ok: false }
    await writeAuditEvent({
      organizationId: found.organizationId, actorUserId: found.actor.id, actorRole: found.actor.role,
      action: 'ROLE_CANDIDATE_STAGE_CHANGED', entityType: 'role_candidate', entityId: updated.id,
      subjectUserId: found.subjectUserId, result: 'SUCCESS', metadata: { stage },
    }, tx as never)
    return { ok: true }
  })
}

// Detail is available only for a candidate already added to this role.
export async function getRoleCandidate(roleId: string, candidateId: string, logView = true) {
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
  if (logView) await writeAuditEvent({
    organizationId: found.organizationId, actorUserId: guard.context.user.id, actorRole: guard.context.user.role,
    action: 'CANDIDATE_VIEWED', entityType: 'role_candidate', entityId: found.id, subjectUserId: found.userId, result: 'SUCCESS',
  })
  const rubric = await approvedRubric(roleId)
  const match = rubric ? { ...matchCandidate(rubric.skills, skills), rubricVersion: rubric.version, rulesVersion: RULES_VERSION } : null
  return { stage: found.stage, profile: profile ?? null, skills, match }
}
