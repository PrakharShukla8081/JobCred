'use server'

import { randomUUID } from 'node:crypto'
import { and, desc, eq, exists, isNull, sql } from 'drizzle-orm'

import { db } from '@/lib/db'
import * as schema from '@/lib/db/schema'
import { writeAuditEvent } from '@/server/audit'
import { notifyLater, sendShortlistReady, sendSharingRequest } from '@/server/notifications'
import { ADMIN_ONLY, OPS_ROLES, requireRole } from '@/server/auth-guard'
import { consented } from './pipeline-data'
import { isWorkableRole } from './pipeline-policy'
import { SHARING_NOTICE_VERSION, SharingSchema, ShortlistItemSchema, canApprove } from './shortlist-policy'

type Executor = Pick<typeof db, 'select'>

// Consent is read every time; it is never copied onto the shortlist.
async function itemsWithConsent(executor: Executor, roleId: string) {
  const rows = await executor.select({ candidateId: schema.roleCandidate.candidateId, userId: schema.candidate.userId })
    .from(schema.shortlistItem)
    .innerJoin(schema.roleCandidate, eq(schema.shortlistItem.roleCandidateId, schema.roleCandidate.id))
    .innerJoin(schema.candidate, eq(schema.roleCandidate.candidateId, schema.candidate.id))
    .where(eq(schema.roleCandidate.jobRequirementId, roleId))

  const items = []
  for (const row of rows) {
    const consents = await executor.select().from(schema.consentRecord)
      .where(and(eq(schema.consentRecord.userId, row.userId), isNull(schema.consentRecord.withdrawnAt)))
    items.push({
      candidateId: row.candidateId,
      hasProcessing: consents.some((item) => item.stage === 'PROCESSING'),
      hasSharing: consents.some((item) => item.stage === 'SHARING' && item.jobRequirementId === roleId),
    })
  }
  return items
}

const findRole = (roleId: string) => db.query.jobRequirement.findFirst({ where: eq(schema.jobRequirement.id, roleId) })
const findShortlist = (roleId: string) => db.query.shortlist.findFirst({ where: eq(schema.shortlist.jobRequirementId, roleId) })

export async function getShortlist(roleId: string) {
  const guard = await requireRole(OPS_ROLES)
  if (!guard.ok) return null
  const role = await findRole(roleId)
  if (!role || role.status === 'DRAFT') return null

  const list = await findShortlist(roleId)
  const items = await itemsWithConsent(db, roleId)
  // The same conditions as addToShortlist, so that every candidate offered here can really be added.
  const reviewed = await db.select({ candidateId: schema.roleCandidate.candidateId }).from(schema.roleCandidate)
    .innerJoin(schema.candidate, eq(schema.roleCandidate.candidateId, schema.candidate.id))
    .where(and(
      eq(schema.roleCandidate.jobRequirementId, roleId),
      eq(schema.roleCandidate.stage, 'REVIEWED'),
      consented(),
      exists(db.select({ id: schema.reviewerReview.id }).from(schema.reviewerReview)
        .where(eq(schema.reviewerReview.roleCandidateId, schema.roleCandidate.id))),
    ))
  const listed = new Set(items.map((item) => item.candidateId))
  const open = isWorkableRole(role.status) && list?.status !== 'APPROVED'

  const feedback = list ? await db.select({
    id: schema.employerFeedback.id, candidateId: schema.roleCandidate.candidateId, stage: schema.employerFeedback.stage,
    comment: schema.employerFeedback.comment, createdAt: schema.employerFeedback.createdAt,
  })
    .from(schema.employerFeedback)
    .innerJoin(schema.shortlistItem, eq(schema.employerFeedback.shortlistItemId, schema.shortlistItem.id))
    .innerJoin(schema.roleCandidate, eq(schema.shortlistItem.roleCandidateId, schema.roleCandidate.id))
    .where(eq(schema.shortlistItem.shortlistId, list.id))
    .orderBy(desc(schema.employerFeedback.createdAt)) : []
  // Feedback about a candidate who withdrew processing consent is not shown.
  const active = new Set(items.filter((item) => item.hasProcessing).map((item) => item.candidateId))

  return {
    feedback: feedback.filter((entry) => active.has(entry.candidateId)),
    title: role.title,
    roleStatus: role.status,
    organization: (await db.query.organization.findFirst({ where: eq(schema.organization.id, role.organizationId) }))?.name ?? '',
    status: list?.status ?? 'DRAFT',
    items,
    removable: open,
    addable: open ? reviewed.map((row) => row.candidateId).filter((candidateId) => !listed.has(candidateId)) : [],
    canApprove: open && guard.context.user.role === 'ADMIN' && canApprove(items),
  }
}

