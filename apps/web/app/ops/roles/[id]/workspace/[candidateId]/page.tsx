import type { Metadata } from 'next'
import Link from 'next/link'

import { CandidateTable } from '@/components/ops/candidate-table'
import { EvidenceForm } from '@/components/ops/evidence-form'
import { StageSelect } from '@/components/ops/pipeline-forms'
import { RatingDots } from '@/components/ops/rating-dots'
import { AssignReviewerForm, ReviewForm } from '@/components/ops/review-panel'
import { RoleHeader, StageBar } from '@/components/ops/role-header'
import { ShortlistButton } from '@/components/shortlist/shortlist-button'
import { EvidenceMark } from '@/components/site/art'
import { requirementLabel } from '@/lib/status'
import { EVIDENCE_LABELS } from '@/server/candidates-policy'
import { getRoleCandidate, getRoleWorkspace } from '@/server/pipeline'
import { STAGE_LABELS, candidateCode } from '@/server/pipeline-policy'
import { getReviewPanel } from '@/server/review'
import { getShortlist } from '@/server/shortlist'

export const metadata: Metadata = { title: 'Candidate detail | JobCred', robots: { index: false, follow: false } }

const RESULT_LABELS = { SUPPORTED: 'Supported', CLAIMED: 'Self-reported', NOT_FOUND: 'Not found' }
const day = (value: Date) => value.toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata', day: 'numeric', month: 'short', year: 'numeric' })

