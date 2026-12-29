import crypto from 'node:crypto'
import { z } from 'zod'

export const AuditActionSchema = z.enum([
  'USER_CREATED',
  'USER_ROLE_CHANGED',
  'USER_DELETED',
  'ORGANIZATION_CREATED',
  'ORGANIZATION_STATUS_CHANGED',
  'INVITATION_SENT',
  'INVITATION_ACCEPTED',
  'INVITATION_CANCELED',
  'MEMBERSHIP_ROLE_CHANGED',
  'MEMBERSHIP_REMOVED',
  'CONSENT_PROCESSING_GRANTED',
  'CONSENT_PROCESSING_REVOKED',
  'CONSENT_SHARING_GRANTED',
  'CONSENT_SHARING_REVOKED',
  'EVIDENCE_STATUS_CHANGED',
  'REVIEW_COMPLETED',
  'SHORTLIST_SENT',
  'DATA_REQUESTED',
  'DATA_CORRECTED',
  'DATA_DELETED',
  'ROLE_CREATED',
  'ROLE_UPDATED',
  'ROLE_SUBMITTED',
  'ROLE_STATUS_CHANGED',
  'RUBRIC_PROPOSED',
  'RUBRIC_SAVED',
  'RUBRIC_APPROVED',
  'PROFILE_UPDATED',
  'CV_UPLOADED',
  'SHORTLIST_ITEM_ADDED',
  'SHORTLIST_ITEM_REMOVED',
  'SHORTLIST_APPROVED',
  'CV_DOWNLOADED',
  'REPORT_VIEWED',
  'REPORT_EXPORTED',
  'EMPLOYER_FEEDBACK_RECORDED',
  'REVIEWER_ASSIGNED',
  'CANDIDATE_SEARCHED',
  'CANDIDATE_VIEWED',
  'ROLE_CANDIDATE_ADDED',
  'ROLE_CANDIDATE_STAGE_CHANGED',
  'CV_PARSE_REQUESTED',
  'DATA_REQUEST_STATUS_CHANGED',
  'BILLING_UPDATED',
  'NOTIFICATION_RETRIED',
  'MFA_ENABLED',
  'MFA_DISABLED',
])

export const AuditResultSchema = z.enum(['SUCCESS', 'DENIED', 'SYSTEM_ERROR'])

export type AuditAction = z.infer<typeof AuditActionSchema>
export type AuditResult = z.infer<typeof AuditResultSchema>

export type AuditEventInput = {
  organizationId?: string | null
  actorUserId?: string | null
  actorRole?: string | null
  organizationRole?: 'owner' | 'admin' | 'member' | null
  action: AuditAction
  entityType: string
  entityId?: string | null
  subjectUserId?: string | null
  result: AuditResult
  metadata?: unknown
  ipAddress?: string | null
  userAgent?: string | null
}

const sensitiveKeyPattern = /(?:password|passcode|token|secret|authorization|cookie|databaseurl|database_url|resume|cv|content)/i

const rawEmailPattern = /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/i

export function sanitizeAuditMetadata(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return {}

  const sanitize = (input: Record<string, unknown>): Record<string, unknown> => {
    const output: Record<string, unknown> = {}

    for (const [key, item] of Object.entries(input)) {
      if (sensitiveKeyPattern.test(key) || (typeof key === 'string' && key.toLowerCase().includes('email'))) {
        output[key] = '[REDACTED]'
        continue
      }

      if (typeof item === 'string') {
        output[key] = rawEmailPattern.test(item) ? '[REDACTED]' : item
      } else if (Array.isArray(item)) {
        output[key] = item.map((entry) => {
          if (typeof entry === 'string') return rawEmailPattern.test(entry) ? '[REDACTED]' : entry
          if (entry && typeof entry === 'object' && !Array.isArray(entry)) return sanitize(entry as Record<string, unknown>)
          return entry
        })
      } else if (item && typeof item === 'object') {
        output[key] = sanitize(item as Record<string, unknown>)
      } else {
        output[key] = item
      }
    }

    return output
  }

  return sanitize(value as Record<string, unknown>)
}

export type AuditExecutor = {
  insert: (table: never) => {
    values: (value: Record<string, unknown>) => Promise<unknown> | unknown
  }
}

export async function writeAuditEvent(input: AuditEventInput, executor?: AuditExecutor): Promise<string> {
  const action = AuditActionSchema.parse(input.action)
  const result = AuditResultSchema.parse(input.result)
  const id = crypto.randomUUID()

  let resolvedExecutor = executor
  let auditTable: unknown

  if (!resolvedExecutor) {
    const [{ db: defaultDb }, { auditEvent: defaultAuditEvent }] = await Promise.all([
      import('../../lib/db'),
      import('../../lib/db/schema'),
    ])
    resolvedExecutor = defaultDb as unknown as AuditExecutor
    auditTable = defaultAuditEvent
  } else {
    const { auditEvent: suppliedAuditEvent } = await import('../../lib/db/schema')
    auditTable = suppliedAuditEvent
  }

  if (!resolvedExecutor) throw new Error('Audit executor unavailable')

  await resolvedExecutor.insert(auditTable as never).values({
    id,
    organizationId: input.organizationId ?? null,
    actorUserId: input.actorUserId ?? null,
    actorRole: input.actorRole ?? null,
    organizationRole: input.organizationRole ?? null,
    action,
    entityType: input.entityType,
    entityId: input.entityId ?? null,
    subjectUserId: input.subjectUserId ?? null,
    result,
    metadata: sanitizeAuditMetadata(input.metadata),
    ipAddress: input.ipAddress ?? null,
    userAgent: input.userAgent ?? null,
  })

  return id
}
