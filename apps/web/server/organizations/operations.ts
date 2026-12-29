'use server'

import { randomUUID } from 'node:crypto'
import { headers } from 'next/headers'
import { and, asc, count, desc, eq, gt, or } from 'drizzle-orm'
import { z } from 'zod'

import { db } from '@/lib/db'
import * as schema from '@/lib/db/schema'
import { auth } from '@/server/auth'
import { authEmailSender } from '@/server/email'
import { requireRole, requireSession } from '@/server/auth-guard'
import { canManageTeam, canRemoveMember, evaluateInvitationEligibility, invitationAccountAction, isOrganizationRole, normalizeEmail } from './policy'
import { writeAuditEvent } from '@/server/audit'

const createOrganizationSchema = z.object({
  name: z.string().trim().min(1).max(160),
  slug: z.string().trim().min(1).max(160).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  employerEmail: z.string().trim().email().max(254),
})

const MAX_INVITATIONS_PER_DAY = 20

export type OperationErrorCode =
  | 'FORBIDDEN'
  | 'UNAUTHENTICATED'
  | 'INVALID_INPUT'
  | 'NOT_FOUND'
  | 'INVITATION_NOT_ELIGIBLE'
  | 'SLUG_TAKEN'
  | 'OWNER_EXISTS'
  | 'ALREADY_MEMBER'
  | 'INVITATION_LIMIT'

export type OrganizationOperationResult<T> =
  | { ok: true; value: T }
  | { ok: false, error: OperationErrorCode }

export async function createOrganizationWithOwnerInvite(input: unknown): Promise<OrganizationOperationResult<{ organizationId: string; invitationId: string; emailSent: boolean }>> {
  const parsed = createOrganizationSchema.safeParse(input)
  if (!parsed.success) return { ok: false, error: 'INVALID_INPUT' }

  const guard = await requireRole(['ADMIN'])
  if (!guard.ok) return { ok: false, error: guard.error === 'UNAUTHENTICATED' ? 'UNAUTHENTICATED' : 'FORBIDDEN' }

  const taken = await db.query.organization.findFirst({ where: eq(schema.organization.slug, parsed.data.slug) })
  if (taken) return { ok: false, error: 'SLUG_TAKEN' }

  // Rows are written directly so the platform admin never becomes a member of the organization.
  const organizationId = randomUUID()
  const invitationId = randomUUID()
  const email = normalizeEmail(parsed.data.employerEmail)
  const now = new Date()
  const audit = {
    organizationId,
    actorUserId: guard.context.user.id,
    actorRole: 'ADMIN',
    organizationRole: null,
    subjectUserId: null,
    result: 'SUCCESS' as const,
  }

  await db.transaction(async (tx) => {
    await tx.insert(schema.organization).values({ id: organizationId, name: parsed.data.name, slug: parsed.data.slug, createdAt: now })
    await tx.insert(schema.invitation).values({
      id: invitationId,
      organizationId,
      email,
      role: 'owner',
      status: 'pending',
      expiresAt: new Date(now.getTime() + 48 * 60 * 60 * 1000),
      inviterId: guard.context.user.id,
    })
    await writeAuditEvent({ ...audit, action: 'ORGANIZATION_CREATED', entityType: 'organization', entityId: organizationId, metadata: { status: 'PENDING_APPROVAL' } }, tx as never)
    await writeAuditEvent({ ...audit, action: 'INVITATION_SENT', entityType: 'invitation', entityId: invitationId, metadata: { role: 'owner', expiresInHours: 48 } }, tx as never)
  })

  const base = process.env.BETTER_AUTH_URL?.trim() || 'http://localhost:3000'
  let emailSent = true
  try {
    await authEmailSender.send({ kind: 'invitation', to: email, url: `${base}/accept-invitation?id=${invitationId}` })
  } catch {
    emailSent = false
  }

  return { ok: true, value: { organizationId, invitationId, emailSent } }
}

const ownerInviteSchema = z.object({
  organizationId: z.string().trim().min(1).max(128),
  employerEmail: z.string().trim().email().max(254),
}).strict()

