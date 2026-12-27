// Not a 'use server' file: these are only called while rendering employer pages.
import { and, desc, eq, isNull } from 'drizzle-orm'

import { db } from '@/lib/db'
import * as schema from '@/lib/db/schema'
import { writeAuditEvent } from '@/server/audit'
import { requireRole } from '@/server/auth-guard'
import { getOrganizationRole } from '@/server/roles/operations'
import { canShowCandidate, latestAsOf } from './report-policy'

// getOrganizationRole returns a role only to a member of the organization that owns it.
export async function approvedList(roleId: string) {
  const role = await getOrganizationRole({ roleId })
  if (!role.ok) return { ok: false as const, error: role.error }
  const list = await db.query.shortlist.findFirst({
    where: and(
      eq(schema.shortlist.jobRequirementId, roleId),
      eq(schema.shortlist.organizationId, role.value.organizationId),
      eq(schema.shortlist.status, 'APPROVED'),
    ),
  })
  if (!list?.approvedAt) return { ok: false as const, error: 'NOT_READY' as const }
  return { ok: true as const, role: role.value, list, approvedAt: list.approvedAt }
}

export async function hasShortlistReport(roleId: string) {
  return (await approvedList(roleId)).ok
}

export async function getShortlistReport(roleId: string) {
  const found = await approvedList(roleId)
  if (!found.ok) return found
  const guard = await requireRole(['EMPLOYER'])
  if (!guard.ok) return { ok: false as const, error: 'FORBIDDEN' as const }
  const { role, list, approvedAt } = found

  const items = await db.select({
    itemId: schema.shortlistItem.id,
    roleCandidateId: schema.roleCandidate.id,
    candidateId: schema.candidate.id,
    userId: schema.candidate.userId,
    name: schema.user.name,
    email: schema.user.email,
  })
    .from(schema.shortlistItem)
    .innerJoin(schema.roleCandidate, eq(schema.shortlistItem.roleCandidateId, schema.roleCandidate.id))
    .innerJoin(schema.candidate, eq(schema.roleCandidate.candidateId, schema.candidate.id))
    .innerJoin(schema.user, eq(schema.candidate.userId, schema.user.id))
    .where(eq(schema.shortlistItem.shortlistId, list.id))

  const candidates = []
  let withheld = 0
  for (const item of items) {
    // Consent is checked on every view, because it can be withdrawn after approval.
    const consents = await db.select().from(schema.consentRecord)
      .where(and(eq(schema.consentRecord.userId, item.userId), isNull(schema.consentRecord.withdrawnAt)))
    const review = latestAsOf(await db.select().from(schema.reviewerReview)
      .where(eq(schema.reviewerReview.roleCandidateId, item.roleCandidateId)), approvedAt)
    if (!canShowCandidate(consents, roleId) || !review) {
      withheld += 1
      continue
    }
    const profile = latestAsOf(await db.select().from(schema.candidateProfileVersion)
      .where(eq(schema.candidateProfileVersion.candidateId, item.candidateId)), approvedAt)
    const match = review.matchSnapshot as { band: string; rows: { name: string; type: string; result: string }[] }

    const feedback = await db.select({
      id: schema.employerFeedback.id, stage: schema.employerFeedback.stage, comment: schema.employerFeedback.comment,
      createdAt: schema.employerFeedback.createdAt, author: schema.user.name,
    })
      .from(schema.employerFeedback)
      .innerJoin(schema.user, eq(schema.employerFeedback.authorUserId, schema.user.id))
      .where(and(eq(schema.employerFeedback.shortlistItemId, item.itemId), eq(schema.employerFeedback.organizationId, role.organizationId)))
      .orderBy(desc(schema.employerFeedback.createdAt))

    await writeAuditEvent({
      organizationId: role.organizationId, actorUserId: guard.context.user.id, actorRole: 'EMPLOYER',
      action: 'REPORT_VIEWED', entityType: 'shortlist', entityId: list.id,
      subjectUserId: item.userId, result: 'SUCCESS',
    })
    candidates.push({
      id: item.candidateId,
      name: item.name,
      email: item.email,
      headline: profile?.headline ?? '',
      experience: (profile?.experience ?? []) as string[],
      education: (profile?.education ?? []) as string[],
      projects: (profile?.projects ?? []) as string[],
      band: match.band,
      skills: match.rows,
      summary: review.summary,
      reviewedAt: review.createdAt,
      feedback,
    })
  }

  const organization = await db.query.organization.findFirst({ where: eq(schema.organization.id, role.organizationId) })
  return {
    ok: true as const,
    title: role.title,
    organization: organization?.name ?? '',
    approvedAt,
    candidates,
    withheld,
  }
}
