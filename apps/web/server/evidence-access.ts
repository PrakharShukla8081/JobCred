import { and, eq, isNull } from 'drizzle-orm'

import { db } from '@/lib/db'
import * as schema from '@/lib/db/schema'
import { OPS_ROLES, requireRole } from '@/server/auth-guard'
import { isWorkableRole } from './pipeline-policy'

// Only the assigned reviewer, on an open role, while the candidate's consent is active.
export async function assignedReviewerAccess(roleId: string, candidateId: string) {
  const guard = await requireRole(OPS_ROLES)
  if (!guard.ok) return null
  const [found] = await db.select({
    organizationId: schema.jobRequirement.organizationId,
    status: schema.jobRequirement.status,
    reviewerId: schema.roleCandidate.assignedReviewerUserId,
    subjectUserId: schema.candidate.userId,
  })
    .from(schema.roleCandidate)
    .innerJoin(schema.jobRequirement, eq(schema.roleCandidate.jobRequirementId, schema.jobRequirement.id))
    .innerJoin(schema.candidate, eq(schema.roleCandidate.candidateId, schema.candidate.id))
    .where(and(eq(schema.roleCandidate.jobRequirementId, roleId), eq(schema.roleCandidate.candidateId, candidateId)))
  if (!found || found.reviewerId !== guard.context.user.id || !isWorkableRole(found.status)) return null

  const consent = await db.query.consentRecord.findFirst({
    where: and(eq(schema.consentRecord.userId, found.subjectUserId), eq(schema.consentRecord.stage, 'PROCESSING'), isNull(schema.consentRecord.withdrawnAt)),
  })
  return consent ? { actor: guard.context.user, organizationId: found.organizationId, subjectUserId: found.subjectUserId } : null
}