export default async function CandidateDetailPage({ params }: { params: Promise<{ id: string; candidateId: string }> }) {
  const { id, candidateId } = await params
  const data = await getRoleCandidate(id, candidateId)
  const role = data ? await getRoleWorkspace(id) : null
  if (!data || !role) return <section className="ops-content"><h1>Candidate unavailable</h1><p><Link className="text-link" href={`/ops/roles/${id}/workspace`}>Back to workspace</Link></p></section>

  const [panel, shortlist] = await Promise.all([getReviewPanel(id, candidateId), getShortlist(id)])
  const code = candidateCode(candidateId)
  const latest = panel?.reviews[0]
  const rows = data.match?.rows ?? []
  const gaps = rows.filter((row) => row.result !== 'SUPPORTED')
  const listed = shortlist?.items.find((item) => item.candidateId === candidateId)
  const ratingOf = (skill: string) => latest?.review.ratings.find((item) => item.skill === skill)
  const sections = [
    ['Experience', data.profile?.experience],
    ['Education', data.profile?.education],
    ['Projects', data.profile?.projects],
  ] as const
  const reviewForm = panel && panel.skills.length > 0 ? <ReviewForm roleId={id} candidateId={candidateId} skills={panel.skills} /> : null

  return (
    <section className="ops-content" aria-labelledby="candidate-heading">
      <RoleHeader roleId={id} title={role.title} organization={role.organization} status={role.status} current="candidates" titleId="role-heading" asTitle={false} />
      <StageBar roleId={id} stages={role.candidates.map((item) => item.stage)} current={data.stage} />

      <div className="desk">
        <article className="desk-card desk-person">
          <h1 id="candidate-heading">{code}</h1>
          <p>{data.profile?.headline || 'No headline'}</p>
          {data.match && <span className="role-status-badge">{data.match.band}</span>}
          <div className="desk-stage"><span>Stage</span>{role.workable ? <StageSelect roleId={id} candidateId={candidateId} stage={data.stage} label={code} /> : <strong>{STAGE_LABELS[data.stage]}</strong>}</div>
          {panel?.canCheckEvidence && (
            <div className="desk-file">
              <a className="button button-small button-outline" href={`/api/ops/cv?roleId=${encodeURIComponent(id)}&candidateId=${encodeURIComponent(candidateId)}`}>Download CV</a>
              <small>Each download is logged. A CV may show personal details.</small>
            </div>
          )}
          {sections.map(([title, value]) => {
            const items = Array.isArray(value) ? (value as string[]) : []
            return <div key={title}><h2>{title}</h2>{items.length === 0 ? <p>None added</p> : <ul className="plain-list">{items.map((item, index) => <li key={index}>{item}</li>)}</ul>}</div>
          })}
          <h2>Skills listed</h2>
          {data.skills.length === 0 ? <p>None added</p> : (
            <ul className="plain-list">{data.skills.map((skill) => <li className="mark-line" key={skill.id}><EvidenceMark kind={skill.evidenceStatus === 'DOCUMENT_SUPPORTED' ? 'document' : skill.evidenceStatus === 'ASSESSED' ? 'assessed' : 'self'} size={18} /><span>{skill.name}<small>{EVIDENCE_LABELS[skill.evidenceStatus] ?? 'Self-reported'}</small></span></li>)}</ul>
          )}
        </article>

        <div className="desk-main">
          <article className="desk-card" aria-labelledby="scorecard-heading">
            <div className="desk-card-top"><h2 id="scorecard-heading">Scorecard</h2><span>{data.match ? `Rubric version ${data.match.rubricVersion}` : 'No approved rubric'}</span></div>
            {rows.length === 0 ? <p>Approve a rubric for this role to see the match.</p> : (
              <table className="scorecard">
                <thead><tr><th scope="col">Skill</th><th scope="col">Evidence</th><th scope="col">Reviewer rating</th></tr></thead>
                <tbody>{rows.map((row) => {
                  const rating = ratingOf(row.name)
                  return (
                    <tr key={row.name}>
                      <th scope="row">{row.name}<small>{requirementLabel(row.type)}</small></th>
                      <td><span className="mark-line"><EvidenceMark kind={row.result === 'SUPPORTED' ? 'document' : 'self'} size={18} />{RESULT_LABELS[row.result]}</span></td>
                      <td>{rating ? <><RatingDots value={rating.rating} /><small>{rating.note}</small></> : 'Not rated'}</td>
                    </tr>
                  )
                })}</tbody>
              </table>
            )}
            {latest && <blockquote className="desk-quote"><p>{latest.review.summary}</p><footer>{latest.author}, {day(latest.review.createdAt)}, rubric version {latest.review.rubricVersion}</footer></blockquote>}
            <p className="desk-hint">Evidence is matched on skill names only, so “Not found” does not mean the skill is missing. Ratings stay inside JobCred. A person decides.</p>
          </article>

          {reviewForm && (latest
            ? <details className="desk-card"><summary>Write a new review</summary>{reviewForm}</details>
            : <article className="desk-card"><div className="desk-card-top"><h2>Your review</h2><span>Rate every skill</span></div>{reviewForm}</article>)}

          {panel && panel.reviews.length > 1 && (
            <details className="desk-card">
              <summary>Earlier reviews ({panel.reviews.length - 1})</summary>
              {panel.reviews.slice(1).map(({ review, author }) => (
                <div className="desk-earlier" key={review.id}>
                  <h3>{author}, {day(review.createdAt)}, rubric version {review.rubricVersion}</h3>
                  <ul className="plain-list">{review.ratings.map((item) => <li key={item.skill}>{item.skill}: {item.rating} out of 5. {item.note}</li>)}</ul>
                  <p>{review.summary}</p>
                </div>
              ))}
            </details>
          )}
        </div>

        <aside className="desk-side" aria-label="Next actions">
          <section className="desk-card">
            <div className="desk-card-top"><h2>Reviewer</h2><span>{panel?.assignedName ?? 'Nobody yet'}</span></div>
            {panel && panel.assignOptions.length > 0
              ? <AssignReviewerForm roleId={id} candidateId={candidateId} assignOptions={panel.assignOptions} />
              : <p>{panel?.canCheckEvidence ? 'This candidate is assigned to you.' : 'No change available.'}</p>}
          </section>
          {rows.length > 0 && (
            <section className="desk-card">
              <div className="desk-card-top"><h2>Still needs evidence</h2><span>{gaps.length} of {rows.length}</span></div>
              {gaps.length === 0 ? <p>Every skill in the rubric is supported.</p> : <ul className="plain-list">{gaps.map((row) => <li key={row.name}>{row.name}<small>{requirementLabel(row.type)}. {RESULT_LABELS[row.result]}</small></li>)}</ul>}
              {panel?.canCheckEvidence && data.skills.length > 0 && (
                <details><summary>Check evidence for a skill</summary><EvidenceForm roleId={id} candidateId={candidateId} skills={data.skills.map((skill) => ({ id: skill.id, name: skill.name }))} /></details>
              )}
            </section>
          )}
          <section className="desk-card">
            <div className="desk-card-top"><h2>Shortlist</h2><span>{listed ? 'Added' : 'Not added'}</span></div>
            {listed ? <p>{!listed.hasProcessing ? 'Consent withdrawn.' : listed.hasSharing ? 'The candidate allows sharing for this role.' : 'Waiting for the candidate to allow sharing.'}</p>
              : shortlist?.addable.includes(candidateId) ? <ShortlistButton action={{ kind: 'add', roleId: id, candidateId }} label="Add and ask for consent" />
                : <p>A candidate can be added after the review is saved.</p>}
          </section>
        </aside>
      </div>

      <h2 className="desk-heading">Candidates for this role</h2>
      <CandidateTable roleId={id} rows={role.candidates} workable={role.workable} shortlist={shortlist?.items ?? []} openId={candidateId} />
    </section>
  )
}
