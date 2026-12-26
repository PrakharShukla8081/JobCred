import type { Metadata } from 'next'
import { redirect } from 'next/navigation'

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

  return (
    <section className="admin-content" aria-labelledby="admin-overview-heading">
      <span className="eyebrow"><span className="eyebrow-dot" />JobCred administration</span>
      <h1 id="admin-overview-heading">Admin shell.</h1>
      <div className="admin-empty-card">
        <h2>Overview</h2>
        <p>This is the JobCred Admin shell. Administration features will be added here.</p>
      </div>
    </section>
  )
}
