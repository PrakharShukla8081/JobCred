import { describe, expect, it } from 'vitest'

import {
  evaluateInvitationEligibility,
  evaluateOrganizationScope,
  normalizeEmail,
  validateOrganizationRole,
  validateOrganizationStatus, invitationAccountAction,
  canManageTeam,
  canRemoveMember,
} from './policy'

describe('organization role and status validation', () => {
  it('accepts only owner, admin, and member roles', () => {
    expect(validateOrganizationRole('owner')).toEqual({ ok: true, value: 'owner' })
    expect(validateOrganizationRole('admin')).toEqual({ ok: true, value: 'admin' })
    expect(validateOrganizationRole('member')).toEqual({ ok: true, value: 'member' })
    expect(validateOrganizationRole('EMPLOYER')).toEqual({ ok: false, error: 'INVALID_ORGANIZATION_ROLE' })
  })

  it('accepts only the three organization statuses', () => {
    expect(validateOrganizationStatus('PENDING_APPROVAL')).toEqual({ ok: true, value: 'PENDING_APPROVAL' })
    expect(validateOrganizationStatus('ACTIVE')).toEqual({ ok: true, value: 'ACTIVE' })
    expect(validateOrganizationStatus('SUSPENDED')).toEqual({ ok: true, value: 'SUSPENDED' })
    expect(validateOrganizationStatus('ACTIVE_OR_PENDING')).toEqual({ ok: false, error: 'INVALID_ORGANIZATION_STATUS' })
  })
})

describe('organization membership scoping', () => {
  it('allows an active organization member with an allowed organization role', () => {
    expect(evaluateOrganizationScope({
      organizationId: 'org-1',
      activeMember: { organizationId: 'org-1', userId: 'user-1', role: 'owner' },
      allowedOrganizationRoles: ['owner', 'admin'],
    })).toEqual({ ok: true, value: { organizationId: 'org-1', organizationRole: 'owner' } })
  })

  it('rejects missing membership, cross-org membership, and disallowed organization roles', () => {
    expect(evaluateOrganizationScope({ organizationId: 'org-1', activeMember: null, allowedOrganizationRoles: ['owner'] })).toEqual({ ok: false, error: 'INVALID_MEMBERSHIP' })
    expect(evaluateOrganizationScope({ organizationId: 'org-1', activeMember: { organizationId: 'org-2', userId: 'user-1', role: 'owner' }, allowedOrganizationRoles: ['owner'] })).toEqual({ ok: false, error: 'INVALID_MEMBERSHIP' })
    expect(evaluateOrganizationScope({ organizationId: 'org-1', activeMember: { organizationId: 'org-1', userId: 'user-1', role: 'member' }, allowedOrganizationRoles: ['owner', 'admin'] })).toEqual({ ok: false, error: 'INVALID_MEMBERSHIP' })
  })

  it('keeps the platform ADMIN path separate and never infers membership from EMPLOYER', () => {
    expect(evaluateOrganizationScope({ organizationId: 'org-1', activeMember: null, allowedOrganizationRoles: [], platformRole: 'ADMIN', platformAdminPath: true })).toEqual({ ok: true, value: { organizationId: 'org-1', organizationRole: null } })
    expect(evaluateOrganizationScope({ organizationId: 'org-1', activeMember: null, allowedOrganizationRoles: ['owner'], platformRole: 'EMPLOYER' })).toEqual({ ok: false, error: 'INVALID_MEMBERSHIP' })
  })
})

describe('invitation eligibility', () => {
  const now = new Date('2026-12-27T12:00:00.000Z')

  it('allows pending, future, verified, exactly matching normalized emails', () => {
    expect(evaluateInvitationEligibility({
      status: 'pending',
      expiresAt: new Date('2026-12-29T12:00:00.000Z'),
      userEmailVerified: true,
      invitationEmail: 'Employer@Example.com',
      userEmail: ' employer@example.com ',
      now,
    })).toEqual({ ok: true, value: { normalizedEmail: 'employer@example.com' } })
  })

  it('rejects expired, unverified, mismatched, already accepted, and non-pending invitations', () => {
    expect(evaluateInvitationEligibility({ status: 'pending', expiresAt: new Date(now.getTime() - 1), userEmailVerified: true, invitationEmail: 'a@example.com', userEmail: 'a@example.com', now })).toEqual({ ok: false, error: 'INVITATION_NOT_ELIGIBLE' })
    expect(evaluateInvitationEligibility({ status: 'pending', expiresAt: new Date(now.getTime() + 1000), userEmailVerified: false, invitationEmail: 'a@example.com', userEmail: 'a@example.com', now })).toEqual({ ok: false, error: 'INVITATION_NOT_ELIGIBLE' })
    expect(evaluateInvitationEligibility({ status: 'pending', expiresAt: new Date(now.getTime() + 1000), userEmailVerified: true, invitationEmail: 'a@example.com', userEmail: 'b@example.com', now })).toEqual({ ok: false, error: 'INVITATION_NOT_ELIGIBLE' })
    expect(evaluateInvitationEligibility({ status: 'accepted', expiresAt: new Date(now.getTime() + 1000), userEmailVerified: true, invitationEmail: 'a@example.com', userEmail: 'a@example.com', acceptedAt: now, now })).toEqual({ ok: false, error: 'INVITATION_NOT_ELIGIBLE' })
  })

  it('normalizes emails consistently', () => {
    expect(normalizeEmail('  USER@Example.COM ')).toBe('user@example.com')
  })
})

describe('invitation account type', () => {
  it('converts only a candidate account with no candidate data', () => {
    expect(invitationAccountAction('EMPLOYER', false)).toBe('KEEP')
    expect(invitationAccountAction('CANDIDATE', false)).toBe('MAKE_EMPLOYER')
    expect(invitationAccountAction('CANDIDATE', true)).toBe('BLOCK')
    expect(invitationAccountAction('ADMIN', false)).toBe('BLOCK')
    expect(invitationAccountAction('REVIEWER', false)).toBe('BLOCK')
  })
})

describe('employer team', () => {
  it('is managed by owners and organization admins only', () => {
    expect(canManageTeam('owner')).toBe(true)
    expect(canManageTeam('admin')).toBe(true)
    expect(canManageTeam('member')).toBe(false)
  })

  it('never removes an owner, and only the owner removes an admin', () => {
    expect(canRemoveMember('owner', 'owner')).toBe(false)
    expect(canRemoveMember('admin', 'owner')).toBe(false)
    expect(canRemoveMember('owner', 'admin')).toBe(true)
    expect(canRemoveMember('admin', 'admin')).toBe(false)
    expect(canRemoveMember('admin', 'member')).toBe(true)
    expect(canRemoveMember('member', 'member')).toBe(false)
  })
})
