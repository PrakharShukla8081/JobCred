import { desc, eq } from 'drizzle-orm'

import { db } from '@/lib/db'
import * as schema from '@/lib/db/schema'
import { writeAuditEvent } from '@/server/audit'
import { getCv, storageFailed } from '@/server/cv-storage'
import { assignedReviewerAccess } from '@/server/evidence-access'

const fail = (error: string, status: number) => Response.json({ error }, { status })

// The assigned reviewer downloads the latest CV to check evidence. Every download is logged.
export async function GET(request: Request) {
  const params = new URL(request.url).searchParams
  const candidateId = params.get('candidateId') ?? ''
  const access = await assignedReviewerAccess(params.get('roleId') ?? '', candidateId)
  if (!access) return fail('FORBIDDEN', 403)

  const [document] = await db.select().from(schema.candidateDocument)
    .where(eq(schema.candidateDocument.candidateId, candidateId))
    .orderBy(desc(schema.candidateDocument.createdAt))
    .limit(1)
  if (!document) return fail('NOT_FOUND', 404)
  const bytes = await getCv(document.storageKey).catch(storageFailed)
  if (!bytes) return fail('STORAGE_UNAVAILABLE', 503)

  await writeAuditEvent({
    organizationId: access.organizationId, actorUserId: access.actor.id, actorRole: access.actor.role,
    action: 'CV_DOWNLOADED', entityType: 'candidate_document', entityId: document.id,
    subjectUserId: access.subjectUserId, result: 'SUCCESS',
  })

  // The original file name can contain the candidate's name, so it is not used.
  const extension = document.storageKey.split('.').pop()
  return new Response(new Uint8Array(bytes), {
    headers: {
      'Content-Type': document.mimeType,
      'Content-Disposition': `attachment; filename="candidate-cv.${extension}"`,
      'Cache-Control': 'private, no-store',
      'X-Content-Type-Options': 'nosniff',
    },
  })
}
