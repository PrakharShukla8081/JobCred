'use server'

import { asc, eq, inArray } from 'drizzle-orm'

import { db } from '@/lib/db'
import * as schema from '@/lib/db/schema'
import { writeAuditEvent } from '@/server/audit'
import { ADMIN_ONLY, OPS_ROLES, requireRole } from '@/server/auth-guard'
import { StaffChangeSchema, reviewerChange, type StaffError } from './staff-policy'

type Result = { ok: true } | { ok: false; error: 'FORBIDDEN' | 'INVALID_INPUT' | StaffError }

export async function getStaff() {
  const guard = await requireRole(ADMIN_ONLY)
  if (!guard.ok) return null
  return db.select({ id: schema.user.id, name: schema.user.name, email: schema.user.email, role: schema.user.role, twoFactorEnabled: schema.user.twoFactorEnabled })
    .from(schema.user)
    .where(inArray(schema.user.role, [...OPS_ROLES]))
    .orderBy(asc(schema.user.role), asc(schema.user.name))
}

export async function changeReviewerAccess(input: unknown): Promise<Result> {
  const guard = await requireRole(ADMIN_ONLY)
  if (!guard.ok) return { ok: false, error: 'FORBIDDEN' }
  const parsed = StaffChangeSchema.safeParse(input)
  if (!parsed.success) return { ok: false, error: 'INVALID_INPUT' }
  const { email, action } = parsed.data

  return db.transaction(async (tx): Promise<Result> => {
    const [account] = await tx.select().from(schema.user).where(eq(schema.user.email, email)).for('update')
    const [candidate] = account ? await tx.select({ id: schema.candidate.id }).from(schema.candidate).where(eq(schema.candidate.userId, account.id)) : []
    const [member] = account ? await tx.select({ id: schema.member.id }).from(schema.member).where(eq(schema.member.userId, account.id)) : []
    const change = reviewerChange(action, account ? { ...account, hasCandidateData: Boolean(candidate), isMember: Boolean(member) } : null)
    if (!change.ok) return change

    await tx.update(schema.user).set({ role: change.role }).where(eq(schema.user.id, account.id))
    // Sign the person out everywhere, so that the new access starts with a fresh sign-in.
    await tx.delete(schema.session).where(eq(schema.session.userId, account.id))
    if (action === 'REVOKE') {
      // Open work goes back to the queue. Finished reviews keep their author.
      await tx.update(schema.roleCandidate).set({ assignedReviewerUserId: null }).where(eq(schema.roleCandidate.assignedReviewerUserId, account.id))
    }
    await writeAuditEvent({
      actorUserId: guard.context.user.id, actorRole: 'ADMIN', action: 'USER_ROLE_CHANGED',
      entityType: 'user', entityId: account.id, subjectUserId: account.id, result: 'SUCCESS',
      metadata: { from: account.role, to: change.role },
    }, tx as never)
    return { ok: true }
  })
}
