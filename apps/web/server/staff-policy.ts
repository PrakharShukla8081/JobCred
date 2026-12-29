import { z } from 'zod'

export const StaffChangeSchema = z.object({
  email: z.string().trim().toLowerCase().email().max(254),
  action: z.enum(['GRANT', 'REVOKE']),
}).strict()

type Target = { id: string; role: string; emailVerified: boolean; hasCandidateData: boolean; isMember: boolean }
export type StaffError = 'NOT_FOUND' | 'NOT_VERIFIED' | 'NOT_ELIGIBLE'

// Reviewer access goes only to a verified account that is neither a real candidate nor part of an employer.
export function reviewerChange(action: 'GRANT' | 'REVOKE', target: Target | null): { ok: true; role: 'REVIEWER' | 'CANDIDATE' } | { ok: false; error: StaffError } {
  if (!target) return { ok: false, error: 'NOT_FOUND' }
  if (action === 'REVOKE') return target.role === 'REVIEWER' ? { ok: true, role: 'CANDIDATE' } : { ok: false, error: 'NOT_ELIGIBLE' }
  if (!target.emailVerified) return { ok: false, error: 'NOT_VERIFIED' }
  if (target.role !== 'CANDIDATE' || target.hasCandidateData || target.isMember) return { ok: false, error: 'NOT_ELIGIBLE' }
  return { ok: true, role: 'REVIEWER' }
}