// The first invitation expires after 48 hours, so an admin can replace it until an owner has joined.
export async function resendOwnerInvite(input: unknown): Promise<OrganizationOperationResult<{ emailSent: boolean }>> {
  const guard = await requireRole(['ADMIN'])
  if (!guard.ok) return { ok: false, error: guard.error === 'UNAUTHENTICATED' ? 'UNAUTHENTICATED' : 'FORBIDDEN' }
  const parsed = ownerInviteSchema.safeParse(input)
  if (!parsed.success) return { ok: false, error: 'INVALID_INPUT' }
  const { organizationId } = parsed.data
  const email = normalizeEmail(parsed.data.employerEmail)
  const invitationId = randomUUID()

  const error = await db.transaction(async (tx): Promise<OperationErrorCode | null> => {
    const [organization] = await tx.select().from(schema.organization).where(eq(schema.organization.id, organizationId)).for('update')
    if (!organization) return 'NOT_FOUND'
    if (organization.status === 'SUSPENDED') return 'INVITATION_NOT_ELIGIBLE'
    const [owner] = await tx.select({ id: schema.member.id }).from(schema.member)
      .where(and(eq(schema.member.organizationId, organizationId), eq(schema.member.role, 'owner')))
    if (owner) return 'OWNER_EXISTS'

    // Only the newest link works.
    await tx.update(schema.invitation).set({ status: 'canceled' }).where(and(
      eq(schema.invitation.organizationId, organizationId),
      eq(schema.invitation.status, 'pending'),
      or(eq(schema.invitation.role, 'owner'), eq(schema.invitation.email, email)),
    ))
    await tx.insert(schema.invitation).values({
      id: invitationId, organizationId, email, role: 'owner', status: 'pending',
      expiresAt: new Date(Date.now() + 48 * 60 * 60 * 1000), inviterId: guard.context.user.id,
    })
    await writeAuditEvent({
      organizationId, actorUserId: guard.context.user.id, actorRole: 'ADMIN', action: 'INVITATION_SENT',
      entityType: 'invitation', entityId: invitationId, result: 'SUCCESS',
      metadata: { role: 'owner', expiresInHours: 48, replacement: true },
    }, tx as never)
    return null
  })
  if (error) return { ok: false, error }

  const base = process.env.BETTER_AUTH_URL?.trim() || 'http://localhost:3000'
  try {
    await authEmailSender.send({ kind: 'invitation', to: email, url: `${base}/accept-invitation?id=${invitationId}` })
    return { ok: true, value: { emailSent: true } }
  } catch {
    return { ok: true, value: { emailSent: false } }
  }
}

const organizationStatusSchema = z.object({
  organizationId: z.string().trim().min(1).max(128),
  status: z.enum(['ACTIVE', 'SUSPENDED']),
}).strict()

// A suspended organization's members lose access to roles and reports until it is active again.
export async function setOrganizationStatus(input: unknown): Promise<OrganizationOperationResult<null>> {
  const guard = await requireRole(['ADMIN'])
  if (!guard.ok) return { ok: false, error: guard.error === 'UNAUTHENTICATED' ? 'UNAUTHENTICATED' : 'FORBIDDEN' }
  const parsed = organizationStatusSchema.safeParse(input)
  if (!parsed.success) return { ok: false, error: 'INVALID_INPUT' }
  const { organizationId, status } = parsed.data

  return db.transaction(async (tx): Promise<OrganizationOperationResult<null>> => {
    const [organization] = await tx.select().from(schema.organization).where(eq(schema.organization.id, organizationId)).for('update')
    if (!organization || organization.status === status) return { ok: false, error: 'NOT_FOUND' }
    await tx.update(schema.organization).set({ status }).where(eq(schema.organization.id, organizationId))
    await writeAuditEvent({
      organizationId, actorUserId: guard.context.user.id, actorRole: 'ADMIN', action: 'ORGANIZATION_STATUS_CHANGED',
      entityType: 'organization', entityId: organizationId, result: 'SUCCESS', metadata: { from: organization.status, to: status },
    }, tx as never)
    return { ok: true, value: null }
  })
}

// Owners and organization admins manage their own team. Platform admins use the owner invitation above.
async function manageableOrganization() {
  const guard = await requireRole(['EMPLOYER'])
  if (!guard.ok) return { ok: false as const, error: guard.error }
  const membership = await db.query.member.findFirst({ where: eq(schema.member.userId, guard.context.user.id) })
  if (!membership || !isOrganizationRole(membership.role)) return { ok: false as const, error: 'NOT_FOUND' as const }
  const organization = await db.query.organization.findFirst({ where: eq(schema.organization.id, membership.organizationId) })
  if (!organization || organization.status === 'SUSPENDED') return { ok: false as const, error: 'FORBIDDEN' as const }
  return { ok: true as const, userId: guard.context.user.id, organization, role: membership.role, canManage: canManageTeam(membership.role) }
}

