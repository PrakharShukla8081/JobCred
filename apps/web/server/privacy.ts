'use server'

import { randomUUID } from 'node:crypto'
import { and, desc, eq, isNull } from 'drizzle-orm'
import { PROCESSING_NOTICE_VERSION } from '@jobcred/shared'

import { db } from '@/lib/db'
import * as schema from '@/lib/db/schema'
import { writeAuditEvent } from '@/server/audit'
import { ADMIN_ONLY, requireRole } from '@/server/auth-guard'
import { assertProcessingConsent } from '@/server/auth-policy'
import { DataRequestSchema, DataRequestUpdateSchema, nextRequestStatuses } from './privacy-policy'

type Result = { ok: true } | { ok: false; error: 'FORBIDDEN' | 'INVALID_INPUT' | 'DUPLICATE' | 'CONFLICT' }

// These functions deliberately do not require active consent, so that a candidate
// can still make data requests (or consent again) after withdrawing.
async function candidateId() {
  const guard = await requireRole(['CANDIDATE'])
  return guard.ok ? guard.context.user.id : null
}

export async function getMyPrivacy() {
  const userId = await candidateId()
  if (!userId) return { ok: false as const }
  const active = await db.query.consentRecord.findFirst({
    where: and(
      eq(schema.consentRecord.userId, userId),
      eq(schema.consentRecord.stage, 'PROCESSING'),
      isNull(schema.consentRecord.withdrawnAt),
    ),
  })
  const requests = await db.select().from(schema.dataRequest)
    .where(eq(schema.dataRequest.userId, userId))
    .orderBy(desc(schema.dataRequest.createdAt))
    .limit(50)
  return { ok: true as const, hasConsent: Boolean(active), requests }
}

export async function grantMyProcessingConsent(noticeVersion: string): Promise<Result> {
  const userId = await candidateId()
  if (!userId) return { ok: false, error: 'FORBIDDEN' }
  try {
    assertProcessingConsent(noticeVersion)
  } catch {
    return { ok: false, error: 'INVALID_INPUT' }
  }

  await db.transaction(async (tx) => {
    const active = await tx.select({ id: schema.consentRecord.id }).from(schema.consentRecord).where(and(
      eq(schema.consentRecord.userId, userId),
      eq(schema.consentRecord.stage, 'PROCESSING'),
      isNull(schema.consentRecord.withdrawnAt),
    ))
    if (active.length > 0) return
    const id = randomUUID()
    await tx.insert(schema.consentRecord).values({
      id, userId, stage: 'PROCESSING', purpose: 'ACCOUNT_AND_PROFILE',
      noticeVersion: PROCESSING_NOTICE_VERSION, channel: 'WEB_PRIVACY_PAGE',
    })
    await writeAuditEvent({
      actorUserId: userId, actorRole: 'CANDIDATE', action: 'CONSENT_PROCESSING_GRANTED',
      entityType: 'consent_record', entityId: id, subjectUserId: userId, result: 'SUCCESS',
      metadata: { noticeVersion: PROCESSING_NOTICE_VERSION },
    }, tx as never)
  })
  return { ok: true }
}

// Withdrawing processing consent also withdraws every sharing consent.
export async function withdrawMyConsent(): Promise<Result> {
  const userId = await candidateId()
  if (!userId) return { ok: false, error: 'FORBIDDEN' }

  await db.transaction(async (tx) => {
    const withdrawn = await tx.update(schema.consentRecord)
      .set({ withdrawnAt: new Date() })
      .where(and(eq(schema.consentRecord.userId, userId), isNull(schema.consentRecord.withdrawnAt)))
      .returning({ id: schema.consentRecord.id, stage: schema.consentRecord.stage })
    for (const record of withdrawn) {
      await writeAuditEvent({
        actorUserId: userId, actorRole: 'CANDIDATE',
        action: record.stage === 'PROCESSING' ? 'CONSENT_PROCESSING_REVOKED' : 'CONSENT_SHARING_REVOKED',
        entityType: 'consent_record', entityId: record.id, subjectUserId: userId, result: 'SUCCESS',
      }, tx as never)
    }
  })
  return { ok: true }
}

export async function createMyDataRequest(input: unknown): Promise<Result> {
  const parsed = DataRequestSchema.safeParse(input)
  if (!parsed.success) return { ok: false, error: 'INVALID_INPUT' }
  const userId = await candidateId()
  if (!userId) return { ok: false, error: 'FORBIDDEN' }

  return db.transaction(async (tx): Promise<Result> => {
    const id = randomUUID()
    // A partial unique index allows one unfinished request per type.
    const created = await tx.insert(schema.dataRequest).values({ id, userId, ...parsed.data })
      .onConflictDoNothing()
      .returning({ id: schema.dataRequest.id })
    if (created.length === 0) return { ok: false, error: 'DUPLICATE' }
    await writeAuditEvent({
      actorUserId: userId, actorRole: 'CANDIDATE', action: 'DATA_REQUESTED',
      entityType: 'data_request', entityId: id, subjectUserId: userId, result: 'SUCCESS',
      metadata: { type: parsed.data.type },
    }, tx as never)
    return { ok: true }
  })
}

// Status tracking only: an admin makes the actual correction or deletion by hand.
export async function updateDataRequest(input: unknown): Promise<Result> {
  const guard = await requireRole(ADMIN_ONLY)
  if (!guard.ok) return { ok: false, error: 'FORBIDDEN' }
  const parsed = DataRequestUpdateSchema.safeParse(input)
  if (!parsed.success) return { ok: false, error: 'INVALID_INPUT' }
  const { requestId, nextStatus, note } = parsed.data

  return db.transaction(async (tx): Promise<Result> => {
    const [current] = await tx.select().from(schema.dataRequest).where(eq(schema.dataRequest.id, requestId))
    if (!current || !nextRequestStatuses(current.status).includes(nextStatus)) return { ok: false, error: 'CONFLICT' }
    const updated = await tx.update(schema.dataRequest)
      .set({ status: nextStatus, resolutionNote: note, handledByUserId: guard.context.user.id })
      .where(and(eq(schema.dataRequest.id, requestId), eq(schema.dataRequest.status, current.status)))
      .returning({ id: schema.dataRequest.id })
    if (updated.length === 0) return { ok: false, error: 'CONFLICT' }
    await writeAuditEvent({
      actorUserId: guard.context.user.id, actorRole: 'ADMIN', action: 'DATA_REQUEST_STATUS_CHANGED',
      entityType: 'data_request', entityId: requestId, subjectUserId: current.userId, result: 'SUCCESS',
      metadata: { from: current.status, to: nextStatus },
    }, tx as never)
    return { ok: true }
  })
}
