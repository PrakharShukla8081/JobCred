import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { asc, eq, inArray } from 'drizzle-orm'

import { db } from '@/lib/db'
import * as schema from '@/lib/db/schema'
import { statusLabel } from '@/lib/status'
import { ADMIN_ONLY, requireRole } from '@/server/auth-guard'
import { getAdminWaiting } from '@/server/waiting'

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
        <h1 id="admin-denied-heading">Access denied</h1>
        <p>You do not have permission to access this area.</p>
      </section>
    )
  }

  const waiting = await getAdminWaiting()
  const [roles, requests] = await Promise.all([
    db.select({ id: schema.jobRequirement.id, title: schema.jobRequirement.title, status: schema.jobRequirement.status, submittedAt: schema.jobRequirement.submittedAt, organization: schema.organization.name })
      .from(schema.jobRequirement)
      .innerJoin(schema.organization, eq(schema.jobRequirement.organizationId, schema.organization.id))
      .where(inArray(schema.jobRequirement.status, ['SUBMITTED', 'IN_REVIEW']))
      .orderBy(asc(schema.jobRequirement.submittedAt))
      .limit(8),
    db.select({ id: schema.dataRequest.id, type: schema.dataRequest.type, status: schema.dataRequest.status, createdAt: schema.dataRequest.createdAt })
      .from(schema.dataRequest)
      .where(inArray(schema.dataRequest.status, ['OPEN', 'IN_PROGRESS']))
      .orderBy(asc(schema.dataRequest.createdAt))
      .limit(5),
  ])
  const stats = [
    ['Roles waiting', waiting.roles, '/ops/roles'],
    ['Data requests', waiting.requests, '/admin/requests'],
    ['Emails failed or waiting', waiting.emails, '/admin/notifications'],
    ['Organizations pending', waiting.organizations, '/admin/organizations'],
    ['Leads, last 7 days', waiting.leads, '/admin/leads'],
  ] as const
  const followUps = [
    waiting.emails > 0 && { href: '/admin/notifications', title: 'Send failed emails again', text: `${waiting.emails} did not reach anyone yet`, action: 'Open' },
    waiting.organizations > 0 && { href: '/admin/organizations', title: 'Check new organizations', text: `${waiting.organizations} pending`, action: 'Open' },
    waiting.leads > 0 && { href: '/admin/leads', title: 'Reply to new leads', text: `${waiting.leads} in the last 7 days`, action: 'Open' },
  ].filter((item) => item !== false)

  return (
    <section className="admin-content" aria-labelledby="admin-overview-heading">
      <h1 id="admin-overview-heading">Overview</h1>
      <div className="admin-stats">
        {stats.map(([label, total, href]) => <Link className="admin-stat" href={href} key={href}><span>{label}</span><strong>{total}</strong></Link>)}
      </div>
      <div className="panel-grid">
        <section aria-labelledby="waiting-roles">
          <h2 className="desk-heading" id="waiting-roles">Roles waiting, oldest first</h2>
          {roles.length === 0 ? <div className="panel"><p>No role is waiting. New submissions appear here.</p></div> : (
            <div className="ops-table-wrap">
              <table className="ops-table">
                <thead><tr><th scope="col">Role</th><th scope="col">Organization</th><th scope="col">Status</th><th scope="col">Submitted</th></tr></thead>
                <tbody>{roles.map((role) => (
                  <tr key={role.id}>
                    <td data-label="Role"><Link className="text-link" href={role.status === 'SUBMITTED' ? `/ops/roles/${role.id}` : `/ops/roles/${role.id}/workspace`}>{role.title}</Link></td>
                    <td data-label="Organization">{role.organization}</td>
                    <td data-label="Status"><span className="role-status-badge">{statusLabel(role.status)}</span></td>
                    <td data-label="Submitted">{role.submittedAt?.toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata' }) ?? 'Not yet'}</td>
                  </tr>
                ))}</tbody>
              </table>
            </div>
          )}
        </section>
        <section aria-labelledby="follow-ups">
          <h2 className="desk-heading" id="follow-ups">To follow up</h2>
          {requests.length + followUps.length === 0 ? <div className="panel"><p>Nothing to follow up.</p></div> : (
            <ul className="task-list">
              {requests.map((item) => <li key={item.id}><Link href="/admin/requests"><span><strong>{statusLabel(item.type)} request</strong><span>Sent {item.createdAt.toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata' })}</span></span><em className="is-waiting">{statusLabel(item.status)}</em></Link></li>)}
              {followUps.map((item) => <li key={item.href}><Link href={item.href}><span><strong>{item.title}</strong><span>{item.text}</span></span><em>{item.action}</em></Link></li>)}
            </ul>
          )}
        </section>
      </div>
    </section>
  )
}
