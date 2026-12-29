import type { Metadata } from 'next'
import { desc, inArray } from 'drizzle-orm'

import { RetryEmailButton } from '@/components/admin/retry-email-button'
import { db } from '@/lib/db'
import * as schema from '@/lib/db/schema'
import { statusLabel } from '@/lib/status'
import { ADMIN_ONLY, requireRole } from '@/server/auth-guard'

export const metadata: Metadata = { title: 'Email delivery | JobCred', robots: { index: false, follow: false } }

export default async function NotificationsPage() {
  // The layout also checks the role; a page must not rely on that alone.
  if (!(await requireRole(ADMIN_ONLY)).ok) return null
  const rows = await db.select().from(schema.notification)
    .where(inArray(schema.notification.status, ['FAILED', 'PENDING']))
    .orderBy(desc(schema.notification.createdAt))
    .limit(50)

  return (
    <section className="admin-content" aria-labelledby="notifications-heading">
      <h1 id="notifications-heading">Email delivery</h1>
      <div className="admin-empty-card">
        <h2>Failed or waiting</h2>
        <p>Sign-in, verification and invitation emails are not listed here. People can request those again themselves.</p>
        {rows.length === 0 ? <p>No delivery problems.</p> : (
          <ul>{rows.map((row) => (
            <li key={row.id}><strong>{row.template === 'sharing-request' ? 'Sharing request to a candidate' : 'Shortlist ready, to an employer'}</strong><p>{statusLabel(row.status)}: {row.error ?? 'no result yet'}, {row.createdAt.toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}</p>{row.jobRequirementId && <RetryEmailButton id={row.id} />}</li>
          ))}</ul>
        )}
      </div>
    </section>
  )
}
