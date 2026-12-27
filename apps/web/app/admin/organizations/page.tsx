import type { Metadata } from 'next'
import { redirect } from 'next/navigation'

import { CreateOrganizationForm } from '@/components/admin/create-organization-form'
import { db } from '@/lib/db'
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

  return (
    <section className="admin-empty-card" aria-labelledby="organizations-heading">
      <h1 id="organizations-heading">Organizations</h1>
      <CreateOrganizationForm />
      {organizations.length === 0 ? <p>No organizations yet.</p> : (
        <ul>{organizations.map((item) => <li key={item.id}>{item.name} ({item.slug}) · {item.status}</li>)}</ul>
      )}
    </section>
  )
}
