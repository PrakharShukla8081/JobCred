import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { count, gt, inArray } from 'drizzle-orm'

import { db } from '@/lib/db'
import * as schema from '@/lib/db/schema'
import { ADMIN_ONLY, requireRole } from '@/server/auth-guard'

export const metadata: Metadata = {
  title: 'Admin overview | JobCred',
  robots: { index: false, follow: false },
}

export default async function AdminPage() {
  const access = await requireRole(ADMIN_ONLY)

  if (!access.ok) {
    if (access.error === 'UNAUTHENTICATED') redirect('/sign-in?redirect=%2Fadmin')

    return (
      <section className="admin-denied-card" aria-labelledby="admin-denied-heading">
        <h1 id="admin-denied-heading">Access denied.</h1>
        <p>You do not have permission to access this area.</p>
      </section>
    )
  }

  const weekAgo = new Date(new Date().getTime() - 7 * 24 * 60 * 60 * 1000)
  const [[roles], [requests], [emails], [leads]] = await Promise.all([
    db.select({ total: count() }).from(schema.jobRequirement).where(inArray(schema.jobRequirement.status, ['SUBMITTED', 'IN_REVIEW'])),
    db.select({ total: count() }).from(schema.dataRequest).where(inArray(schema.dataRequest.status, ['OPEN', 'IN_PROGRESS'])),
    db.select({ total: count() }).from(schema.notification).where(inArray(schema.notification.status, ['FAILED', 'PENDING'])),
    db.select({ total: count() }).from(schema.leads).where(gt(schema.leads.createdAt, weekAgo)),
  ])
  const stats = [
    ['Roles waiting for review', roles.total, '/ops/roles'],
    ['Open data requests', requests.total, '/admin/requests'],
    ['Emails failed or waiting', emails.total, '/admin/notifications'],
    ['Leads in the last 7 days', leads.total, '/admin/leads'],
  ] as const

  return (
    <section className="admin-content" aria-labelledby="admin-overview-heading">
      <span className="eyebrow"><span className="eyebrow-dot" />JobCred administration</span>
      <h1 id="admin-overview-heading">Overview.</h1>
      <div className="admin-stats">
        {stats.map(([label, total, href]) => <Link className="admin-stat" href={href} key={href}><strong>{total}</strong>{label}</Link>)}
      </div>
    </section>
  )
}
