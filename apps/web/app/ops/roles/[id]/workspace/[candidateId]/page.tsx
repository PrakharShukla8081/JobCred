import type { Metadata } from 'next'
import Link from 'next/link'

import { EVIDENCE_LABELS } from '@/server/candidates-policy'
import { getRoleCandidate } from '@/server/pipeline'
import { STAGE_LABELS, candidateCode } from '@/server/pipeline-policy'

export const metadata: Metadata = { title: 'Candidate detail | JobCred', robots: { index: false, follow: false } }

export default async function CandidateDetailPage({ params }: { params: Promise<{ id: string; candidateId: string }> }) {
  const { id, candidateId } = await params
  const data = await getRoleCandidate(id, candidateId)
  const back = <p><Link className="text-link" href={`/ops/roles/${id}/workspace`}>Back to workspace</Link></p>
  if (!data) return <section className="ops-content"><h1>Candidate unavailable.</h1>{back}</section>

  const sections = [
    ['Experience', data.profile?.experience],
    ['Education', data.profile?.education],
    ['Projects', data.profile?.projects],
  ] as const

  return (
    <section className="ops-content" aria-labelledby="candidate-heading">
      {back}
      <article className="admin-empty-card">
        <h1 id="candidate-heading">{candidateCode(candidateId)}</h1>
        <p>{data.profile?.headline || 'No headline'} · Stage: {STAGE_LABELS[data.stage]}</p>
        <h2>Skills</h2>
        {data.skills.length === 0 ? <p>None added.</p> : (
          <ul>{data.skills.map((skill) => <li key={skill.id}>{skill.name} · {EVIDENCE_LABELS[skill.evidenceStatus] ?? 'Self-reported'}</li>)}</ul>
        )}
        {sections.map(([title, value]) => {
          const items = Array.isArray(value) ? (value as string[]) : []
          return (
            <div key={title}>
              <h2>{title}</h2>
              {items.length === 0 ? <p>None added.</p> : <ul>{items.map((item, index) => <li key={index}>{item}</li>)}</ul>}
            </div>
          )
        })}
      </article>
    </section>
  )
}
