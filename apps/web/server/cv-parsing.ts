'use server'

import { randomUUID } from 'node:crypto'
import { and, desc, eq, isNull } from 'drizzle-orm'
import { after } from 'next/server'
import { z } from 'zod'

import { db } from '@/lib/db'
import * as schema from '@/lib/db/schema'
import { writeAuditEvent } from '@/server/audit'
import { loadSelf } from '@/server/candidates-self'
import { ProfileInputSchema, SkillNameSchema } from './candidates-policy'
import { PARSER_VERSION, parseCvText } from './cv-parse'
import { getCv } from './cv-storage'
import { extractCvText } from './cv-text'

const STALE_MS = 2 * 60 * 1000
const PARSE_TIMEOUT_MS = 30 * 1000

function withTimeout<T>(work: Promise<T>): Promise<T> {
  let timer: ReturnType<typeof setTimeout>
  const limit = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error('Parsing took too long.')), PARSE_TIMEOUT_MS)
  })
  return Promise.race([work, limit]).finally(() => clearTimeout(timer))
}

async function latestDocument(candidateId: string) {
  const [document] = await db.select().from(schema.candidateDocument)
    .where(eq(schema.candidateDocument.candidateId, candidateId))
    .orderBy(desc(schema.candidateDocument.createdAt))
    .limit(1)
  return document
}

// Temporary: runs after the response. Move to a job queue (Inngest or Trigger.dev) before production.
async function runParse(parseId: string, userId: string, storageKey: string, mimeType: string) {
  let outcome: { status: 'DONE' | 'FAILED'; result: unknown }
  try {
    const parsed = parseCvText(await withTimeout(getCv(storageKey).then((bytes) => extractCvText(bytes, mimeType))))
    const found = Object.values(parsed).some((items) => items.length > 0)
    outcome = found ? { status: 'DONE', result: parsed } : { status: 'FAILED', result: null }
  } catch {
    outcome = { status: 'FAILED', result: null }
  }

  // Consent may have been withdrawn while the file was being read.
  const consent = await db.query.consentRecord.findFirst({
    where: and(eq(schema.consentRecord.userId, userId), eq(schema.consentRecord.stage, 'PROCESSING'), isNull(schema.consentRecord.withdrawnAt)),
  })
  if (!consent) outcome = { status: 'FAILED', result: null }
  await db.update(schema.cvParse).set(outcome).where(eq(schema.cvParse.id, parseId))
}

export async function getMyCvParse() {
  const self = await loadSelf()
  if (!self.ok || !self.candidateId) return null
  const document = await latestDocument(self.candidateId)
  if (!document) return null
  const parse = await db.query.cvParse.findFirst({ where: eq(schema.cvParse.documentId, document.id) })
  if (!parse) return { status: 'NONE' as const }
  if (parse.confirmedAt) return { status: 'CONFIRMED' as const }
  if (parse.status === 'PENDING' && Date.now() - parse.updatedAt.getTime() > STALE_MS) return { status: 'FAILED' as const }
  return { status: parse.status, id: parse.id, result: parse.result as ReturnType<typeof parseCvText> | null }
}

export async function startMyCvParse() {
  const self = await loadSelf()
  if (!self.ok || !self.candidateId) return { ok: false as const }
  const document = await latestDocument(self.candidateId)
  if (!document) return { ok: false as const }

  const existing = await db.query.cvParse.findFirst({ where: eq(schema.cvParse.documentId, document.id) })
  const running = existing?.status === 'PENDING' && Date.now() - existing.updatedAt.getTime() <= STALE_MS
  if (running || existing?.status === 'DONE') return { ok: true as const }

  const [row] = await db.insert(schema.cvParse)
    .values({ id: randomUUID(), documentId: document.id, candidateId: self.candidateId, parserVersion: PARSER_VERSION })
    .onConflictDoUpdate({ target: schema.cvParse.documentId, set: { status: 'PENDING', parserVersion: PARSER_VERSION, updatedAt: new Date() } })
    .returning({ id: schema.cvParse.id })
  await writeAuditEvent({
    actorUserId: self.userId, actorRole: 'CANDIDATE', action: 'CV_PARSE_REQUESTED',
    entityType: 'cv_parse', entityId: row.id, subjectUserId: self.userId, result: 'SUCCESS',
    metadata: { parserVersion: PARSER_VERSION },
  })
  after(() => runParse(row.id, self.userId, document.storageKey, document.mimeType))
  return { ok: true as const }
}

const ConfirmSchema = z.object({
  parseId: z.string().min(1).max(128),
  profile: ProfileInputSchema,
  skills: z.array(SkillNameSchema.shape.name).max(50),
}).strict()

// Saves what the candidate reviewed. Skills stay Self-reported.
export async function confirmMyCvParse(input: unknown) {
  const parsed = ConfirmSchema.safeParse(input)
  if (!parsed.success) return { ok: false as const }
  const self = await loadSelf()
  if (!self.ok || !self.candidateId) return { ok: false as const }
  const candidateId = self.candidateId
  const { parseId, profile, skills } = parsed.data

  return db.transaction(async (tx) => {
    const claimed = await tx.update(schema.cvParse).set({ confirmedAt: new Date() })
      .where(and(eq(schema.cvParse.id, parseId), eq(schema.cvParse.candidateId, candidateId), eq(schema.cvParse.status, 'DONE'), isNull(schema.cvParse.confirmedAt)))
      .returning({ id: schema.cvParse.id })
    if (claimed.length === 0) return { ok: false as const }

    const [latest] = await tx.select().from(schema.candidateProfileVersion)
      .where(eq(schema.candidateProfileVersion.candidateId, candidateId))
      .orderBy(desc(schema.candidateProfileVersion.version))
      .limit(1)
    await tx.insert(schema.candidateProfileVersion).values({ id: randomUUID(), candidateId, version: (latest?.version ?? 0) + 1, ...profile })

    const existing = await tx.select().from(schema.candidateSkill).where(eq(schema.candidateSkill.candidateId, candidateId))
    const seen = new Set(existing.map((skill) => skill.name.toLowerCase()))
    for (const name of skills) {
      if (seen.has(name.toLowerCase()) || seen.size >= 100) continue
      seen.add(name.toLowerCase())
      await tx.insert(schema.candidateSkill).values({ id: randomUUID(), candidateId, name, evidenceStatus: 'SELF_REPORTED' })
    }
    await writeAuditEvent({
      actorUserId: self.userId, actorRole: 'CANDIDATE', action: 'PROFILE_UPDATED',
      entityType: 'cv_parse', entityId: parseId, subjectUserId: self.userId, result: 'SUCCESS',
    }, tx as never)
    return { ok: true as const }
  })
}