export async function addToShortlist(input: unknown) {
  const parsed = ShortlistItemSchema.safeParse(input)
  if (!parsed.success) return { ok: false }
  const guard = await requireRole(OPS_ROLES)
  if (!guard.ok) return { ok: false }
  const { roleId, candidateId } = parsed.data
  const role = await findRole(roleId)
  if (!role || !isWorkableRole(role.status)) return { ok: false }

  const link = await db.query.roleCandidate.findFirst({
    where: and(eq(schema.roleCandidate.jobRequirementId, roleId), eq(schema.roleCandidate.candidateId, candidateId)),
  })
  if (!link || link.stage !== 'REVIEWED') return { ok: false }
  const review = await db.query.reviewerReview.findFirst({ where: eq(schema.reviewerReview.roleCandidateId, link.id) })
  if (!review) return { ok: false }

  // Without active processing consent the candidate must not be listed or emailed.
  const [subject] = await db.select({ userId: schema.candidate.userId }).from(schema.candidate)
    .where(and(eq(schema.candidate.id, candidateId), consented()))
  if (!subject) return { ok: false }
  const result = await db.transaction(async (tx) => {
    await tx.insert(schema.shortlist).values({ id: randomUUID(), jobRequirementId: roleId, organizationId: role.organizationId }).onConflictDoNothing()
    // The row lock stops an item being added while the shortlist is being approved.
    const [list] = await tx.select().from(schema.shortlist).where(eq(schema.shortlist.jobRequirementId, roleId)).for('update')
    if (list.status !== 'DRAFT') return { ok: false }
    const id = randomUUID()
    const created = await tx.insert(schema.shortlistItem).values({ id, shortlistId: list.id, roleCandidateId: link.id })
      .onConflictDoNothing().returning({ id: schema.shortlistItem.id })
    if (created.length === 0) return { ok: false }
    await writeAuditEvent({
      organizationId: role.organizationId, actorUserId: guard.context.user.id, actorRole: guard.context.user.role,
      action: 'SHORTLIST_ITEM_ADDED', entityType: 'shortlist_item', entityId: id, result: 'SUCCESS',
    }, tx as never)
    return { ok: true }
  })
  if (result.ok) notifyLater(() => sendSharingRequest(roleId, subject.userId))
  return result
}

export async function approveShortlist(roleId: string) {
  const guard = await requireRole(ADMIN_ONLY)
  if (!guard.ok || typeof roleId !== 'string') return { ok: false }
  const role = await findRole(roleId)
  if (!role || !isWorkableRole(role.status)) return { ok: false }

  const result = await db.transaction(async (tx) => {
    const [list] = await tx.select().from(schema.shortlist).where(eq(schema.shortlist.jobRequirementId, roleId)).for('update')
    if (!list || list.status !== 'DRAFT' || !canApprove(await itemsWithConsent(tx, roleId))) return { ok: false }
    await tx.update(schema.shortlist)
      .set({ status: 'APPROVED', approvedByUserId: guard.context.user.id, approvedAt: sql`now()` })
      .where(eq(schema.shortlist.id, list.id))
    await writeAuditEvent({
      organizationId: role.organizationId, actorUserId: guard.context.user.id, actorRole: 'ADMIN',
      action: 'SHORTLIST_APPROVED', entityType: 'shortlist', entityId: list.id, result: 'SUCCESS',
    }, tx as never)
    return { ok: true }
  })
  if (result.ok) notifyLater(() => sendShortlistReady(roleId))
  return result
}

