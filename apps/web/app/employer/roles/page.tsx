import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'

import { listOrganizationRoles } from '@/server/roles/operations'

export const metadata: Metadata = { title: 'Employer roles | JobCred', robots: { index: false, follow: false } }

export default async function EmployerRolesPage() {
  const result = await listOrganizationRoles()

  if (!result.ok) {
    if (result.error === 'UNAUTHENTICATED') redirect('/sign-in?redirect=%2Femployer%2Froles')
    if (result.error === 'NO_MEMBERSHIP') {
      return <main className="auth-page" id="main-content" tabIndex={-1}><section className="auth-shell"><div className="auth-card"><span className="eyebrow"><span className="eyebrow-dot" />Employer onboarding</span><h1>Organization pending.</h1><p className="pilot-form-message pilot-form-message-error" role="status">You do not have an active organization membership yet. No role data is available.</p></div></section></main>
    }
    return <main className="auth-page" id="main-content" tabIndex={-1}><section className="auth-shell"><div className="auth-card"><h1>Access denied.</h1><p className="pilot-form-message pilot-form-message-error" role="alert">You do not have permission to view employer roles.</p></div></section></main>
  }

  return (
    <main className="auth-page employer-roles-page" id="main-content" tabIndex={-1}>
      <section className="employer-roles-shell">
        <div className="employer-roles-heading"><div><span className="eyebrow"><span className="eyebrow-dot" />Employer workspace</span><h1>Roles.</h1></div><Link className="button button-primary" href="/employer/roles/new">New role</Link></div>
        {result.value.length === 0 ? (
          <div className="admin-empty-card"><h2>No roles yet</h2><p>Create your first role draft to begin.</p></div>
        ) : (
          <div className="employer-role-list">
            {result.value.map((role) => (
              <Link className="employer-role-row" href={`/employer/roles/${role.id}`} key={role.id}>
                <div><strong>{role.title}</strong><span>{role.roleFamily}</span></div>
                <span className="role-status-badge">{role.status}</span>
              </Link>
            ))}
          </div>
        )}
      </section>
    </main>
  )
}
