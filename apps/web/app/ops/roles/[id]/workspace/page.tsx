import type { Metadata } from 'next'
import Link from 'next/link'

import { CandidateTable } from '@/components/ops/candidate-table'
import { AddCandidateForm } from '@/components/ops/pipeline-forms'
import { RoleHeader, StageBar } from '@/components/ops/role-header'
import { getRoleWorkspace } from '@/server/pipeline'
import { candidateCode } from '@/server/pipeline-policy'
import { getShortlist } from '@/server/shortlist'

export const metadata: Metadata = { title: 'Role workspace | JobCred', robots: { index: false, follow: false } }

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ stage?: string; skill?: string; keyword?: string }> }

export default async function RoleWorkspacePage({ params, searchParams }: Props) {
  const { id } = await params
  const { stage, ...search } = await searchParams
  const data = await getRoleWorkspace(id, search)
  if (!data) return <section className="ops-content"><h1>Workspace unavailable</h1></section>

  const base = `/ops/roles/${id}/workspace`
  const shown = data.candidates.filter((item) => !stage || item.stage === stage)
  const shortlist = await getShortlist(id)

  return (
    <section className="ops-content" aria-labelledby="workspace-heading">
      <RoleHeader roleId={id} title={data.title} organization={data.organization} status={data.status} current="candidates" titleId="workspace-heading" />
      <StageBar roleId={id} stages={data.candidates.map((item) => item.stage)} current={stage} />
      <div className="workspace-tools">
        <form className="pilot-form" method="get" aria-label="Search candidates">
          {stage && <input type="hidden" name="stage" value={stage} />}
          <div className="pilot-field"><label htmlFor="skill">Skill (exact name)</label><input id="skill" name="skill" maxLength={160} defaultValue={data.search.skill} /></div>
          <div className="pilot-field"><label htmlFor="keyword">Headline contains</label><input id="keyword" name="keyword" maxLength={160} defaultValue={data.search.keyword} /></div>
          <button className="button button-outline" type="submit">Search</button>
          {(data.search.skill || data.search.keyword) && <Link className="text-link" href={base}>Clear filters</Link>}
        </form>
        {data.workable && data.available.length > 0 && (
          <AddCandidateForm roleId={id} options={data.available.map((item) => ({ id: item.candidateId, label: `${candidateCode(item.candidateId)} ${item.headline}` }))} />
        )}
      </div>
      {shown.length === 0 ? (
        <div className="panel"><h2>No candidates to show</h2><p>{data.candidates.length === 0 ? 'Add a consented candidate to start the review.' : 'Choose another stage or clear the search.'}</p></div>
      ) : <CandidateTable roleId={id} rows={shown} workable={data.workable} shortlist={shortlist?.items ?? []} />}
    </section>
  )
}
