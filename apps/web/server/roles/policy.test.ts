import { describe, expect, it } from 'vitest'

import { evaluateAuthorization } from '../auth-guard'
import { evaluateOrganizationScope } from '../organizations/policy'
import {
  canEmployerEditRole,
  canEmployerSubmitRole,
  storedRoleToSubmitInput,
  canTransitionRoleStatus,
  parseRoleDraftInput,
  parseRoleSubmitInput,
} from './policy'

const validRole = {
  title: 'Backend Engineer',
  roleFamily: 'backend',
  description: 'Build reliable APIs.',
  roleBrief: 'The role owns backend services and integrations.',
  mandatoryRequirements: ['API development experience'],
}

describe('role policies', () => {
  it('validates required fields before submission', () => {
    expect(parseRoleSubmitInput(validRole).success).toBe(true)
    expect(parseRoleSubmitInput({ ...validRole, mandatoryRequirements: [] }).success).toBe(false)
    expect(parseRoleSubmitInput({ ...validRole, roleBrief: '' }).success).toBe(false)
  })

  it('rejects protected attributes and percentage fields', () => {
    expect(parseRoleDraftInput({ ...validRole, age: 30 }).success).toBe(false)
    expect(parseRoleDraftInput({ ...validRole, match_score: 80 }).success).toBe(false)
  })

  it('allows edit and submit only while DRAFT', () => {
    expect(canEmployerEditRole('DRAFT')).toBe(true)
    expect(canEmployerEditRole('SUBMITTED')).toBe(false)
    expect(canEmployerSubmitRole('DRAFT', validRole)).toBe(true)
    expect(canEmployerSubmitRole('SUBMITTED', validRole)).toBe(false)
  })

  it('denies cross-org read/edit/submit and does not disclose org existence', () => {
    const orgA = evaluateOrganizationScope({
      organizationId: 'org-b',
      activeMember: { organizationId: 'org-a', userId: 'employer-a', role: 'member' },
      allowedOrganizationRoles: ['owner', 'admin', 'member'],
      platformRole: 'EMPLOYER',
    })

    expect(orgA).toEqual({ ok: false, error: 'INVALID_MEMBERSHIP' })
    expect(JSON.stringify(orgA)).not.toContain('org-b')
  })

  it('denies unauthenticated and non-employer users', () => {
    expect(evaluateAuthorization(null, { allowedRoles: ['EMPLOYER'] })).toEqual({ ok: false, error: 'UNAUTHENTICATED' })
    expect(evaluateAuthorization({ id: 'candidate', role: 'CANDIDATE', emailVerified: true }, { allowedRoles: ['EMPLOYER'] })).toEqual({ ok: false, error: 'FORBIDDEN' })
  })

  it('denies an employer with no organization membership', () => {
    expect(evaluateOrganizationScope({
      organizationId: 'org-a',
      activeMember: null,
      allowedOrganizationRoles: ['owner', 'admin', 'member'],
      platformRole: 'EMPLOYER',
    })).toEqual({ ok: false, error: 'INVALID_MEMBERSHIP' })
  })
})

describe('ops role status transitions', () => {
  it('allows only explicit forward role transitions', () => {
    expect(canTransitionRoleStatus('SUBMITTED', 'IN_REVIEW')).toBe(true)
    expect(canTransitionRoleStatus('IN_REVIEW', 'APPROVED')).toBe(true)
    expect(canTransitionRoleStatus('PAUSED', 'IN_REVIEW')).toBe(true)
    expect(canTransitionRoleStatus('APPROVED', 'CLOSED')).toBe(true)
  })

  it('blocks DRAFT and invalid backward jumps', () => {
    expect(canTransitionRoleStatus('DRAFT', 'IN_REVIEW')).toBe(false)
    expect(canTransitionRoleStatus('APPROVED', 'SUBMITTED')).toBe(false)
    expect(canTransitionRoleStatus('CLOSED', 'IN_REVIEW')).toBe(false)
  })
})

describe('submitting a stored role', () => {
  const stored = {
    title: 'Backend engineer', roleFamily: 'Backend', locationMode: null, location: null, employmentType: null,
    experienceMin: null, experienceMax: null, description: 'Build APIs', roleBrief: 'Team of five', mandatoryRequirements: ['SQL'], notes: '',
  }

  it('works when the optional fields were left empty', () => {
    expect(canEmployerSubmitRole('DRAFT', storedRoleToSubmitInput(stored))).toBe(true)
  })

  it('still needs the required fields', () => {
    expect(canEmployerSubmitRole('DRAFT', storedRoleToSubmitInput({ ...stored, roleBrief: '' }))).toBe(false)
  })
})
