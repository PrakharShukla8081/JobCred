import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'

import { EmployerRoleForm } from '@/components/employers/role-form'
import { hasShortlistReport } from '@/server/report'
import { getOrganizationRole } from '@/server/roles/operations'

export const metadata: Metadata = { title: 'Employer role | JobCred', robots: { index: false, follow: false } }

export default async function EmployerRolePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const result = await getOrganizationRole({ roleId: id })

  if (!result.ok) {
    if (result.error === 'UNAUTHENTICATED') redirect(`/sign-in?redirect=${encodeURIComponent(`/employer/roles/${id}`)}`)
    if (result.error === 'NO_MEMBERSHIP') {
      return <main className="auth-page" id="main-content" tabIndex={-1}><section className="auth-shell"><div className="auth-card"><h1>Organization pending.</h1><p className="pilot-form-message pilot-form-message-error" role="status">You do not have an active organization membership yet.</p></div></section></main>
    }
    return <main className="auth-page" id="main-content" tabIndex={-1}><section className="auth-shell"><div className="auth-card"><h1>{result.error === 'NOT_FOUND' ? 'Role unavailable.' : 'Access denied.'}</h1><p className="pilot-form-message pilot-form-message-error" role="alert">{result.error === 'NOT_FOUND' ? 'This role could not be found.' : 'You do not have permission to view this role.'}</p></div></section></main>
  }

  const role = result.value
  const reportReady = await hasShortlistReport(role.id)
  const mandatoryRequirements = Array.isArray(role.mandatoryRequirements)
    ? role.mandatoryRequirements.filter((item): item is string => typeof item === 'string').join('\n')
    : ''

  return (
    <main className="auth-page employer-role-page" id="main-content" tabIndex={-1}>
      <section className="employer-role-shell">
        <span className="eyebrow"><span className="eyebrow-dot" />Employer workspace</span>
        <div className="employer-role-title-row"><h1>{role.status === 'DRAFT' ? 'Edit role.' : 'Role details.'}</h1><span className="role-status-badge">{role.status}</span></div>
        {reportReady && <p><Link className="button button-primary" href={`/employer/roles/${role.id}/report`} prefetch={false}>View shortlist report</Link></p>}
        <div className="pilot-form-card">
          <EmployerRoleForm roleId={role.id} readOnly={role.status !== 'DRAFT'} initial={{
            title: role.title,
            roleFamily: role.roleFamily,
            locationMode: role.locationMode as 'REMOTE' | 'HYBRID' | 'ONSITE' | '' | undefined,
            location: role.location ?? '',
            experienceMin: role.experienceMin === null ? '' : String(role.experienceMin),
            experienceMax: role.experienceMax === null ? '' : String(role.experienceMax),
            employmentType: role.employmentType as 'FULL_TIME' | 'PART_TIME' | 'CONTRACT' | 'INTERNSHIP' | '' | undefined,
            description: role.description,
            roleBrief: role.roleBrief,
            mandatoryRequirements,
            notes: role.notes,
          }} />
        </div>
      </section>
    </main>
  )
}
