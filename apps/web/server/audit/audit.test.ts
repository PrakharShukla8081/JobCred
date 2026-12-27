import { describe, expect, it } from 'vitest'

import { evaluateOrganizationScope } from '../organizations/policy'
import { evaluateAdmin, evaluateOps } from '../auth-guard'
import { AuditActionSchema, AuditResultSchema, sanitizeAuditMetadata, writeAuditEvent } from '.'

function auditExecutor(rows: Array<Record<string, unknown>>) {
  return {
    insert: () => ({
      values: async (value: Record<string, unknown>) => {
        rows.push(value)
      },
    }),
  } as never
}

describe('audit module', () => {
  it('validates documented audit actions and results', () => {
    expect(AuditActionSchema.parse('ORGANIZATION_CREATED')).toBe('ORGANIZATION_CREATED')
    expect(AuditResultSchema.parse('DENIED')).toBe('DENIED')
    expect(() => AuditActionSchema.parse('UNKNOWN_ACTION')).toThrow()
    expect(() => AuditResultSchema.parse('UNKNOWN_RESULT')).toThrow()
  })

  it('sanitizes sensitive and nested sensitive metadata', () => {
    const sanitized = sanitizeAuditMetadata({
      password: 'secret',
      token: 'abc',
      authorization: 'Bearer secret',
      cookie: 'session=abc',
      databaseUrl: 'postgres://secret',
      cv: 'resume text',
      nested: { secret: 'hidden', email: 'person@example.com', reason: 'cross-org' },
    })

    expect(sanitized).toEqual({
      password: '[REDACTED]',
      token: '[REDACTED]',
      authorization: '[REDACTED]',
      cookie: '[REDACTED]',
      databaseUrl: '[REDACTED]',
      cv: '[REDACTED]',
      nested: { secret: '[REDACTED]', email: '[REDACTED]', reason: 'cross-org' },
    })
  })

  it('writes a denied cross-org event without sensitive metadata', async () => {
    const rows: Array<Record<string, unknown>> = []
    const id = await writeAuditEvent({
      organizationId: 'org-b',
      actorUserId: 'dummy-employer',
      actorRole: 'EMPLOYER',
      organizationRole: 'member',
      action: 'DATA_REQUESTED',
      entityType: 'invitation',
      entityId: 'org-b-invitation',
      result: 'DENIED',
      metadata: { requestedOrganization: 'org-b', password: 'must-not-leak' },
    }, auditExecutor(rows))

    expect(typeof id).toBe('string')
    expect(rows).toHaveLength(1)
    expect(rows[0].action).toBe('DATA_REQUESTED')
    expect(rows[0].result).toBe('DENIED')
    expect(rows[0].metadata).toEqual({ requestedOrganization: 'org-b', password: '[REDACTED]' })
  })

  it('records ROLE_STATUS_CHANGED with sanitized previous and next status metadata', async () => {
    const rows: Array<Record<string, unknown>> = []
    await writeAuditEvent({
      organizationId: 'org-a',
      actorUserId: 'reviewer-a',
      actorRole: 'REVIEWER',
      action: 'ROLE_STATUS_CHANGED',
      entityType: 'job_requirement',
      entityId: 'role-a',
      result: 'SUCCESS',
      metadata: { previousStatus: 'SUBMITTED', nextStatus: 'IN_REVIEW', note: 'Review started', token: 'must-not-leak' },
    }, auditExecutor(rows))

    expect(rows[0].action).toBe('ROLE_STATUS_CHANGED')
    expect(rows[0].metadata).toEqual({ previousStatus: 'SUBMITTED', nextStatus: 'IN_REVIEW', note: 'Review started', token: '[REDACTED]' })
  })
})

describe('cross-org isolation', () => {
  it('denies an Org A member requesting Org B data/invitations/actions', () => {
    const result = evaluateOrganizationScope({
      organizationId: 'org-b',
      activeMember: { organizationId: 'org-a', userId: 'user-a', role: 'member' },
      allowedOrganizationRoles: ['owner', 'admin'],
      platformRole: 'EMPLOYER',
    })

    expect(result).toEqual({ ok: false, error: 'INVALID_MEMBERSHIP' })
    expect(JSON.stringify(result)).not.toContain('org-b')
  })

  it('denies a global EMPLOYER without membership', () => {
    expect(evaluateOrganizationScope({
      organizationId: 'org-a',
      activeMember: null,
      allowedOrganizationRoles: ['owner', 'admin', 'member'],
      platformRole: 'EMPLOYER',
    })).toEqual({ ok: false, error: 'INVALID_MEMBERSHIP' })
  })

  it('keeps ADMIN and REVIEWER platform paths separate', () => {
    expect(evaluateAdmin({ id: 'admin-1', role: 'ADMIN', emailVerified: true }).ok).toBe(true)
    expect(evaluateAdmin({ id: 'reviewer-1', role: 'REVIEWER', emailVerified: true })).toEqual({ ok: false, error: 'FORBIDDEN' })
    expect(evaluateOps({ id: 'reviewer-1', role: 'REVIEWER', emailVerified: true }).ok).toBe(true)
  })
})
