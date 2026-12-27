'use server'

import { randomUUID } from 'node:crypto'
import { and, desc, eq, inArray } from 'drizzle-orm'

import { db } from '@/lib/db'
import * as schema from '@/lib/db/schema'
import { writeAuditEvent } from '@/server/audit'
import { loadRoleCandidate } from '@/server/pipeline-data'
import { OPS_ROLES, requireRole } from '@/server/auth-guard'
import { isWorkableRole } from './pipeline-policy'
import { AssignSchema, ReviewSchema, canAssign, coversRubric } from './review-policy'

// loadRoleCandidate already enforces the ops role, active consent and membership of the role.
async function load(roleId: string, candidateId: string) {
  const guard = await requireRole(OPS_ROLES)
  if (!guard.ok) return null
  const detail = (await loadRoleCandidate(roleId, candidateId))?.detail
  if (!detail) return null
  const role = await db.query.jobRequirement.findFirst({ where: eq(schema.jobRequirement.id, roleId) })
  const link = await db.query.roleCandidate.findFirst({
    where: and(eq(schema.roleCandidate.jobRequirementId, roleId), eq(schema.roleCandidate.candidateId, candidateId)),
  })
  if (!role || !link) return null
  return { actor: guard.context.user, detail, role, link }
}

export async function getReviewPanel(roleId: string, candidateId: string) {
  const found = await load(roleId, candidateId)
  if (!found) return null
  const { actor, detail, role, link } = found

  const reviews = await db.select({ review: schema.reviewerReview, author: schema.user.name })
    .from(schema.reviewerReview)
    .innerJoin(schema.user, eq(schema.reviewerReview.reviewerUserId, schema.user.id))
    .where(eq(schema.reviewerReview.roleCandidateId, link.id))
    .orderBy(desc(schema.reviewerReview.createdAt))
  const team = await db.select({ id: schema.user.id, name: schema.user.name }).from(schema.user)
    .where(inArray(schema.user.role, [...OPS_ROLES]))
  const workable = isWorkableRole(role.status)

  return {
    reviews,
    assignedName: team.find((member) => member.id === link.assignedReviewerUserId)?.name ?? null,
    assignOptions: workable ? team.filter((member) => canAssign(actor, link.assignedReviewerUserId, member.id)) : [],
    canCheckEvidence: workable && link.assignedReviewerUserId === actor.id,
    skills: workable && link.assignedReviewerUserId === actor.id ? detail.match?.rows.map((row) => row.name) ?? [] : [],
  }
}

export async function assignReviewer(input: unknown) {
  const parsed = AssignSchema.safeParse(input)
  if (!parsed.success) return { ok: false }
  const { roleId, candidateId, reviewerUserId } = parsed.data
  const found = await load(roleId, candidateId)
  if (!found || !isWorkableRole(found.role.status)) return { ok: false }
  if (!canAssign(found.actor, found.link.assignedReviewerUserId, reviewerUserId)) return { ok: false }
  const target = await db.query.user.findFirst({ where: eq(schema.user.id, reviewerUserId) })
  if (!target || !(OPS_ROLES as readonly string[]).includes(target.role ?? '')) return { ok: false }

  await db.transaction(async (tx) => {
    await tx.update(schema.roleCandidate).set({ assignedReviewerUserId: reviewerUserId }).where(eq(schema.roleCandidate.id, found.link.id))
    await writeAuditEvent({
      organizationId: found.role.organizationId, actorUserId: found.actor.id, actorRole: found.actor.role,
      action: 'REVIEWER_ASSIGNED', entityType: 'role_candidate', entityId: found.link.id, result: 'SUCCESS',
      metadata: { reviewerUserId },
    }, tx as never)
  })
  return { ok: true }
}

// Reviews are never edited. A correction is a new review, so the history stays.
export async function submitReview(input: unknown) {
  const parsed = ReviewSchema.safeParse(input)
  if (!parsed.success) return { ok: false }
  const { roleId, candidateId, ratings, summary } = parsed.data
  const found = await load(roleId, candidateId)
  if (!found || !isWorkableRole(found.role.status)) return { ok: false }
  const { actor, detail, role, link } = found
  const match = detail.match
  if (!match || link.assignedReviewerUserId !== actor.id || !coversRubric(match.rows, ratings)) return { ok: false }

  await db.transaction(async (tx) => {
    const id = randomUUID()
    await tx.insert(schema.reviewerReview).values({
      id, roleCandidateId: link.id, reviewerUserId: actor.id, rubricVersion: match.rubricVersion,
      ratings, summary, matchSnapshot: match,
    })
    await tx.update(schema.roleCandidate).set({ stage: 'REVIEWED' }).where(eq(schema.roleCandidate.id, link.id))
    await writeAuditEvent({
      organizationId: role.organizationId, actorUserId: actor.id, actorRole: actor.role,
      action: 'REVIEW_COMPLETED', entityType: 'reviewer_review', entityId: id, result: 'SUCCESS',
      metadata: { rubricVersion: match.rubricVersion },
    }, tx as never)
  })
  return { ok: true }
}