export async function getMyTeam() {
  const found = await manageableOrganization()
  if (!found.ok) return found
  const members = await db.select({ id: schema.member.id, userId: schema.user.id, name: schema.user.name, email: schema.user.email, role: schema.member.role })
    .from(schema.member)
    .innerJoin(schema.user, eq(schema.member.userId, schema.user.id))
    .where(eq(schema.member.organizationId, found.organization.id))
    .orderBy(asc(schema.member.createdAt))
  const invitations = found.canManage ? await db.select({ id: schema.invitation.id, email: schema.invitation.email, role: schema.invitation.role, expiresAt: schema.invitation.expiresAt })
    .from(schema.invitation)
    .where(and(eq(schema.invitation.organizationId, found.organization.id), eq(schema.invitation.status, 'pending'), gt(schema.invitation.expiresAt, new Date())))
    .orderBy(desc(schema.invitation.createdAt)) : []
  return {
    ok: true as const,
    organization: found.organization.name,
    canManage: found.canManage,
    members: members.map((item) => ({ ...item, removable: found.canManage && item.userId !== found.userId && canRemoveMember(found.role, item.role) })),
    invitations,
  }
}

const teamInviteSchema = z.object({
  email: z.string().trim().email().max(254),
  role: z.enum(['admin', 'member']),
}).strict()

export async function inviteTeamMember(input: unknown): Promise<OrganizationOperationResult<{ emailSent: boolean }>> {
  const found = await manageableOrganization()
  if (!found.ok) return found
  if (!found.canManage) return { ok: false, error: 'FORBIDDEN' }
  const parsed = teamInviteSchema.safeParse(input)
  if (!parsed.success) return { ok: false, error: 'INVALID_INPUT' }
  const email = normalizeEmail(parsed.data.email)
  const organizationId = found.organization.id
  const invitationId = randomUUID()

  const error = await db.transaction(async (tx): Promise<OperationErrorCode | null> => {
    // The lock serialises invitations, so the limit and the "newest link only" rule hold.
    await tx.select({ id: schema.organization.id }).from(schema.organization).where(eq(schema.organization.id, organizationId)).for('update')
    const [existing] = await tx.select({ id: schema.member.id }).from(schema.member)
      .innerJoin(schema.user, eq(schema.member.userId, schema.user.id))
      .where(and(eq(schema.member.organizationId, organizationId), eq(schema.user.email, email)))
    if (existing) return 'ALREADY_MEMBER'
    await tx.update(schema.invitation).set({ status: 'canceled' }).where(and(
      eq(schema.invitation.organizationId, organizationId), eq(schema.invitation.status, 'pending'), eq(schema.invitation.email, email),
    ))
    const [recent] = await tx.select({ total: count() }).from(schema.invitation).where(and(
      eq(schema.invitation.organizationId, organizationId), gt(schema.invitation.createdAt, new Date(Date.now() - 24 * 60 * 60 * 1000)),
    ))
    if (recent.total >= MAX_INVITATIONS_PER_DAY) return 'INVITATION_LIMIT'
    await tx.insert(schema.invitation).values({
      id: invitationId, organizationId, email, role: parsed.data.role, status: 'pending',
      expiresAt: new Date(Date.now() + 48 * 60 * 60 * 1000), inviterId: found.userId,
    })
    await writeAuditEvent({
      organizationId, actorUserId: found.userId, actorRole: 'EMPLOYER', organizationRole: found.role, action: 'INVITATION_SENT',
      entityType: 'invitation', entityId: invitationId, result: 'SUCCESS', metadata: { role: parsed.data.role, expiresInHours: 48 },
    }, tx as never)
    return null
  })
  if (error) return { ok: false, error }

  const base = process.env.BETTER_AUTH_URL?.trim() || 'http://localhost:3000'
  try {
    await authEmailSender.send({ kind: 'invitation', to: email, url: `${base}/accept-invitation?id=${invitationId}` })
    return { ok: true, value: { emailSent: true } }
  } catch {
    return { ok: true, value: { emailSent: false } }
  }
}

