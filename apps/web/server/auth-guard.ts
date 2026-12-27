import type { Role } from '@jobcred/shared'
import { isJobCredRole } from './auth-policy'
import { isMfaRole, isStaffMfaRequired } from './mfa-policy'

export type AuthorizationUser = {
  id: string
  role: Role
  emailVerified: boolean
}

export type AuthorizationContext = {
  user: AuthorizationUser
}

export type AuthorizationErrorCode = 'UNAUTHENTICATED' | 'FORBIDDEN'

export type AuthorizationResult =
  | { ok: true; context: AuthorizationContext }
  // `reason` lets a page send staff to set up MFA; callers that ignore it still see FORBIDDEN.
  | { ok: false, error: AuthorizationErrorCode, reason?: 'MFA_REQUIRED' }

export type AuthorizationOptions = {
  allowedRoles: readonly Role[]
  requireEmailVerified?: boolean
  requireStaffMfa?: boolean
}

export function evaluateAuthorization(
  sessionUser: {
    id?: unknown
    role?: unknown
    emailVerified?: unknown
    twoFactorEnabled?: unknown
  } | null,
  options: AuthorizationOptions,
): AuthorizationResult {
  if (!sessionUser) {
    return { ok: false, error: 'UNAUTHENTICATED' }
  }

  if (typeof sessionUser.id !== 'string' || sessionUser.id.length === 0) {
    return { ok: false, error: 'FORBIDDEN' }
  }

  if (!isJobCredRole(sessionUser.role)) {
    return { ok: false, error: 'FORBIDDEN' }
  }

  const requireEmailVerified = options.requireEmailVerified ?? true
  if (requireEmailVerified && sessionUser.emailVerified !== true) {
    return { ok: false, error: 'FORBIDDEN' }
  }

  if (!options.allowedRoles.includes(sessionUser.role)) {
    return { ok: false, error: 'FORBIDDEN' }
  }

  if (options.requireStaffMfa && isMfaRole(sessionUser.role) && sessionUser.twoFactorEnabled !== true) {
    return { ok: false, error: 'FORBIDDEN', reason: 'MFA_REQUIRED' }
  }

  return {
    ok: true,
    context: {
      user: {
        id: sessionUser.id,
        role: sessionUser.role,
        emailVerified: sessionUser.emailVerified === true,
      },
    },
  }
}

export const ADMIN_ONLY: readonly Role[] = ['ADMIN']
export const OPS_ROLES: readonly Role[] = ['ADMIN', 'REVIEWER']

export function evaluateAdmin(sessionUser: Parameters<typeof evaluateAuthorization>[0]): AuthorizationResult {
  return evaluateAuthorization(sessionUser, { allowedRoles: ADMIN_ONLY })
}

export function evaluateOps(sessionUser: Parameters<typeof evaluateAuthorization>[0]): AuthorizationResult {
  return evaluateAuthorization(sessionUser, { allowedRoles: OPS_ROLES })
}

// EMPLOYER access must additionally pass organization-membership scoping in Tasks 1.5/1.6.
// A global EMPLOYER role alone must never authorize organization-owned data.

export async function requireRole(
  allowedRoles: readonly Role[],
  options?: { requireEmailVerified?: boolean },
): Promise<AuthorizationResult> {
  const [{ headers }, { auth }] = await Promise.all([
    import('next/headers'),
    import('./auth'),
  ])
  const session = await auth.api.getSession({ headers: await headers() })
  return evaluateAuthorization(session?.user ?? null, {
    allowedRoles,
    requireEmailVerified: options?.requireEmailVerified,
    requireStaffMfa: isStaffMfaRequired(process.env.REQUIRE_STAFF_MFA),
  })
}

export async function requireSession(options?: { requireEmailVerified?: boolean }): Promise<AuthorizationResult> {
  return requireRole(['ADMIN', 'REVIEWER', 'EMPLOYER', 'CANDIDATE'], options)
}
