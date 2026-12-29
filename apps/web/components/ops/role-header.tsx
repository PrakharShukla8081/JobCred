import Link from 'next/link'

import { statusLabel } from '@/lib/status'
import { PIPELINE_STAGES, STAGE_LABELS } from '@/server/pipeline-policy'

type Props = { roleId: string; title: string; organization: string; status: string; current: 'candidates' | 'brief' | 'shortlist'; titleId: string; asTitle?: boolean }

export function RoleHeader({ roleId, title, organization, status, current, titleId, asTitle = true }: Props) {
  const base = `/ops/roles/${roleId}`
  const tabs = [
    ['candidates', 'Candidates', `${base}/workspace`],
    ['brief', 'Brief and rubric', base],
    ['shortlist', 'Shortlist', `${base}/shortlist`],
  ] as const
  const Title = asTitle ? 'h1' : 'p'

  return (
    <header className="role-header">
      <nav className="crumbs" aria-label="Breadcrumb"><Link href="/ops/roles">Role queue</Link><span aria-hidden="true">/</span><span>{organization}</span></nav>
      <div className="role-title"><Title id={asTitle ? titleId : undefined}>{title}</Title><span className="role-status-badge">{statusLabel(status)}</span></div>
      <nav className="role-tabs" aria-label="Role sections">
        {tabs.map(([key, label, href]) => <Link key={key} href={href} aria-current={key === current ? 'page' : undefined}>{label}</Link>)}
      </nav>
    </header>
  )
}

export function StageBar({ roleId, stages, current }: { roleId: string; stages: string[]; current?: string }) {
  const base = `/ops/roles/${roleId}/workspace`
  const items = [['', 'All', stages.length], ...PIPELINE_STAGES.map((stage) => [stage, STAGE_LABELS[stage], stages.filter((item) => item === stage).length])] as [string, string, number][]
  return (
    <nav className="stage-bar" aria-label="Pipeline stages">
      {items.map(([stage, label, total]) => (
        <Link key={label} href={stage ? `${base}?stage=${stage}` : base} aria-current={(current ?? '') === stage ? 'true' : undefined}>
          <span>{label}</span><strong>{total}</strong>
          <i aria-hidden="true"><b style={{ width: stages.length ? `${(total / stages.length) * 100}%` : 0 }} /></i>
        </Link>
      ))}
    </nav>
  )
}
