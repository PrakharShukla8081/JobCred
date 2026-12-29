import type { Role } from '@jobcred/shared'

export type OrganizationRole = 'owner' | 'admin' | 'member'
export type OrganizationStatus = 'PENDING_APPROVAL' | 'ACTIVE' | 'SUSPENDED'
export type InvitationStatus = 'pending' | 'accepted' | 'rejected' | 'canceled'

export type OrganizationMembership = {
  organizationId: string
  userId: string
  role: unknown
}

export type InvitationEligibilityInput = {
  status: unknown
  expiresAt: Date | null | undefined
  userEmailVerified: boolean
  invitationEmail: string
  userEmail: string
  acceptedAt?: Date | null
  now?: Date
}

export type PolicyErrorCode =
  | 'INVALID_ORGANIZATION_ROLE'
  | 'INVALID_ORGANIZATION_STATUS'
  | 'INVALID_ORGANIZATION_ID'
  | 'INVALID_MEMBERSHIP'
  | 'INVITATION_NOT_ELIGIBLE'

export type PolicyResult<T> =
  | { ok: true; value: T }
  | { ok: false; error: PolicyErrorCode }

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase()
}

export function isOrganizationRole(role: unknown): role is OrganizationRole {
  return role === 'owner' || role === 'admin' || role === 'member'
}

export function validateOrganizationRole(role: unknown): PolicyResult<OrganizationRole> {
  return isOrganizationRole(role)
    ? { ok: true, value: role }
    : { ok: false, error: 'INVALID_ORGANIZATION_ROLE' }
}

export function canManageTeam(role: OrganizationRole): boolean {
  return role === 'owner' || role === 'admin'
}

// An owner is never removed here, and only the owner may remove an organization admin.
export function canRemoveMember(actorRole: OrganizationRole, targetRole: unknown): boolean {
  if (targetRole === 'member') return canManageTeam(actorRole)
  return targetRole === 'admin' && actorRole === 'owner'
}

export function isOrganizationStatus(status: unknown): status is OrganizationStatus {
  return status === 'PENDING_APPROVAL' || status === 'ACTIVE' || status === 'SUSPENDED'
}

export function validateOrganizationStatus(status: unknown): PolicyResult<OrganizationStatus> {
  return isOrganizationStatus(status)
    ? { ok: true, value: status }
    : { ok: false, error: 'INVALID_ORGANIZATION_STATUS' }
}

export function evaluateOrganizationScope(input: {
  organizationId: unknown
  activeMember: OrganizationMembership | null
  allowedOrganizationRoles: readonly OrganizationRole[]
  platformRole?: unknown
  platformAdminPath?: boolean
}): PolicyResult<{ organizationId: string; organizationRole: OrganizationRole | null }> {
  if (typeof input.organizationId !== 'string' || input.organizationId.trim().length === 0) {
    return { ok: false, error: 'INVALID_ORGANIZATION_ID' }
  }

  if (input.platformAdminPath) {
    if (input.platformRole !== 'ADMIN') return { ok: false, error: 'INVALID_MEMBERSHIP' }
    return { ok: true, value: { organizationId: input.organizationId, organizationRole: null } }
  }

  if (!input.activeMember) return { ok: false, error: 'INVALID_MEMBERSHIP' }
  if (input.activeMember.organizationId !== input.organizationId) return { ok: false, error: 'INVALID_MEMBERSHIP' }
  if (!isOrganizationRole(input.activeMember.role)) return { ok: false, error: 'INVALID_MEMBERSHIP' }
  if (!input.allowedOrganizationRoles.includes(input.activeMember.role)) return { ok: false, error: 'INVALID_MEMBERSHIP' }

  return {
    ok: true,
    value: { organizationId: input.organizationId, organizationRole: input.activeMember.role },
  }
}

export function evaluateInvitationEligibility(input: InvitationEligibilityInput): PolicyResult<{ normalizedEmail: string }> {
  if (input.status !== 'pending') return { ok: false, error: 'INVITATION_NOT_ELIGIBLE' }
  if (input.acceptedAt) return { ok: false, error: 'INVITATION_NOT_ELIGIBLE' }
  if (!input.userEmailVerified) return { ok: false, error: 'INVITATION_NOT_ELIGIBLE' }
  if (!input.expiresAt) return { ok: false, error: 'INVITATION_NOT_ELIGIBLE' }

  const now = input.now ?? new Date()
  if (input.expiresAt.getTime() <= now.getTime()) return { ok: false, error: 'INVITATION_NOT_ELIGIBLE' }

  const invitationEmail = normalizeEmail(input.invitationEmail)
  const userEmail = normalizeEmail(input.userEmail)
  if (!invitationEmail || !userEmail || invitationEmail !== userEmail) {
    return { ok: false, error: 'INVITATION_NOT_ELIGIBLE' }
  }

  return { ok: true, value: { normalizedEmail: invitationEmail } }
}

// An invited person often signs up as a candidate by mistake. Such an account can become
// an employer account only while it has no candidate data.
export function invitationAccountAction(platformRole: unknown, hasCandidateData: boolean): 'KEEP' | 'MAKE_EMPLOYER' | 'BLOCK' {
  if (platformRole === 'EMPLOYER') return 'KEEP'
  if (platformRole === 'CANDIDATE' && !hasCandidateData) return 'MAKE_EMPLOYER'
  return 'BLOCK'
}

export function isOnlyRoleAllowed(globalRole: unknown, allowed: readonly Role[]): boolean {
  return typeof globalRole === 'string' && allowed.includes(globalRole as Role)
}
