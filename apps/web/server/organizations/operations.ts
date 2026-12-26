'use server'

import { headers } from 'next/headers'
import { and, eq } from 'drizzle-orm'
import { z } from 'zod'

import { db } from '@/lib/db'
import * as schema from '@/lib/db/schema'
import { auth } from '@/server/auth'
import { requireRole, requireSession } from '@/server/auth-guard'
import { evaluateInvitationEligibility, evaluateOrganizationScope, isOrganizationRole, normalizeEmail } from './policy'
import { writeAuditEvent } from '@/server/audit'

const createOrganizationSchema = z.object({
  name: z.string().trim().min(1).max(160),
  slug: z.string().trim().min(1).max(160).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  employerEmail: z.string().trim().email().max(254),
})

const invitationSchema = z.object({
  organizationId: z.string().trim().min(1),
  email: z.string().trim().email().max(254),
  role: z.enum(['owner', 'admin', 'member']),
})

export type OperationErrorCode =
  | 'FORBIDDEN'
  | 'UNAUTHENTICATED'
  | 'INVALID_INPUT'
  | 'NOT_FOUND'
  | 'INVITATION_NOT_ELIGIBLE'

export type OrganizationOperationResult<T> =
  | { ok: true; value: T }
  | { ok: false, error: OperationErrorCode }

export async function createOrganizationWithOwnerInvite(input: unknown): Promise<OrganizationOperationResult<{ organizationId: string; invitationId: string }>> {
  const parsed = createOrganizationSchema.safeParse(input)
  if (!parsed.success) return { ok: false, error: 'INVALID_INPUT' }

  const guard = await requireRole(['ADMIN'])
  if (!guard.ok) return { ok: false, error: guard.error === 'UNAUTHENTICATED' ? 'UNAUTHENTICATED' : 'FORBIDDEN' }

  const requestHeaders = await headers()
  const created = await auth.api.createOrganization({
    headers: requestHeaders,
    body: {
      name: parsed.data.name,
      slug: parsed.data.slug,
      keepCurrentActiveOrganization: false,
    },
  })

  if (!created) return { ok: false, error: 'NOT_FOUND' }

  const invitation = await auth.api.createInvitation({
    headers: requestHeaders,
    body: {
      organizationId: created.id,
      email: normalizeEmail(parsed.data.employerEmail),
      role: 'owner',
      resend: false,
    },
  })

  if (!invitation) return { ok: false, error: 'NOT_FOUND' }

  await db.transaction(async (tx) => {
    await tx.delete(schema.member).where(and(
      eq(schema.member.organizationId, created.id),
      eq(schema.member.userId, guard.context.user.id),
    ))

    await writeAuditEvent({
      organizationId: created.id,
      actorUserId: guard.context.user.id,
      actorRole: 'ADMIN',
      organizationRole: null,
      action: 'ORGANIZATION_CREATED',
      entityType: 'organization',
      entityId: created.id,
      subjectUserId: null,
      result: 'SUCCESS',
      metadata: { status: 'PENDING_APPROVAL' },
    }, tx as never)

    await writeAuditEvent({
      organizationId: created.id,
      actorUserId: guard.context.user.id,
      actorRole: 'ADMIN',
      organizationRole: null,
      action: 'INVITATION_SENT',
      entityType: 'invitation',
      entityId: invitation.id,
      subjectUserId: null,
      result: 'SUCCESS',
      metadata: { email: normalizeEmail(parsed.data.employerEmail), role: 'owner', expiresInHours: 48 },
    }, tx as never)
  })

  return { ok: true, value: { organizationId: created.id, invitationId: invitation.id } }
}

export async function createOrganizationInvitation(input: unknown): Promise<OrganizationOperationResult<{ invitationId: string }>> {
  const parsed = invitationSchema.safeParse(input)
  if (!parsed.success) return { ok: false, error: 'INVALID_INPUT' }

  const guard = await requireSession()
  if (!guard.ok) return { ok: false, error: guard.error === 'UNAUTHENTICATED' ? 'UNAUTHENTICATED' : 'FORBIDDEN' }

  const platformAdmin = guard.context.user.role === 'ADMIN'
  let scope

  if (!platformAdmin) {
    const member = await db.query.member.findFirst({
      where: and(
        eq(schema.member.organizationId, parsed.data.organizationId),
        eq(schema.member.userId, guard.context.user.id),
      ),
    })
    scope = evaluateOrganizationScope({
      organizationId: parsed.data.organizationId,
      activeMember: member ? { organizationId: member.organizationId, userId: member.userId, role: member.role } : null,
      allowedOrganizationRoles: ['owner', 'admin'],
      platformRole: guard.context.user.role,
    })
  } else {
    scope = evaluateOrganizationScope({
      organizationId: parsed.data.organizationId,
      activeMember: null,
      allowedOrganizationRoles: [],
      platformRole: 'ADMIN',
      platformAdminPath: true,
    })
  }

  if (!scope.ok) return { ok: false, error: 'FORBIDDEN' }

  const requestHeaders = await headers()
  const invitation = await auth.api.createInvitation({
    headers: requestHeaders,
    body: {
      organizationId: parsed.data.organizationId,
      email: normalizeEmail(parsed.data.email),
      role: parsed.data.role,
      resend: false,
    },
  })

  if (!invitation) return { ok: false, error: 'NOT_FOUND' }

  await writeAuditEvent({
    organizationId: parsed.data.organizationId,
    actorUserId: guard.context.user.id,
    actorRole: guard.context.user.role,
    organizationRole: platformAdmin ? null : scope.value.organizationRole,
    action: 'INVITATION_SENT',
    entityType: 'invitation',
    entityId: invitation.id,
    subjectUserId: null,
    result: 'SUCCESS',
    metadata: { email: normalizeEmail(parsed.data.email), role: parsed.data.role, expiresInHours: 48 },
  })

  return { ok: true, value: { invitationId: invitation.id } }
}

