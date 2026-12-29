import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'

import { statusLabel } from '@/lib/status'
import { getOpsRoleDetail } from '@/server/roles/ops'
import { getRoleRubrics } from '@/server/roles/rubric'
import { RubricEditor } from '@/components/ops/rubric-editor'
import { getValidNextRoleStatuses } from '@/server/roles/policy'
import { RoleStatusForm } from '@/components/ops/role-status-form'

export const metadata: Metadata = { title: 'Role detail | JobCred', robots: { index: false, follow: false } }

export default async function OpsRoleDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const result = await getOpsRoleDetail({ roleId: id })

  if (!result.ok) {
    if (result.error === 'UNAUTHENTICATED') redirect(`/sign-in?redirect=${encodeURIComponent(`/ops/roles/${id}`)}`)
    return (
      <section className="ops-content">
        <h1>Role unavailable</h1>
        <p className="pilot-form-message pilot-form-message-error" role="alert">{result.error === 'FORBIDDEN' ? 'You do not have permission to view this role.' : 'This role could not be found or accessed.'}</p>
      </section>
    )
  }

  const role = result.value
  const rubric = await getRoleRubrics({ roleId: id })
  const nextStatuses = getValidNextRoleStatuses(role.status)

  return (
    <section className="ops-content" aria-labelledby="ops-role-detail-heading">
      <div className="ops-heading"><div><h1 id="ops-role-detail-heading">{role.title}</h1></div><span className="role-status-badge">{statusLabel(role.status)}</span></div>
      <p><Link className="button button-primary" href={`/ops/roles/${role.id}/workspace`}>Open candidate workspace</Link></p>
      <div className="ops-detail-grid">
        <article className="admin-empty-card"><h2>Role brief</h2><dl className="ops-role-meta"><div><dt>Organization</dt><dd>{role.organizationName}</dd></div><div><dt>Role family</dt><dd>{role.roleFamily}</dd></div><div><dt>Location</dt><dd>{[role.locationMode && `${role.locationMode[0]}${role.locationMode.slice(1).toLowerCase()}`, role.location].filter(Boolean).join(', ') || 'Not specified'}</dd></div><div><dt>Employment</dt><dd>{role.employmentType ? role.employmentType.toLowerCase().replace('_', ' ') : 'Not specified'}</dd></div><div><dt>Experience</dt><dd>{role.experienceMin == null && role.experienceMax == null ? 'Not specified' : `${role.experienceMin ?? '0'}–${role.experienceMax ?? 'No maximum'} years`}</dd></div></dl><h3>Description</h3><p>{role.description || 'No description provided.'}</p><h3>Role brief</h3><p>{role.roleBrief || 'No role brief provided.'}</p><h3>Mandatory requirements</h3>{Array.isArray(role.mandatoryRequirements) ? <ul>{role.mandatoryRequirements.filter((item): item is string => typeof item === 'string').map((item) => <li key={item}>{item}</li>)}</ul> : <p>None provided.</p>}</article>
        <aside className="pilot-form-card"><h2>Status</h2><RoleStatusForm roleId={role.id} nextStatuses={nextStatuses} /></aside>
      </div>
      {rubric.ok && <RubricEditor key={rubric.versions[0]?.id ?? 'none'} roleId={role.id} editable={rubric.editable} versions={rubric.versions} />}
    </section>
  )
}
