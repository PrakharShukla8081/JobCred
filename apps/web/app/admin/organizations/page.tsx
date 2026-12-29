import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { and, desc, eq, inArray } from 'drizzle-orm'

import { ConfirmAction, ResendInviteForm } from '@/components/admin/confirm-action'
import { CreateOrganizationForm } from '@/components/admin/create-organization-form'
import { db } from '@/lib/db'
import * as schema from '@/lib/db/schema'
import { statusLabel } from '@/lib/status'
import { ADMIN_ONLY, requireRole } from '@/server/auth-guard'

export const metadata: Metadata = { title: 'Organizations | JobCred', robots: { index: false, follow: false } }

export default async function AdminOrganizationsPage() {
  const access = await requireRole(ADMIN_ONLY)
  if (!access.ok) {
    if (access.error === 'UNAUTHENTICATED') redirect('/sign-in?redirect=%2Fadmin%2Forganizations')
    return null
  }

  const organizations = await db.query.organization.findMany({
    orderBy: (table, { desc }) => [desc(table.createdAt)],
    limit: 100,
  })
  const ids = organizations.map((item) => item.id)
  const owners = ids.length === 0 ? [] : await db.select({ organizationId: schema.member.organizationId }).from(schema.member)
    .where(and(inArray(schema.member.organizationId, ids), eq(schema.member.role, 'owner')))
  const invitations = ids.length === 0 ? [] : await db.select().from(schema.invitation)
    .where(and(inArray(schema.invitation.organizationId, ids), eq(schema.invitation.role, 'owner')))
    .orderBy(desc(schema.invitation.createdAt))
  const hasOwner = new Set(owners.map((item) => item.organizationId))

  return (
    <section className="admin-empty-card" aria-labelledby="organizations-heading">
      <h1 id="organizations-heading">Organizations</h1>
      <CreateOrganizationForm />
      {organizations.length === 0 ? <p>No organizations yet.</p> : (
        <ul>{organizations.map((item) => (
          <li key={item.id}>
            <strong>{item.name}</strong> <span className="role-status-badge">{statusLabel(item.status)}</span><p>{item.slug}. {hasOwner.has(item.id) ? 'Owner joined' : 'Owner has not joined'}</p>
            {!hasOwner.has(item.id) && item.status !== 'SUSPENDED' && <ResendInviteForm organizationId={item.id} email={invitations.find((invitation) => invitation.organizationId === item.id)?.email ?? ''} />}
            <div className="row-actions">
              {item.status !== 'ACTIVE' && <ConfirmAction action={{ kind: 'organization', organizationId: item.id, status: 'ACTIVE' }} label="Mark active" />}
              {item.status !== 'SUSPENDED' && <ConfirmAction action={{ kind: 'organization', organizationId: item.id, status: 'SUSPENDED' }} label="Suspend" />}
            </div>
          </li>
        ))}</ul>
      )}
    </section>
  )
}
