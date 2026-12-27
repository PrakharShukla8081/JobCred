'use server'

import { randomUUID } from 'node:crypto'
import { and, desc, eq, isNull } from 'drizzle-orm'
import { z } from 'zod'

import { db } from '@/lib/db'
import * as schema from '@/lib/db/schema'
import { writeAuditEvent } from '@/server/audit'
import { requireRole } from '@/server/auth-guard'
import { ProfileInputSchema, SkillNameSchema } from './candidates-policy'

type Result = { ok: true } | { ok: false; error: 'FORBIDDEN' | 'NO_CONSENT' | 'INVALID_INPUT' | 'DUPLICATE' }

// Every read and write is limited to the signed-in candidate, who needs an active processing consent.
async function loadSelf() {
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

async function ensureCandidate(userId: string) {
  await db.insert(schema.candidate).values({ id: randomUUID(), userId }).onConflictDoNothing({ target: schema.candidate.userId })
  const record = await db.query.candidate.findFirst({ where: eq(schema.candidate.userId, userId) })
  return record!.id
}

function audit(userId: string, entityType: string, entityId: string) {
  return writeAuditEvent({
    actorUserId: userId,
    actorRole: 'CANDIDATE',
    action: 'PROFILE_UPDATED',
    entityType,
    entityId,
    subjectUserId: userId,
    result: 'SUCCESS',
    metadata: {},
  })
}

export async function getMyProfile() {
  const self = await loadSelf()
  if (!self.ok) return self
  if (!self.candidateId) return { ok: true as const, profile: null, skills: [] }

  const [profile] = await db.select().from(schema.candidateProfileVersion)
    .where(eq(schema.candidateProfileVersion.candidateId, self.candidateId))
    .orderBy(desc(schema.candidateProfileVersion.version))
    .limit(1)
  const skills = await db.select().from(schema.candidateSkill)
    .where(eq(schema.candidateSkill.candidateId, self.candidateId))

  return { ok: true as const, profile: profile ?? null, skills }
}

export async function saveMyProfile(input: unknown): Promise<Result> {
  const parsed = ProfileInputSchema.safeParse(input)
  if (!parsed.success) return { ok: false, error: 'INVALID_INPUT' }
  const self = await loadSelf()
  if (!self.ok) return self

  const candidateId = self.candidateId ?? await ensureCandidate(self.userId)
  const [latest] = await db.select().from(schema.candidateProfileVersion)
    .where(eq(schema.candidateProfileVersion.candidateId, candidateId))
    .orderBy(desc(schema.candidateProfileVersion.version))
    .limit(1)
  const id = randomUUID()
  await db.insert(schema.candidateProfileVersion).values({ id, candidateId, version: (latest?.version ?? 0) + 1, ...parsed.data })
  await audit(self.userId, 'candidate_profile_version', id)
  return { ok: true }
}

export async function addMySkill(input: unknown): Promise<Result> {
  const parsed = SkillNameSchema.safeParse(input)
  if (!parsed.success) return { ok: false, error: 'INVALID_INPUT' }
  const self = await loadSelf()
  if (!self.ok) return self

  const candidateId = self.candidateId ?? await ensureCandidate(self.userId)
  const existing = await db.select().from(schema.candidateSkill).where(eq(schema.candidateSkill.candidateId, candidateId))
  if (existing.some((skill) => skill.name.toLowerCase() === parsed.data.name.toLowerCase())) return { ok: false, error: 'DUPLICATE' }
  if (existing.length >= 100) return { ok: false, error: 'INVALID_INPUT' }

  const id = randomUUID()
  // The evidence status is always set by the server.
  await db.insert(schema.candidateSkill).values({ id, candidateId, name: parsed.data.name, evidenceStatus: 'SELF_REPORTED' })
  await audit(self.userId, 'candidate_skill', id)
  return { ok: true }
}

export async function removeMySkill(input: unknown): Promise<Result> {
  const parsed = z.object({ skillId: z.string().min(1).max(128) }).safeParse(input)
  if (!parsed.success) return { ok: false, error: 'INVALID_INPUT' }
  const self = await loadSelf()
  if (!self.ok) return self
  if (!self.candidateId) return { ok: false, error: 'FORBIDDEN' }

  await db.delete(schema.candidateSkill).where(and(
    eq(schema.candidateSkill.id, parsed.data.skillId),
    eq(schema.candidateSkill.candidateId, self.candidateId),
  ))
  await audit(self.userId, 'candidate_skill', parsed.data.skillId)
  return { ok: true }
}
