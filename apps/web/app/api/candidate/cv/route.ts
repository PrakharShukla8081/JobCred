import { randomUUID } from 'node:crypto'
import { and, count, desc, eq, gt } from 'drizzle-orm'

import { db } from '@/lib/db'
import * as schema from '@/lib/db/schema'
import { writeAuditEvent } from '@/server/audit'
import { ensureCandidate, loadSelf } from '@/server/candidates-self'
import { CV_TYPES, MAX_CV_BYTES, MAX_CV_UPLOADS_PER_DAY, detectCvType } from '@/server/cv-file'
import { getCv, putCv, storageFailed } from '@/server/cv-storage'
import { isSameOrigin } from '@/server/same-origin'

const fail = (error: string, status: number) => Response.json({ error }, { status })

export async function POST(request: Request) {
  if (!isSameOrigin(request.headers.get('origin'), request.headers.get('host'))) return fail('FORBIDDEN', 403)

  const self = await loadSelf()
  if (!self.ok) return fail(self.error, 403)

  if (self.candidateId) {
    const [recent] = await db.select({ total: count() }).from(schema.candidateDocument).where(and(
      eq(schema.candidateDocument.candidateId, self.candidateId),
      gt(schema.candidateDocument.createdAt, new Date(Date.now() - 24 * 60 * 60 * 1000)),
    ))
    if (recent.total >= MAX_CV_UPLOADS_PER_DAY) return fail('UPLOAD_LIMIT', 429)
  }

  const declared = Number(request.headers.get('content-length'))
  if (!declared || declared > MAX_CV_BYTES + 100_000) return fail('TOO_LARGE', 413)

  const form = await request.formData().catch(() => null)
  const file = form?.get('cv')
  if (!(file instanceof File)) return fail('INVALID_FILE', 400)
  const bytes = Buffer.from(await file.arrayBuffer())
  const type = detectCvType(file.name, bytes)
  if (!type) return fail('INVALID_FILE', 400)

  const id = randomUUID()
  const storageKey = `${id}.${type}`
  const candidateId = self.candidateId ?? await ensureCandidate(self.userId)
  const stored = await putCv(storageKey, bytes).then(() => true, storageFailed)
  if (!stored) return fail('STORAGE_UNAVAILABLE', 503)
  await db.insert(schema.candidateDocument).values({
    id,
    candidateId,
    storageKey,
    originalName: file.name.slice(-200),
    mimeType: CV_TYPES[type],
    sizeBytes: bytes.length,
  })
  await writeAuditEvent({
    actorUserId: self.userId,
    actorRole: 'CANDIDATE',
    action: 'CV_UPLOADED',
    entityType: 'candidate_document',
    entityId: id,
    subjectUserId: self.userId,
    result: 'SUCCESS',
    metadata: { sizeBytes: bytes.length },
  })

  return Response.json({ ok: true })
}

// A candidate can download only their own latest file.
export async function GET() {
  const self = await loadSelf()
  if (!self.ok) return fail(self.error, 403)
  if (!self.candidateId) return fail('NOT_FOUND', 404)

  const [document] = await db.select().from(schema.candidateDocument)
    .where(eq(schema.candidateDocument.candidateId, self.candidateId))
    .orderBy(desc(schema.candidateDocument.createdAt))
    .limit(1)
  if (!document) return fail('NOT_FOUND', 404)

  const bytes = await getCv(document.storageKey).catch(storageFailed)
  if (!bytes) return fail('STORAGE_UNAVAILABLE', 503)

  return new Response(new Uint8Array(bytes), {
    headers: {
      'Content-Type': document.mimeType,
      'Content-Disposition': `attachment; filename*=UTF-8''${encodeURIComponent(document.originalName)}`,
      'Cache-Control': 'private, no-store',
      'X-Content-Type-Options': 'nosniff',
    },
  })
}
