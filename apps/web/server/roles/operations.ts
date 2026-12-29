'use server'

import crypto from 'node:crypto'
import { and, eq } from 'drizzle-orm'
import { z } from 'zod'

import { db } from '@/lib/db'
import * as schema from '@/lib/db/schema'
import { auth } from '@/server/auth'
import { requireRole } from '@/server/auth-guard'
import { evaluateOrganizationScope, isOrganizationRole } from '@/server/organizations/policy'
import { writeAuditEvent } from '@/server/audit'
import { canEmployerEditRole, canEmployerSubmitRole, parseRoleDraftInput, storedRoleToSubmitInput } from './policy'

type RoleInsertExecutor = {
  insert: (table: typeof schema.jobRequirement) => { values: (value: unknown) => Promise<unknown> | unknown }
}

type RoleUpdateExecutor = {
  update: (table: typeof schema.jobRequirement) => {
    set: (value: unknown) => { where: (predicate: unknown) => Promise<unknown> & { returning: (fields: unknown) => Promise<unknown[]> } }
  }
}

export type RoleOperationError =
  | 'UNAUTHENTICATED'
  | 'FORBIDDEN'
  | 'NO_MEMBERSHIP'
  | 'INVALID_INPUT'
  | 'NOT_FOUND'
  | 'NOT_DRAFT'

export type RoleOperationResult<T> =
  | { ok: true; value: T }
  | { ok: false; error: RoleOperationError }

async function getEmployerContext() {
  const guard = await requireRole(['EMPLOYER'])
  if (!guard.ok) return guard

  const { headers } = await import('next/headers')
  const session = await auth.api.getSession({ headers: await headers() })
  const activeOrganizationId = session?.session.activeOrganizationId

  let member
  if (typeof activeOrganizationId === 'string' && activeOrganizationId) {
    member = await db.query.member.findFirst({
      where: and(
        eq(schema.member.organizationId, activeOrganizationId),
        eq(schema.member.userId, guard.context.user.id),
      ),
    })
  } else {
    member = await db.query.member.findFirst({
      where: eq(schema.member.userId, guard.context.user.id),
    })
  }

  if (!member) return { ok: false as const, error: 'NO_MEMBERSHIP' as const }

  const organization = await db.query.organization.findFirst({ where: eq(schema.organization.id, member.organizationId) })
  if (organization?.status === 'SUSPENDED') return { ok: false as const, error: 'FORBIDDEN' as const }

  const scope = evaluateOrganizationScope({
    organizationId: member.organizationId,
    activeMember: { organizationId: member.organizationId, userId: member.userId, role: member.role },
    allowedOrganizationRoles: ['owner', 'admin', 'member'],
    platformRole: 'EMPLOYER',
  })

  if (!scope.ok) return { ok: false as const, error: 'NO_MEMBERSHIP' as const }
  if (!isOrganizationRole(member.role)) return { ok: false as const, error: 'NO_MEMBERSHIP' as const }
  return { ok: true as const, context: { ...guard.context, organizationId: member.organizationId, organizationRole: member.role } }
}

export async function listOrganizationRoles(): Promise<RoleOperationResult<typeof schema.jobRequirement.$inferSelect[]>> {
  const context = await getEmployerContext()
  if (!context.ok) return { ok: false, error: context.error === 'UNAUTHENTICATED' ? 'UNAUTHENTICATED' : context.error === 'FORBIDDEN' ? 'FORBIDDEN' : 'NO_MEMBERSHIP' }

  const roles = await db.query.jobRequirement.findMany({
    where: eq(schema.jobRequirement.organizationId, context.context.organizationId),
    orderBy: (table, { desc }) => [desc(table.createdAt)],
  })
  return { ok: true, value: roles }
}

