import { randomUUID } from 'node:crypto'
import { and, eq, isNull } from 'drizzle-orm'

import { db } from '@/lib/db'
import * as schema from '@/lib/db/schema'
import { requireRole } from '@/server/auth-guard'

// Every read and write is limited to the signed-in candidate, who needs an active processing consent.
export async function loadSelf() {
  const guard = await requireRole(['CANDIDATE'])
  if (!guard.ok) return { ok: false as const, error: 'FORBIDDEN' as const }
  const userId = guard.context.user.id

  const consent = await db.query.consentRecord.findFirst({
    where: and(
      eq(schema.consentRecord.userId, userId),
      eq(schema.consentRecord.stage, 'PROCESSING'),
      isNull(schema.consentRecord.withdrawnAt),
    ),
  })
  if (!consent) return { ok: false as const, error: 'NO_CONSENT' as const }

  const record = await db.query.candidate.findFirst({ where: eq(schema.candidate.userId, userId) })
  return { ok: true as const, userId, candidateId: record?.id ?? null }
}

export async function ensureCandidate(userId: string) {
  await db.insert(schema.candidate).values({ id: randomUUID(), userId }).onConflictDoNothing({ target: schema.candidate.userId })
  const record = await db.query.candidate.findFirst({ where: eq(schema.candidate.userId, userId) })
  return record!.id
}
