'use server'

import { randomUUID } from 'node:crypto'
import { and, eq } from 'drizzle-orm'

import { db } from '@/lib/db'
import * as schema from '@/lib/db/schema'
import { writeAuditEvent } from '@/server/audit'
import { assignedReviewerAccess } from './evidence-access'
import { EvidenceSchema } from './evidence-policy'

export async function setEvidenceStatus(input: unknown) {
  const parsed = EvidenceSchema.safeParse(input)
  if (!parsed.success) return { ok: false }
  const { roleId, candidateId, skillId, status, note } = parsed.data
  const access = await assignedReviewerAccess(roleId, candidateId)
  if (!access) return { ok: false }

  return db.transaction(async (tx) => {
    const [skill] = await tx.select().from(schema.candidateSkill)
      .where(and(eq(schema.candidateSkill.id, skillId), eq(schema.candidateSkill.candidateId, candidateId)))
    // An assessed result is not overwritten by a document check.
    if (!skill || skill.evidenceStatus === 'ASSESSED') return { ok: false }

    await tx.update(schema.candidateSkill).set({ evidenceStatus: status }).where(eq(schema.candidateSkill.id, skillId))
    await tx.insert(schema.evidence).values({ id: randomUUID(), candidateSkillId: skillId, kind: 'REVIEWER_CHECK', description: note })
    await writeAuditEvent({
      organizationId: access.organizationId, actorUserId: access.actor.id, actorRole: access.actor.role,
      action: 'EVIDENCE_STATUS_CHANGED', entityType: 'candidate_skill', entityId: skillId,
      subjectUserId: access.subjectUserId, result: 'SUCCESS', metadata: { from: skill.evidenceStatus, to: status },
    }, tx as never)
    return { ok: true }
  })
}