export async function cancelTeamInvitation(input: unknown): Promise<OrganizationOperationResult<null>> {
  const parsed = z.object({ id: z.string().min(1).max(128) }).strict().safeParse(input)
  if (!parsed.success) return { ok: false, error: 'INVALID_INPUT' }
  const found = await manageableOrganization()
  if (!found.ok) return found
  if (!found.canManage) return { ok: false, error: 'FORBIDDEN' }

  return db.transaction(async (tx): Promise<OrganizationOperationResult<null>> => {
    const canceled = await tx.update(schema.invitation).set({ status: 'canceled' }).where(and(
      eq(schema.invitation.id, parsed.data.id), eq(schema.invitation.organizationId, found.organization.id), eq(schema.invitation.status, 'pending'),
    )).returning({ id: schema.invitation.id })
    if (canceled.length === 0) return { ok: false, error: 'NOT_FOUND' }
    await writeAuditEvent({
      organizationId: found.organization.id, actorUserId: found.userId, actorRole: 'EMPLOYER', organizationRole: found.role,
      action: 'INVITATION_CANCELED', entityType: 'invitation', entityId: parsed.data.id, result: 'SUCCESS',
    }, tx as never)
    return { ok: true, value: null }
  })
}

export async function removeTeamMember(input: unknown): Promise<OrganizationOperationResult<null>> {
  const parsed = z.object({ id: z.string().min(1).max(128) }).strict().safeParse(input)
  if (!parsed.success) return { ok: false, error: 'INVALID_INPUT' }
  const found = await manageableOrganization()
  if (!found.ok) return found
  if (!found.canManage) return { ok: false, error: 'FORBIDDEN' }

  return db.transaction(async (tx): Promise<OrganizationOperationResult<null>> => {
    const [target] = await tx.select().from(schema.member)
      .where(and(eq(schema.member.id, parsed.data.id), eq(schema.member.organizationId, found.organization.id)))
      .for('update')
    if (!target) return { ok: false, error: 'NOT_FOUND' }
    if (target.userId === found.userId || !canRemoveMember(found.role, target.role)) return { ok: false, error: 'FORBIDDEN' }
    await tx.delete(schema.member).where(eq(schema.member.id, target.id))
    await tx.delete(schema.session).where(eq(schema.session.userId, target.userId))
    await writeAuditEvent({
      organizationId: found.organization.id, actorUserId: found.userId, actorRole: 'EMPLOYER', organizationRole: found.role,
      action: 'MEMBERSHIP_REMOVED', entityType: 'member', entityId: target.id, subjectUserId: target.userId, result: 'SUCCESS', metadata: { role: target.role },
    }, tx as never)
    return { ok: true, value: null }
  })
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

  const organization = await db.query.organization.findFirst({ where: eq(schema.organization.id, invitation.organizationId) })
  if (!organization || organization.status === 'SUSPENDED') return { ok: false, error: 'INVITATION_NOT_ELIGIBLE' }

  const userId = guard.context.user.id
  // One organization per employer account: pages and reports read a single membership.
  const current = await db.query.member.findFirst({ where: eq(schema.member.userId, userId) })
  if (current) return { ok: false, error: 'INVITATION_NOT_ELIGIBLE' }

  const candidateData = await db.query.candidate.findFirst({ where: eq(schema.candidate.userId, userId) })
  const accountAction = invitationAccountAction(guard.context.user.role, Boolean(candidateData))
  if (accountAction === 'BLOCK') return { ok: false, error: 'INVITATION_NOT_ELIGIBLE' }

  // Done before accepting, so that a failure here does not use up the invitation.
  if (accountAction === 'MAKE_EMPLOYER') {
    await db.transaction(async (tx) => {
      await tx.update(schema.user).set({ role: 'EMPLOYER' }).where(eq(schema.user.id, userId))
      await writeAuditEvent({
        organizationId: invitation.organizationId, actorUserId: userId, actorRole: 'CANDIDATE',
        action: 'USER_ROLE_CHANGED', entityType: 'user', entityId: userId, subjectUserId: userId,
        result: 'SUCCESS', metadata: { from: 'CANDIDATE', to: 'EMPLOYER' },
      }, tx as never)
    })
  }

  await auth.api.acceptInvitation({
    headers: await headers(),
    body: { invitationId: parsed.data.invitationId },
  })

  if (!isOrganizationRole(invitation.role)) return { ok: false, error: 'INVALID_INPUT' }

  await writeAuditEvent({
    organizationId: invitation.organizationId,
    actorUserId: guard.context.user.id,
    actorRole: 'EMPLOYER',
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
