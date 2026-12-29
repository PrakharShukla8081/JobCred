import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { asc, eq } from 'drizzle-orm'

import { RequestStatusForm } from '@/components/privacy/request-status-form'
import { db } from '@/lib/db'
import * as schema from '@/lib/db/schema'
import { statusLabel } from '@/lib/status'
import { ADMIN_ONLY, requireRole } from '@/server/auth-guard'
import { nextRequestStatuses } from '@/server/privacy-policy'

export const metadata: Metadata = { title: 'Data requests | JobCred', robots: { index: false, follow: false } }

export default async function AdminRequestsPage() {
  const access = await requireRole(ADMIN_ONLY)
  if (!access.ok) {
    if (access.error === 'UNAUTHENTICATED') redirect('/sign-in?redirect=%2Fadmin%2Frequests')
    return null
  }

  // Oldest first; unfinished statuses sort before closed ones by enum order.
  const requests = await db.select({ request: schema.dataRequest, email: schema.user.email })
    .from(schema.dataRequest)
    .innerJoin(schema.user, eq(schema.dataRequest.userId, schema.user.id))
    .orderBy(asc(schema.dataRequest.status), asc(schema.dataRequest.createdAt))
    .limit(100)

  return (
    <section className="admin-empty-card" aria-labelledby="requests-heading">
      <h1 id="requests-heading">Data requests</h1>
      <p>Changing a status does not change or delete any data. Do that work first, then mark the request completed.</p>
      {requests.length === 0 ? <p>No requests yet.</p> : (
        <ul>{requests.map(({ request, email }) => (
          <li key={request.id}>
            <strong>{statusLabel(request.type)}</strong> <span className="role-status-badge">{statusLabel(request.status)}</span><p>{email}, {request.createdAt.toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata' })}</p>
            <p>{request.details}</p>
            {request.resolutionNote && <p>Note: {request.resolutionNote}</p>}
            {nextRequestStatuses(request.status).length > 0 && <RequestStatusForm requestId={request.id} nextStatuses={nextRequestStatuses(request.status)} />}
          </li>
        ))}</ul>
      )}
    </section>
  )
}
