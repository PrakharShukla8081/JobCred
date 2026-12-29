'use server'

import { z } from 'zod'

import { writeAuditEvent } from '@/server/audit'
import { ADMIN_ONLY, requireRole } from '@/server/auth-guard'
import { resendNotification } from '.'

export async function retryNotification(input: unknown) {
  const guard = await requireRole(ADMIN_ONLY)
  if (!guard.ok) return { ok: false as const, error: 'FORBIDDEN' as const }
  const parsed = z.object({ id: z.string().min(1).max(128) }).strict().safeParse(input)
  if (!parsed.success) return { ok: false as const, error: 'NOT_FOUND' as const }
  const result = await resendNotification(parsed.data.id)
  if (result === 'NOT_FOUND') return { ok: false as const, error: result }
  await writeAuditEvent({
    actorUserId: guard.context.user.id, actorRole: 'ADMIN', action: 'NOTIFICATION_RETRIED',
    entityType: 'notification', entityId: parsed.data.id, result: result === 'FAILED' ? 'SYSTEM_ERROR' : 'SUCCESS', metadata: { outcome: result },
  })
  return { ok: true as const, result }
}
