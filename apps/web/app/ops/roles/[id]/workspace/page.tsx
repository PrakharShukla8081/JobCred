import type { Metadata } from 'next'
import Link from 'next/link'

import { AddCandidateForm, StageSelect } from '@/components/ops/pipeline-forms'
import { getRoleWorkspace } from '@/server/pipeline'
import { PIPELINE_STAGES, STAGE_LABELS, candidateCode } from '@/server/pipeline-policy'

export const metadata: Metadata = { title: 'Role workspace | JobCred', robots: { index: false, follow: false } }

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ stage?: string; skill?: string; keyword?: string }> }

export default async function RoleWorkspacePage({ params, searchParams }: Props) {
  const { id } = await params
  const { stage, ...search } = await searchParams
  const data = await getRoleWorkspace(id, search)
  if (!data) return <section className="ops-content"><h1>Workspace unavailable.</h1></section>

  const base = `/ops/roles/${id}/workspace`
  const shown = data.candidates.filter((item) => !stage || item.stage === stage)

  return (
    <section className="ops-content" aria-labelledby="workspace-heading">
      <h1 id="workspace-heading">{data.title}</h1>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 24, alignItems: 'flex-start' }}>
        <aside className="admin-empty-card" style={{ flex: '1 1 200px', maxWidth: 260 }}>
          <nav aria-label="Pipeline stages" style={{ display: 'grid', gap: 8 }}>
            <Link href={base} aria-current={stage ? undefined : 'page'}>All ({data.candidates.length})</Link>
            {PIPELINE_STAGES.map((item) => (
              <Link key={item} href={`${base}?stage=${item}`} aria-current={stage === item ? 'page' : undefined}>
                {STAGE_LABELS[item]} ({data.candidates.filter((candidate) => candidate.stage === item).length})
              </Link>
            ))}
            <Link className="text-link" href={`/ops/roles/${id}`}>Role brief and rubric</Link>
            <Link className="text-link" href={`/ops/roles/${id}/shortlist`}>Shortlist</Link>
          </nav>
        </aside>

        <div style={{ flex: '999 1 420px', minWidth: 0 }}>
          <form className="pilot-form" method="get">
            {stage && <input type="hidden" name="stage" value={stage} />}
            <div className="pilot-field"><label htmlFor="skill">Skill (exact name)</label><input id="skill" name="skill" maxLength={160} defaultValue={data.search.skill} /></div>
            <div className="pilot-field"><label htmlFor="keyword">Headline contains</label><input id="keyword" name="keyword" maxLength={160} defaultValue={data.search.keyword} /></div>
            <button className="button button-primary pilot-submit" type="submit">Search</button>
            <p><Link className="text-link" href={base}>Clear filters</Link></p>
          </form>
          {data.workable && data.available.length > 0 && (
            <AddCandidateForm roleId={id} options={data.available.map((item) => ({ id: item.candidateId, label: `${candidateCode(item.candidateId)} ${item.headline}` }))} />
          )}
          {shown.length === 0 ? <p>No candidates to show.</p> : (
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                <thead><tr><th>Candidate</th><th>Headline</th><th>Skills (self-reported)</th><th>Match</th><th>Stage</th></tr></thead>
                <tbody>{shown.map((item) => (
                  <tr key={item.candidateId} style={{ borderTop: '1px solid var(--border)' }}>
                    <td style={{ padding: 8 }}><Link className="text-link" href={`${base}/${item.candidateId}`} prefetch={false}>{candidateCode(item.candidateId)}</Link></td>
                    <td style={{ padding: 8 }}>{item.headline || 'Not added'}</td>
                    <td style={{ padding: 8 }}>{item.skills.join(', ') || 'None'}</td>
                    <td style={{ padding: 8 }}>{item.band ?? 'No approved rubric'}</td>
                    <td style={{ padding: 8 }}>
                      {data.workable
                        ? <StageSelect roleId={id} candidateId={item.candidateId} stage={item.stage} label={candidateCode(item.candidateId)} />
                        : STAGE_LABELS[item.stage]}
                    </td>
                  </tr>
                ))}</tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
