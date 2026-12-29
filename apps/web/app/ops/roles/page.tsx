import type { Metadata } from 'next'
import Link from 'next/link'

import { listOpsRoleQueue } from '@/server/roles/ops'

export const metadata: Metadata = { title: 'Role queue | JobCred', robots: { index: false, follow: false } }

export default async function OpsRolesPage({ searchParams }: { searchParams: Promise<{ status?: string; roleFamily?: string; organizationId?: string }> }) {
  const params = await searchParams
  const result = await listOpsRoleQueue({
    status: params.status || undefined,
    roleFamily: params.roleFamily || undefined,
    organizationId: params.organizationId || undefined,
  })

  if (!result.ok) {
    return (
      <section className="ops-content">
        <h1>Role Queue</h1>
        <p className="pilot-form-message pilot-form-message-error" role="alert">{result.error === 'UNAUTHENTICATED' ? 'Please sign in to continue.' : 'Role queue is unavailable.'}</p>
      </section>
    )
  }

  return (
    <section className="ops-content" aria-labelledby="ops-role-heading">
      <div className="ops-heading"><div><span className="eyebrow"><span className="eyebrow-dot" />Operations</span><h1 id="ops-role-heading">Role Queue.</h1></div></div>
      <form className="ops-filter-form" method="get">
        <div className="pilot-field"><label htmlFor="status-filter">Status</label><select id="status-filter" name="status" defaultValue={params.status ?? ''}><option value="">Submitted and later</option><option value="SUBMITTED">Submitted</option><option value="IN_REVIEW">In review</option><option value="APPROVED">Approved</option><option value="PAUSED">Paused</option><option value="CLOSED">Closed</option></select></div>
        <div className="pilot-field"><label htmlFor="role-family-filter">Role family</label><input id="role-family-filter" name="roleFamily" defaultValue={params.roleFamily ?? ''} /></div>
        <div className="pilot-field"><label htmlFor="organization-filter">Organization ID</label><input id="organization-filter" name="organizationId" defaultValue={params.organizationId ?? ''} /></div>
        <button className="button button-primary" type="submit">Filter</button>
      </form>

      {result.value.length === 0 ? (
        <div className="admin-empty-card"><h2>No roles found</h2><p>No roles match the current filters.</p></div>
      ) : (
        <div className="ops-table-wrap">
          <table className="ops-table">
            <thead><tr><th>Role</th><th>Organization</th><th>Role family</th><th>Status</th><th>Submitted</th><th><span className="visually-hidden">Open</span></th></tr></thead>
            <tbody>
              {result.value.map((role) => (
                <tr key={role.id}><td><strong>{role.title}</strong></td><td>{role.organizationName}</td><td>{role.roleFamily}</td><td><span className="role-status-badge">{role.status}</span></td><td>{role.submittedAt ? role.submittedAt.toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata' }) : '—'}</td><td><Link className="text-link" href={`/ops/roles/${role.id}`}>Open</Link></td></tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}
