import type { Role } from '@jobcred/shared'

export type PublicSignupRole = 'CANDIDATE' | 'EMPLOYER'

export function resolvePublicSignupRole(suppliedRole: unknown): PublicSignupRole {
  if (suppliedRole === undefined || suppliedRole === null) return 'CANDIDATE'

  if (suppliedRole === 'CANDIDATE' || suppliedRole === 'EMPLOYER') {
    return suppliedRole
  }

  throw new Error('Elevated roles cannot be assigned during public sign up.')
}

export function canCreateOrganization(globalRole: unknown): boolean {
  return globalRole === 'ADMIN'
}

export function isJobCredRole(role: unknown): role is Role {
  return role === 'ADMIN' || role === 'REVIEWER' || role === 'EMPLOYER' || role === 'CANDIDATE'
}