export async function getOrganizationRole(roleIdInput: unknown): Promise<RoleOperationResult<typeof schema.jobRequirement.$inferSelect>> {
  const parsed = z.object({ roleId: z.string().trim().min(1) }).safeParse(roleIdInput)
  if (!parsed.success) return { ok: false, error: 'INVALID_INPUT' }

  const context = await getEmployerContext()
  if (!context.ok) return { ok: false, error: context.error === 'UNAUTHENTICATED' ? 'UNAUTHENTICATED' : context.error === 'FORBIDDEN' ? 'FORBIDDEN' : 'NO_MEMBERSHIP' }

  const role = await db.query.jobRequirement.findFirst({
    where: and(
      eq(schema.jobRequirement.id, parsed.data.roleId),
      eq(schema.jobRequirement.organizationId, context.context.organizationId),
    ),
  })
  if (!role) return { ok: false, error: 'NOT_FOUND' }
  return { ok: true, value: role }
}

export async function createDraftRole(input: unknown): Promise<RoleOperationResult<{ roleId: string }>> {
  const parsed = parseRoleDraftInput(input)
  if (!parsed.success) return { ok: false, error: 'INVALID_INPUT' }

  const context = await getEmployerContext()
  if (!context.ok) return { ok: false, error: context.error === 'UNAUTHENTICATED' ? 'UNAUTHENTICATED' : context.error === 'FORBIDDEN' ? 'FORBIDDEN' : 'NO_MEMBERSHIP' }

  const roleId = crypto.randomUUID()
  await db.transaction(async (tx) => {
    await (tx as unknown as RoleInsertExecutor).insert(schema.jobRequirement).values({
      id: roleId,
      organizationId: context.context.organizationId,
      createdByUserId: context.context.user.id,
      title: parsed.data.title,
      roleFamily: parsed.data.roleFamily,
      locationMode: parsed.data.locationMode ?? null,
      location: parsed.data.location ?? null,
      experienceMin: parsed.data.experienceMin ?? null,
      experienceMax: parsed.data.experienceMax ?? null,
      employmentType: parsed.data.employmentType ?? null,
      description: parsed.data.description,
      roleBrief: parsed.data.roleBrief,
      mandatoryRequirements: parsed.data.mandatoryRequirements,
      notes: parsed.data.notes,
      status: 'DRAFT',
      submittedAt: null,
    } as never)

    await writeAuditEvent({
      organizationId: context.context.organizationId,
      actorUserId: context.context.user.id,
      actorRole: 'EMPLOYER',
      organizationRole: context.context.organizationRole,
      action: 'ROLE_CREATED',
      entityType: 'job_requirement',
      entityId: roleId,
      subjectUserId: null,
      result: 'SUCCESS',
      metadata: { status: 'DRAFT' },
    }, tx as never)
  })

  return { ok: true, value: { roleId } }
}

