'use server'

import { randomUUID } from 'node:crypto'
import { desc, eq, ne } from 'drizzle-orm'

import { db } from '@/lib/db'
import * as schema from '@/lib/db/schema'
import { writeAuditEvent } from '@/server/audit'
import { ADMIN_ONLY, requireRole } from '@/server/auth-guard'
import { BillingSchema } from './billing-policy'

type Result = { ok: true } | { ok: false; error: 'FORBIDDEN' | 'INVALID_INPUT' | 'CONFLICT' }

// Manual record keeping only: no card or payment processing.
export async function getBillingRows() {
  const guard = await requireRole(ADMIN_ONLY)
  if (!guard.ok) return null

  return db.select({
    roleId: schema.jobRequirement.id,
    title: schema.jobRequirement.title,
    roleStatus: schema.jobRequirement.status,
    organization: schema.organization.name,
    billing: schema.pilotBilling,
  })
    .from(schema.jobRequirement)
    .innerJoin(schema.organization, eq(schema.jobRequirement.organizationId, schema.organization.id))
    .leftJoin(schema.pilotBilling, eq(schema.pilotBilling.jobRequirementId, schema.jobRequirement.id))
    .where(ne(schema.jobRequirement.status, 'DRAFT'))
    .orderBy(desc(schema.jobRequirement.createdAt))
    .limit(100)
}

export async function saveBilling(input: unknown): Promise<Result> {
  const guard = await requireRole(ADMIN_ONLY)
  if (!guard.ok) return { ok: false, error: 'FORBIDDEN' }
  const parsed = BillingSchema.safeParse(input)
  if (!parsed.success) return { ok: false, error: 'INVALID_INPUT' }
  const { roleId, ...values } = parsed.data
  const actorUserId = guard.context.user.id

  return db.transaction(async (tx): Promise<Result> => {
    // Locking the role serialises two saves for it, including the first one.
    const [role] = await tx.select({ organizationId: schema.jobRequirement.organizationId, status: schema.jobRequirement.status })
      .from(schema.jobRequirement)
      .where(eq(schema.jobRequirement.id, roleId))
      .for('update')
    if (!role || role.status === 'DRAFT') return { ok: false, error: 'CONFLICT' }

    const [current] = await tx.select().from(schema.pilotBilling).where(eq(schema.pilotBilling.jobRequirementId, roleId))
    const id = current?.id ?? randomUUID()
    if (current) {
      await tx.update(schema.pilotBilling)
        .set({ ...values, updatedByUserId: actorUserId })
        .where(eq(schema.pilotBilling.id, id))
    } else {
      await tx.insert(schema.pilotBilling).values({
        id, jobRequirementId: roleId, organizationId: role.organizationId, ...values, updatedByUserId: actorUserId,
      })
    }
    await writeAuditEvent({
      organizationId: role.organizationId, actorUserId, actorRole: 'ADMIN', action: 'BILLING_UPDATED',
      entityType: 'pilot_billing', entityId: id, result: 'SUCCESS',
      metadata: {
        from: current ? { status: current.status, feeInr: current.feeInr, invoiceReference: current.invoiceReference } : null,
        to: values,
      },
    }, tx as never)
    return { ok: true }
  })
}
