import type { Role } from '@jobcred/shared'

export const MFA_ROLES: readonly Role[] = ['ADMIN', 'REVIEWER']

export function isMfaRole(role: unknown): boolean {
  return MFA_ROLES.includes(role as Role)
}

// Off unless set explicitly, so staff can set up their authenticator before it is enforced.
export function isStaffMfaRequired(value: string | undefined): boolean {
  return value?.trim().toLowerCase() === 'true'
}

// Which audit event a user update stands for. Sign-in with a code does not update the user row.
export function mfaAuditAction(path: unknown, twoFactorEnabled: unknown): 'MFA_ENABLED' | 'MFA_DISABLED' | null {
  if (path === '/two-factor/verify-totp' && twoFactorEnabled === true) return 'MFA_ENABLED'
  if (path === '/two-factor/disable' && twoFactorEnabled === false) return 'MFA_DISABLED'
  return null
}