export async function updateDraftRole(roleIdInput: unknown, input: unknown): Promise<RoleOperationResult<{ roleId: string }>> {
  const parsedId = z.object({ roleId: z.string().trim().min(1) }).safeParse(roleIdInput)
  if (!parsedId.success) return { ok: false, error: 'INVALID_INPUT' }
  const parsed = parseRoleDraftInput(input)
  if (!parsed.success) return { ok: false, error: 'INVALID_INPUT' }

  const context = await getEmployerContext()
  if (!context.ok) return { ok: false, error: context.error === 'UNAUTHENTICATED' ? 'UNAUTHENTICATED' : context.error === 'FORBIDDEN' ? 'FORBIDDEN' : 'NO_MEMBERSHIP' }

  const role = await db.query.jobRequirement.findFirst({
    where: and(
      eq(schema.jobRequirement.id, parsedId.data.roleId),
      eq(schema.jobRequirement.organizationId, context.context.organizationId),
    ),
  })
  if (!role) return { ok: false, error: 'NOT_FOUND' }
  if (!canEmployerEditRole(role.status)) return { ok: false, error: 'NOT_DRAFT' }

  const saved = await db.transaction(async (tx) => {
    const updated = await (tx as unknown as RoleUpdateExecutor).update(schema.jobRequirement).set({
      title: parsed.data.title,
      roleFamily: parsed.data.roleFamily,
      locationMode: parsed.data.locationMode ?? null,
      location: parsed.data.location ?? null,
      experienceMin: parsed.data.experienceMin ?? null,
      experienceMax: parsed.data.experienceMax ?? null,
      employmentType: parsed.data.employmentType ?? null,
      description: parsed.data.description,
      roleBrief: parsed.data.roleBrief,
      mandatoryRequirements: parsed.data.mandatoryRequirements,
      notes: parsed.data.notes,
      updatedAt: new Date(),
    } as never).where(and(
      eq(schema.jobRequirement.id, parsedId.data.roleId),
      eq(schema.jobRequirement.organizationId, context.context.organizationId),
      // Checked again here, because the role may have been submitted since it was read.
      eq(schema.jobRequirement.status, 'DRAFT'),
    )).returning({ id: schema.jobRequirement.id })
    if (updated.length === 0) return false

    await writeAuditEvent({
      organizationId: context.context.organizationId,
      actorUserId: context.context.user.id,
      actorRole: 'EMPLOYER',
      organizationRole: context.context.organizationRole,
      action: 'ROLE_UPDATED',
      entityType: 'job_requirement',
      entityId: parsedId.data.roleId,
      subjectUserId: null,
      result: 'SUCCESS',
      metadata: { status: 'DRAFT' },
    }, tx as never)
    return true
  })
  if (!saved) return { ok: false, error: 'NOT_DRAFT' }

  return { ok: true, value: { roleId: parsedId.data.roleId } }
}

export async function submitRole(roleIdInput: unknown): Promise<RoleOperationResult<{ roleId: string }>> {
  const parsedId = z.object({ roleId: z.string().trim().min(1) }).safeParse(roleIdInput)
  if (!parsedId.success) return { ok: false, error: 'INVALID_INPUT' }

  const context = await getEmployerContext()
  if (!context.ok) return { ok: false, error: context.error === 'UNAUTHENTICATED' ? 'UNAUTHENTICATED' : context.error === 'FORBIDDEN' ? 'FORBIDDEN' : 'NO_MEMBERSHIP' }

  const role = await db.query.jobRequirement.findFirst({
    where: and(
      eq(schema.jobRequirement.id, parsedId.data.roleId),
      eq(schema.jobRequirement.organizationId, context.context.organizationId),
    ),
  })
  if (!role) return { ok: false, error: 'NOT_FOUND' }
  if (!canEmployerSubmitRole(role.status, storedRoleToSubmitInput(role))) return { ok: false, error: role.status === 'DRAFT' ? 'INVALID_INPUT' : 'NOT_DRAFT' }

  const submittedAt = new Date()
  const submitted = await db.transaction(async (tx) => {
    const updated = await (tx as unknown as RoleUpdateExecutor).update(schema.jobRequirement).set({ status: 'SUBMITTED', submittedAt, updatedAt: submittedAt }).where(and(
      eq(schema.jobRequirement.id, parsedId.data.roleId),
      eq(schema.jobRequirement.organizationId, context.context.organizationId),
      eq(schema.jobRequirement.status, 'DRAFT'),
    ) as never).returning({ id: schema.jobRequirement.id })
    if (updated.length === 0) return false

    await writeAuditEvent({
      organizationId: context.context.organizationId,
      actorUserId: context.context.user.id,
      actorRole: 'EMPLOYER',
      organizationRole: context.context.organizationRole,
      action: 'ROLE_SUBMITTED',
      entityType: 'job_requirement',
      entityId: parsedId.data.roleId,
      subjectUserId: null,
      result: 'SUCCESS',
      metadata: { status: 'SUBMITTED' },
    }, tx as never)
    return true
  })
  if (!submitted) return { ok: false, error: 'NOT_DRAFT' }

  return { ok: true, value: { roleId: parsedId.data.roleId } }
}