// Removing an item also withdraws that role's sharing consent, because the candidate
// can no longer see (or stop) a request for a shortlist they are not on.
export async function removeFromShortlist(input: unknown) {
  const parsed = ShortlistItemSchema.safeParse(input)
  if (!parsed.success) return { ok: false }
  const guard = await requireRole(OPS_ROLES)
  if (!guard.ok) return { ok: false }
  const { roleId, candidateId } = parsed.data
  const role = await findRole(roleId)
  if (!role || !isWorkableRole(role.status)) return { ok: false }

  return db.transaction(async (tx) => {
    const [list] = await tx.select().from(schema.shortlist).where(eq(schema.shortlist.jobRequirementId, roleId)).for('update')
    if (!list || list.status !== 'DRAFT') return { ok: false }
    const [item] = await tx.select({ id: schema.shortlistItem.id, userId: schema.candidate.userId })
      .from(schema.shortlistItem)
      .innerJoin(schema.roleCandidate, eq(schema.shortlistItem.roleCandidateId, schema.roleCandidate.id))
      .innerJoin(schema.candidate, eq(schema.roleCandidate.candidateId, schema.candidate.id))
      .where(and(eq(schema.shortlistItem.shortlistId, list.id), eq(schema.roleCandidate.candidateId, candidateId)))
    if (!item) return { ok: false }

    const actor = { organizationId: role.organizationId, actorUserId: guard.context.user.id, actorRole: guard.context.user.role }
    await tx.delete(schema.shortlistItem).where(eq(schema.shortlistItem.id, item.id))
    await writeAuditEvent({ ...actor, action: 'SHORTLIST_ITEM_REMOVED', entityType: 'shortlist_item', entityId: item.id, subjectUserId: item.userId, result: 'SUCCESS' }, tx as never)

    const withdrawn = await tx.update(schema.consentRecord).set({ withdrawnAt: new Date() }).where(and(
      eq(schema.consentRecord.userId, item.userId), eq(schema.consentRecord.stage, 'SHARING'),
      eq(schema.consentRecord.jobRequirementId, roleId), isNull(schema.consentRecord.withdrawnAt),
    )).returning({ id: schema.consentRecord.id })
    for (const consent of withdrawn) {
      await writeAuditEvent({ ...actor, action: 'CONSENT_SHARING_REVOKED', entityType: 'consent_record', entityId: consent.id, subjectUserId: item.userId, result: 'SUCCESS' }, tx as never)
    }
    return { ok: true }
  })
}

// Candidate side: one request for each role where the candidate is shortlisted.
export async function getMySharingRequests() {
  const guard = await requireRole(['CANDIDATE'])
  if (!guard.ok) return []
  const userId = guard.context.user.id
  const requests = await db.select({ roleId: schema.jobRequirement.id, title: schema.jobRequirement.title, organization: schema.organization.name })
    .from(schema.shortlistItem)
    .innerJoin(schema.roleCandidate, eq(schema.shortlistItem.roleCandidateId, schema.roleCandidate.id))
    .innerJoin(schema.candidate, eq(schema.roleCandidate.candidateId, schema.candidate.id))
    .innerJoin(schema.jobRequirement, eq(schema.roleCandidate.jobRequirementId, schema.jobRequirement.id))
    .innerJoin(schema.organization, eq(schema.jobRequirement.organizationId, schema.organization.id))
    .where(eq(schema.candidate.userId, userId))
  const active = await db.select().from(schema.consentRecord).where(and(
    eq(schema.consentRecord.userId, userId), eq(schema.consentRecord.stage, 'SHARING'), isNull(schema.consentRecord.withdrawnAt),
  ))
  return requests.map((request) => ({ ...request, allowed: active.some((item) => item.jobRequirementId === request.roleId) }))
}

export async function setMySharing(input: unknown) {
  const parsed = SharingSchema.safeParse(input)
  if (!parsed.success) return { ok: false }
  const guard = await requireRole(['CANDIDATE'])
  if (!guard.ok) return { ok: false }
  const userId = guard.context.user.id
  const { roleId, allow } = parsed.data
  // Only a request that was really made to this candidate can be answered.
  const request = (await getMySharingRequests()).find((item) => item.roleId === roleId)
  const role = await findRole(roleId)
  if (!request || !role) return { ok: false }

  return db.transaction(async (tx) => {
    const mine = and(eq(schema.consentRecord.userId, userId), isNull(schema.consentRecord.withdrawnAt))
    const active = await tx.select().from(schema.consentRecord).where(mine).for('update')
    const sharing = active.filter((item) => item.stage === 'SHARING' && item.jobRequirementId === roleId)
    let ids = sharing.map((item) => item.id)

    if (allow) {
      if (!active.some((item) => item.stage === 'PROCESSING')) return { ok: false }
      if (ids.length > 0) return { ok: true }
      ids = [randomUUID()]
      await tx.insert(schema.consentRecord).values({
        id: ids[0], userId, stage: 'SHARING', purpose: 'SHARE_NAME_AND_CONTACT', noticeVersion: SHARING_NOTICE_VERSION,
        channel: 'WEB_PRIVACY_PAGE', organizationId: role.organizationId, jobRequirementId: roleId,
      })
    } else {
      for (const consentId of ids) await tx.update(schema.consentRecord).set({ withdrawnAt: new Date() }).where(eq(schema.consentRecord.id, consentId))
    }

    for (const consentId of ids) {
      await writeAuditEvent({
        organizationId: role.organizationId, actorUserId: userId, actorRole: 'CANDIDATE',
        action: allow ? 'CONSENT_SHARING_GRANTED' : 'CONSENT_SHARING_REVOKED',
        entityType: 'consent_record', entityId: consentId, subjectUserId: userId, result: 'SUCCESS',
      }, tx as never)
    }
    return { ok: true }
  })
}
