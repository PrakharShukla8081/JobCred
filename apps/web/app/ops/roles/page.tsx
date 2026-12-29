import type { Metadata } from 'next'
import Link from 'next/link'

import { statusLabel } from '@/lib/status'
import { listOpsRoleQueue, listQueueOrganizations } from '@/server/roles/ops'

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

  const organizations = await listQueueOrganizations()

  return (
    <section className="ops-content" aria-labelledby="ops-role-heading">
      <div className="ops-heading"><div><h1 id="ops-role-heading">Role Queue</h1></div></div>
      <form className="ops-filter-form" method="get">
        <div className="pilot-field"><label htmlFor="status-filter">Status</label><select id="status-filter" name="status" defaultValue={params.status ?? ''}><option value="">Submitted and later</option><option value="SUBMITTED">Submitted</option><option value="IN_REVIEW">In review</option><option value="APPROVED">Approved</option><option value="PAUSED">Paused</option><option value="CLOSED">Closed</option></select></div>
        <div className="pilot-field"><label htmlFor="role-family-filter">Role family</label><input id="role-family-filter" name="roleFamily" defaultValue={params.roleFamily ?? ''} /></div>
        <div className="pilot-field"><label htmlFor="organization-filter">Organization</label><select id="organization-filter" name="organizationId" defaultValue={params.organizationId ?? ''}><option value="">All</option>{organizations.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></div>
        <button className="button button-primary" type="submit">Filter</button>
      </form>

      {result.value.length === 0 ? (
        <div className="admin-empty-card"><h2>No roles found</h2><p>No roles match the current filters.</p></div>
      ) : (
        <div className="ops-table-wrap">
          <table className="ops-table">
            <thead><tr><th scope="col">Role</th><th scope="col">Organization</th><th scope="col">Role family</th><th scope="col">Status</th><th scope="col">Submitted</th><th scope="col">Next step</th></tr></thead>
            <tbody>
              {result.value.map((role) => (
                <tr key={role.id}>
                  <td data-label="Role"><Link className="text-link" href={`/ops/roles/${role.id}`}>{role.title}</Link></td>
                  <td data-label="Organization">{role.organizationName}</td>
                  <td data-label="Role family">{role.roleFamily}</td>
                  <td data-label="Status"><span className="role-status-badge">{statusLabel(role.status)}</span></td>
                  <td data-label="Submitted">{role.submittedAt ? role.submittedAt.toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata' }) : 'Not yet'}</td>
                  <td data-label="Next step"><Link className="text-link" href={role.status === 'SUBMITTED' ? `/ops/roles/${role.id}` : `/ops/roles/${role.id}/workspace`}>{role.status === 'SUBMITTED' ? 'Start review' : 'Open candidates'}</Link></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}
