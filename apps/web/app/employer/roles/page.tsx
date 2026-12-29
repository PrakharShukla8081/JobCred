import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'

import { statusLabel } from '@/lib/status'
import { listOrganizationRoles } from '@/server/roles/operations'

export const metadata: Metadata = { title: 'Employer roles | JobCred', robots: { index: false, follow: false } }

export default async function EmployerRolesPage() {
  const result = await listOrganizationRoles()

  if (!result.ok) {
    if (result.error === 'UNAUTHENTICATED') redirect('/sign-in?redirect=%2Femployer%2Froles')
    if (result.error === 'NO_MEMBERSHIP') {
      return <main className="auth-page" id="main-content" tabIndex={-1}><section className="auth-shell"><div className="auth-card"><h1>Organization pending</h1><p className="pilot-form-message pilot-form-message-error" role="status">You do not have an active organization membership yet. No role data is available.</p></div></section></main>
    }
    return <main className="auth-page" id="main-content" tabIndex={-1}><section className="auth-shell"><div className="auth-card"><h1>Access denied</h1><p className="pilot-form-message pilot-form-message-error" role="alert">You do not have permission to view employer roles.</p></div></section></main>
  }

  return (
    <main className="auth-page employer-roles-page" id="main-content" tabIndex={-1}>
      <section className="employer-roles-shell">
        <div className="employer-roles-heading"><div><h1>Roles</h1></div><Link className="button button-primary" href="/employer/roles/new">New role</Link></div>
        {result.value.length === 0 ? (
          <div className="admin-empty-card"><h2>No roles yet</h2><p>Create your first role draft to begin.</p></div>
        ) : (
          <div className="ops-table-wrap">
            <table className="ops-table">
              <thead><tr><th scope="col">Role</th><th scope="col">Role family</th><th scope="col">Status</th><th scope="col">Submitted</th></tr></thead>
              <tbody>{result.value.map((role) => (
                <tr key={role.id}>
                  <td data-label="Role"><Link className="text-link" href={`/employer/roles/${role.id}`}>{role.title}</Link></td>
                  <td data-label="Role family">{role.roleFamily}</td>
                  <td data-label="Status"><span className="role-status-badge">{statusLabel(role.status)}</span></td>
                  <td data-label="Submitted">{role.submittedAt ? role.submittedAt.toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata' }) : 'Not yet'}</td>
                </tr>
              ))}</tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  )
}