export async function revokeOrganizationInvitation(invitationIdInput: unknown): Promise<OrganizationOperationResult<{ invitationId: string }>> {
  const parsed = z.object({ invitationId: z.string().trim().min(1) }).safeParse(invitationIdInput)
  if (!parsed.success) return { ok: false, error: 'INVALID_INPUT' }

  const guard = await requireSession()
  if (!guard.ok) return { ok: false, error: guard.error === 'UNAUTHENTICATED' ? 'UNAUTHENTICATED' : 'FORBIDDEN' }

  const invitation = await db.query.invitation.findFirst({
    where: eq(schema.invitation.id, parsed.data.invitationId),
  })
  if (!invitation) return { ok: false, error: 'NOT_FOUND' }

  const platformAdmin = guard.context.user.role === 'ADMIN'
  let scope
  if (!platformAdmin) {
    const member = await db.query.member.findFirst({
      where: and(eq(schema.member.organizationId, invitation.organizationId), eq(schema.member.userId, guard.context.user.id)),
    })
    scope = evaluateOrganizationScope({
      organizationId: invitation.organizationId,
      activeMember: member ? { organizationId: member.organizationId, userId: member.userId, role: member.role } : null,
      allowedOrganizationRoles: ['owner', 'admin'],
      platformRole: guard.context.user.role,
    })
  } else {
    scope = evaluateOrganizationScope({
      organizationId: invitation.organizationId,
      activeMember: null,
      allowedOrganizationRoles: [],
      platformRole: 'ADMIN',
      platformAdminPath: true,
    })
  }
  if (!scope.ok) return { ok: false, error: 'FORBIDDEN' }

  if (invitation.status !== 'pending') return { ok: false, error: 'INVITATION_NOT_ELIGIBLE' }

  await auth.api.cancelInvitation({
    headers: await headers(),
    body: { invitationId: parsed.data.invitationId },
  })

  return { ok: true, value: { invitationId: parsed.data.invitationId } }
}

export async function acceptOrganizationInvitation(invitationIdInput: unknown): Promise<OrganizationOperationResult<{ organizationId: string }>> {
  const parsed = z.object({ invitationId: z.string().trim().min(1) }).safeParse(invitationIdInput)
  if (!parsed.success) return { ok: false, error: 'INVALID_INPUT' }

  const guard = await requireSession()
  if (!guard.ok) return { ok: false, error: guard.error === 'UNAUTHENTICATED' ? 'UNAUTHENTICATED' : 'FORBIDDEN' }

  const session = await auth.api.getSession({ headers: await headers() })
  const invitation = await db.query.invitation.findFirst({
    where: eq(schema.invitation.id, parsed.data.invitationId),
  })
  if (!invitation) return { ok: false, error: 'NOT_FOUND' }

  const eligibility = evaluateInvitationEligibility({
    status: invitation.status,
    expiresAt: invitation.expiresAt,
    userEmailVerified: session?.user.emailVerified === true,
    invitationEmail: invitation.email,
    userEmail: session?.user.email ?? '',
  })
  if (!eligibility.ok) return { ok: false, error: 'INVITATION_NOT_ELIGIBLE' }

  await auth.api.acceptInvitation({
    headers: await headers(),
    body: { invitationId: parsed.data.invitationId },
  })

  if (!isOrganizationRole(invitation.role)) return { ok: false, error: 'INVALID_INPUT' }

  await writeAuditEvent({
    organizationId: invitation.organizationId,
    actorUserId: guard.context.user.id,
    actorRole: guard.context.user.role,
    organizationRole: invitation.role,
    action: 'INVITATION_ACCEPTED',
    entityType: 'invitation',
    entityId: invitation.id,
    subjectUserId: guard.context.user.id,
    result: 'SUCCESS',
    metadata: { normalizedEmail: eligibility.value.normalizedEmail, role: invitation.role },
  })

  return { ok: true, value: { organizationId: invitation.organizationId } }
}
