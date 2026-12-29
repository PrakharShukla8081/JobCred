'use server'

import { z } from 'zod'
import { and, desc, eq, ne } from 'drizzle-orm'

import { db } from '@/lib/db'
import * as schema from '@/lib/db/schema'
import { OPS_ROLES, requireRole } from '@/server/auth-guard'
import { writeAuditEvent } from '@/server/audit'
import { JobRequirementStatusSchema } from '@jobcred/shared'
import { canTransitionRoleStatus, OpsRoleStatusTransitionSchema } from './policy'

export type OpsRoleOperationError = 'UNAUTHENTICATED' | 'FORBIDDEN' | 'INVALID_INPUT' | 'NOT_FOUND' | 'INVALID_TRANSITION'

export type OpsRoleOperationResult<T> =
  | { ok: true; value: T }
  | { ok: false, error: OpsRoleOperationError }

export type OpsRoleQueueItem = typeof schema.jobRequirement.$inferSelect & {
  organizationName: string
}

export type OpsRoleDetail = typeof schema.jobRequirement.$inferSelect & {
  organizationName: string
}

const OpsQueueFiltersSchema = z.object({
  status: JobRequirementStatusSchema.optional(),
  roleFamily: z.string().trim().max(160).optional(),
  organizationId: z.string().trim().min(1).max(128).optional(),
})

export async function listOpsRoleQueue(filtersInput: unknown = {}): Promise<OpsRoleOperationResult<OpsRoleQueueItem[]>> {
  const guard = await requireRole(OPS_ROLES)
  if (!guard.ok) {
    return { ok: false, error: guard.error === 'UNAUTHENTICATED' ? 'UNAUTHENTICATED' : 'FORBIDDEN' }
  }

  const parsed = OpsQueueFiltersSchema.safeParse(filtersInput ?? {})
  if (!parsed.success) return { ok: false, error: 'INVALID_INPUT' }

  let where
  if (parsed.data.status) {
    where = eq(schema.jobRequirement.status, parsed.data.status)
  } else {
    where = ne(schema.jobRequirement.status, 'DRAFT')
  }
  if (parsed.data.roleFamily) {
    where = and(where, eq(schema.jobRequirement.roleFamily, parsed.data.roleFamily))
  }
  if (parsed.data.organizationId) {
    where = and(where, eq(schema.jobRequirement.organizationId, parsed.data.organizationId))
  }

  const rows = await db.select({ role: schema.jobRequirement, organizationName: schema.organization.name })
    .from(schema.jobRequirement)
    .innerJoin(schema.organization, eq(schema.jobRequirement.organizationId, schema.organization.id))
    .where(where)
    .orderBy(desc(schema.jobRequirement.submittedAt), desc(schema.jobRequirement.createdAt), desc(schema.jobRequirement.id))
  const items: OpsRoleQueueItem[] = rows.map(({ role, organizationName }) => ({ ...role, organizationName }))

  return { ok: true, value: items }
}

// Only organizations that have sent a role, for the queue filter.
export async function listQueueOrganizations() {
  const guard = await requireRole(OPS_ROLES)
  if (!guard.ok) return []
  return db.selectDistinct({ id: schema.organization.id, name: schema.organization.name })
    .from(schema.organization)
    .innerJoin(schema.jobRequirement, eq(schema.jobRequirement.organizationId, schema.organization.id))
    .where(ne(schema.jobRequirement.status, 'DRAFT'))
    .orderBy(schema.organization.name)
}

export async function getOpsRoleDetail(roleIdInput: unknown): Promise<OpsRoleOperationResult<OpsRoleDetail>> {
  const parsed = z.object({ roleId: z.string().trim().min(1).max(128) }).safeParse(roleIdInput)
  if (!parsed.success) return { ok: false, error: 'INVALID_INPUT' }

  const guard = await requireRole(OPS_ROLES)
  if (!guard.ok) {
    return { ok: false, error: guard.error === 'UNAUTHENTICATED' ? 'UNAUTHENTICATED' : 'FORBIDDEN' }
  }

  const role = await db.query.jobRequirement.findFirst({
    where: eq(schema.jobRequirement.id, parsed.data.roleId),
  })
  if (!role) return { ok: false, error: 'NOT_FOUND' }

  const organization = await db.query.organization.findFirst({
    where: eq(schema.organization.id, role.organizationId),
  })

  return {
    ok: true,
    value: { ...role, organizationName: organization?.name ?? 'Organization unavailable' },
  }
}

export async function transitionOpsRoleStatus(input: unknown): Promise<OpsRoleOperationResult<{ roleId: string; previousStatus: string; nextStatus: string }>> {
  const parsed = OpsRoleStatusTransitionSchema.safeParse(input)
  if (!parsed.success) return { ok: false, error: 'INVALID_INPUT' }

  const guard = await requireRole(OPS_ROLES)
  if (!guard.ok) {
    return { ok: false, error: guard.error === 'UNAUTHENTICATED' ? 'UNAUTHENTICATED' : 'FORBIDDEN' }
  }

  const role = await db.query.jobRequirement.findFirst({
    where: eq(schema.jobRequirement.id, parsed.data.roleId),
  })
  if (!role) return { ok: false, error: 'NOT_FOUND' }

  if (!canTransitionRoleStatus(role.status, parsed.data.nextStatus)) {
    return { ok: false, error: 'INVALID_TRANSITION' }
  }

  const previousStatus = role.status
  const nextStatus = parsed.data.nextStatus

  const changed = await db.transaction(async (tx) => {
    const updated = await (tx as unknown as {
      update: (table: typeof schema.jobRequirement) => {
        set: (value: unknown) => { where: (predicate: unknown) => { returning: (fields: unknown) => Promise<unknown[]> } }
      }
    }).update(schema.jobRequirement).set({
      status: nextStatus,
      updatedAt: new Date(),
    } as never).where(and(
      eq(schema.jobRequirement.id, parsed.data.roleId),
      eq(schema.jobRequirement.status, previousStatus),
    ) as never).returning({ id: schema.jobRequirement.id })
    if (updated.length === 0) return false

    await writeAuditEvent({
      organizationId: role.organizationId,
      actorUserId: guard.context.user.id,
      actorRole: guard.context.user.role,
      organizationRole: null,
      action: 'ROLE_STATUS_CHANGED',
      entityType: 'job_requirement',
      entityId: role.id,
      subjectUserId: null,
      result: 'SUCCESS',
      metadata: {
        previousStatus,
        nextStatus,
        note: parsed.data.note,
      },
    }, tx as never)
    return true
  })
  if (!changed) return { ok: false, error: 'INVALID_TRANSITION' }

  return { ok: true, value: { roleId: role.id, previousStatus, nextStatus } }
}
