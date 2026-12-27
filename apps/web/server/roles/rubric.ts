'use server'

import { randomUUID } from 'node:crypto'
import { and, desc, eq } from 'drizzle-orm'
import { RoleRubricSkillsSchema, type RoleRubricSkill } from '@jobcred/shared'

import { db } from '@/lib/db'
import * as schema from '@/lib/db/schema'
import { AIService, MockAIProvider } from '@/server/ai'
import { writeAuditEvent, type AuditAction } from '@/server/audit'
import { OPS_ROLES, requireRole } from '@/server/auth-guard'
import { RubricApproveSchema, RubricRoleIdSchema, RubricSaveSchema, assignSkillSources, canEditRubric } from './rubric-policy'

type RubricError = 'FORBIDDEN' | 'INVALID_INPUT' | 'NOT_FOUND' | 'NOT_EDITABLE' | 'CONFLICT'
type RubricResult = { ok: true } | { ok: false; error: RubricError }
type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0]
type Actor = { id: string; role: string }
type Role = typeof schema.jobRequirement.$inferSelect

async function loadContext(roleId: string) {
  const guard = await requireRole(OPS_ROLES)
  if (!guard.ok) return { ok: false as const, error: 'FORBIDDEN' as const }

  const role = await db.query.jobRequirement.findFirst({ where: eq(schema.jobRequirement.id, roleId) })
  if (!role) return { ok: false as const, error: 'NOT_FOUND' as const }

  const versions = await db.select().from(schema.roleRubric)
    .where(eq(schema.roleRubric.jobRequirementId, role.id))
    .orderBy(desc(schema.roleRubric.version))

  return { ok: true as const, role, versions, actor: { id: guard.context.user.id, role: guard.context.user.role } }
}

function audit(tx: Tx, action: AuditAction, role: Role, actor: Actor, rubricId: string, version: number) {
  return writeAuditEvent({
    organizationId: role.organizationId,
    actorUserId: actor.id,
    actorRole: actor.role,
    action,
    entityType: 'role_rubric',
    entityId: rubricId,
    result: 'SUCCESS',
    metadata: { roleId: role.id, version },
  }, tx as never)
}

export async function getRoleRubrics(input: unknown) {
  const parsed = RubricRoleIdSchema.safeParse(input)
  if (!parsed.success) return { ok: false as const, error: 'INVALID_INPUT' as const }

  const context = await loadContext(parsed.data.roleId)
  if (!context.ok) return context

  return {
    ok: true as const,
    editable: canEditRubric(context.role.status),
    versions: context.versions.map((row) => ({
      id: row.id,
      version: row.version,
      status: row.status,
      skills: RoleRubricSkillsSchema.catch([]).parse(row.skills),
    })),
  }
}

export async function proposeRubric(input: unknown): Promise<RubricResult> {
  const parsed = RubricRoleIdSchema.safeParse(input)
  if (!parsed.success) return { ok: false, error: 'INVALID_INPUT' }

  const context = await loadContext(parsed.data.roleId)
  if (!context.ok) return context
  const { role, versions, actor } = context
  if (!canEditRubric(role.status)) return { ok: false, error: 'NOT_EDITABLE' }
  // A proposal never overwrites an existing draft or approved rubric.
  if (versions.length > 0) return { ok: false, error: 'CONFLICT' }

  const proposal = await new AIService(new MockAIProvider()).proposeRoleSkills({
    title: role.title,
    roleFamily: role.roleFamily,
    experienceMin: role.experienceMin,
    experienceMax: role.experienceMax,
    description: role.description,
    roleBrief: role.roleBrief,
    mandatoryRequirements: role.mandatoryRequirements,
    notes: role.notes,
  })

  const id = randomUUID()
  await db.transaction(async (tx) => {
    await tx.insert(schema.roleRubric).values({
      id,
      jobRequirementId: role.id,
      organizationId: role.organizationId,
      version: 1,
      status: 'DRAFT',
      skills: proposal.skills,
      source: proposal.source,
      aiModel: proposal.aiModel,
      promptVersion: proposal.promptVersion,
      inputHash: proposal.inputHash,
      createdByUserId: actor.id,
    })
    await audit(tx, 'RUBRIC_PROPOSED', role, actor, id, 1)
  })

  return { ok: true }
}

export async function saveRubricDraft(input: unknown): Promise<RubricResult> {
  const parsed = RubricSaveSchema.safeParse(input)
  if (!parsed.success) return { ok: false, error: 'INVALID_INPUT' }

  const context = await loadContext(parsed.data.roleId)
  if (!context.ok) return context
  const { role, versions, actor } = context
  if (!canEditRubric(role.status)) return { ok: false, error: 'NOT_EDITABLE' }

  const latest = versions[0]
  const previous: RoleRubricSkill[] = RoleRubricSkillsSchema.catch([]).parse(latest?.skills ?? [])
  const skills = assignSkillSources(parsed.data.skills, previous)
  const draft = latest?.status === 'DRAFT' ? latest : null
  const id = draft?.id ?? randomUUID()
  const version = draft?.version ?? (latest?.version ?? 0) + 1

  const saved = await db.transaction(async (tx) => {
    if (draft) {
      const updated = await tx.update(schema.roleRubric).set({ skills, source: 'REVIEWER_EDITED' })
        .where(and(eq(schema.roleRubric.id, draft.id), eq(schema.roleRubric.status, 'DRAFT')))
        .returning({ id: schema.roleRubric.id })
      if (updated.length === 0) return false
    } else {
      await tx.insert(schema.roleRubric).values({
        id,
        jobRequirementId: role.id,
        organizationId: role.organizationId,
        version,
        status: 'DRAFT',
        skills,
        source: latest ? 'REVIEWER_EDITED' : 'MANUAL',
        createdByUserId: actor.id,
      })
    }
    await audit(tx, 'RUBRIC_SAVED', role, actor, id, version)
    return true
  })

  return saved ? { ok: true } : { ok: false, error: 'CONFLICT' }
}

export async function approveRubric(input: unknown): Promise<RubricResult> {
  const parsed = RubricApproveSchema.safeParse(input)
  if (!parsed.success) return { ok: false, error: 'INVALID_INPUT' }

  const context = await loadContext(parsed.data.roleId)
  if (!context.ok) return context
  const { role, versions, actor } = context
  if (!canEditRubric(role.status)) return { ok: false, error: 'NOT_EDITABLE' }

  const draft = versions.find((row) => row.id === parsed.data.rubricId && row.status === 'DRAFT')
  if (!draft) return { ok: false, error: 'CONFLICT' }

  const approved = await db.transaction(async (tx) => {
    // Lock and re-check the draft first, so that an earlier approval is not superseded for nothing.
    const [current] = await tx.select({ status: schema.roleRubric.status }).from(schema.roleRubric)
      .where(eq(schema.roleRubric.id, draft.id))
      .for('update')
    if (current?.status !== 'DRAFT') return false
    await tx.update(schema.roleRubric).set({ status: 'SUPERSEDED' })
      .where(and(eq(schema.roleRubric.jobRequirementId, role.id), eq(schema.roleRubric.status, 'APPROVED')))
    await tx.update(schema.roleRubric).set({ status: 'APPROVED', approvedByUserId: actor.id, approvedAt: new Date() })
      .where(and(eq(schema.roleRubric.id, draft.id), eq(schema.roleRubric.status, 'DRAFT')))
    await audit(tx, 'RUBRIC_APPROVED', role, actor, draft.id, draft.version)
    return true
  })

  return approved ? { ok: true } : { ok: false, error: 'CONFLICT' }
}
