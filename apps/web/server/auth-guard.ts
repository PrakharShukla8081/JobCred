import type { Role } from '@jobcred/shared'
import { isJobCredRole } from './auth-policy'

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
  | { ok: false, error: AuthorizationErrorCode }

export type AuthorizationOptions = {
  allowedRoles: readonly Role[]
  requireEmailVerified?: boolean
}

export function evaluateAuthorization(
  sessionUser: {
    id?: unknown
    role?: unknown
    emailVerified?: unknown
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
  })
}

export async function requireSession(options?: { requireEmailVerified?: boolean }): Promise<AuthorizationResult> {
  return requireRole(['ADMIN', 'REVIEWER', 'EMPLOYER', 'CANDIDATE'], options)
}
