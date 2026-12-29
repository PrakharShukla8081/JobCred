import type { Metadata } from 'next'
import Link from 'next/link'

import { EvidenceForm } from '@/components/ops/evidence-form'
import { ReviewPanel } from '@/components/ops/review-panel'
import { EVIDENCE_LABELS } from '@/server/candidates-policy'
import { getRoleCandidate } from '@/server/pipeline'
import { STAGE_LABELS, candidateCode } from '@/server/pipeline-policy'
import { getReviewPanel } from '@/server/review'

export const metadata: Metadata = { title: 'Candidate detail | JobCred', robots: { index: false, follow: false } }

const RESULT_LABELS = { SUPPORTED: 'Supported by evidence', CLAIMED: 'Self-reported only', NOT_FOUND: 'Not found' }

export default async function CandidateDetailPage({ params }: { params: Promise<{ id: string; candidateId: string }> }) {
  const { id, candidateId } = await params
  const data = await getRoleCandidate(id, candidateId)
  const panel = data ? await getReviewPanel(id, candidateId) : null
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
        <h2>Match against rubric</h2>
        {data.match ? (
          <>
            <p><strong>{data.match.band}</strong> · rubric v{data.match.rubricVersion} · {data.match.rulesVersion}</p>
            <ul>{data.match.rows.map((row) => <li key={row.name}>{row.name} ({row.type}) · {RESULT_LABELS[row.result]}</li>)}</ul>
            <p>Rule-based on listed skill names only. “Not found” does not mean the candidate lacks the skill. A reviewer decides.</p>
          </>
        ) : <p>Approve a rubric for this role to see the match.</p>}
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
      {panel && (
        <article className="admin-empty-card">
          <h2>Review</h2>
          <p>Assigned reviewer: {panel.assignedName ?? 'Nobody yet'}</p>
          <ReviewPanel roleId={id} candidateId={candidateId} skills={panel.skills} assignOptions={panel.assignOptions} />
          {panel.canCheckEvidence && data.skills.length > 0 && (
            <EvidenceForm roleId={id} candidateId={candidateId} skills={data.skills.map(({ id, name }) => ({ id, name }))} />
          )}
          {panel.reviews.map(({ review, author }) => (
            <div key={review.id}>
              <h3>{author} · {review.createdAt.toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })} · rubric v{review.rubricVersion}</h3>
              <ul>{review.ratings.map((item) => <li key={item.skill}>{item.skill}: {item.rating}/5. {item.note}</li>)}</ul>
              <p>{review.summary}</p>
            </div>
          ))}
        </article>
      )}
    </section>
  )
}
