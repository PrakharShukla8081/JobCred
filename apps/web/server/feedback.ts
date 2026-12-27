'use server'

import { randomUUID } from 'node:crypto'
import { and, eq, isNull } from 'drizzle-orm'

import { db } from '@/lib/db'
import * as schema from '@/lib/db/schema'
import { writeAuditEvent } from '@/server/audit'
import { requireRole } from '@/server/auth-guard'
import { approvedList } from '@/server/report'
import { FeedbackSchema } from './feedback-policy'
import { canShowCandidate } from './report-policy'

// Allowed only for a candidate the employer can currently see in its own approved report.
export async function addEmployerFeedback(input: unknown) {
  const parsed = FeedbackSchema.safeParse(input)
  if (!parsed.success) return { ok: false }
  const { roleId, candidateId, stage, comment } = parsed.data
  const guard = await requireRole(['EMPLOYER'])
  if (!guard.ok) return { ok: false }
  const found = await approvedList(roleId)
  if (!found.ok) return { ok: false }

  const [item] = await db.select({ id: schema.shortlistItem.id, userId: schema.candidate.userId })
    .from(schema.shortlistItem)
    .innerJoin(schema.roleCandidate, eq(schema.shortlistItem.roleCandidateId, schema.roleCandidate.id))
    .innerJoin(schema.candidate, eq(schema.roleCandidate.candidateId, schema.candidate.id))
    .where(and(eq(schema.shortlistItem.shortlistId, found.list.id), eq(schema.candidate.id, candidateId)))
  if (!item) return { ok: false }
  const consents = await db.select().from(schema.consentRecord)
    .where(and(eq(schema.consentRecord.userId, item.userId), isNull(schema.consentRecord.withdrawnAt)))
  if (!canShowCandidate(consents, roleId)) return { ok: false }

  await db.transaction(async (tx) => {
    const id = randomUUID()
    await tx.insert(schema.employerFeedback).values({
      id, shortlistItemId: item.id, organizationId: found.role.organizationId, authorUserId: guard.context.user.id, stage, comment,
    })
    // The comment is not copied into the audit log.
    await writeAuditEvent({
      organizationId: found.role.organizationId, actorUserId: guard.context.user.id, actorRole: 'EMPLOYER',
      action: 'EMPLOYER_FEEDBACK_RECORDED', entityType: 'employer_feedback', entityId: id,
      subjectUserId: item.userId, result: 'SUCCESS', metadata: { stage },
    }, tx as never)
  })
  return { ok: true }
}
