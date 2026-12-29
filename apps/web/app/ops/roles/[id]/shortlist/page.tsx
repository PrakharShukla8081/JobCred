import type { Metadata } from 'next'

import { ShortlistButton } from '@/components/shortlist/shortlist-button'
import { RoleHeader } from '@/components/ops/role-header'
import { statusLabel } from '@/lib/status'
import { stageLabel } from '@/server/feedback-policy'
import { candidateCode } from '@/server/pipeline-policy'
import { getShortlist } from '@/server/shortlist'

export const metadata: Metadata = { title: 'Shortlist | JobCred', robots: { index: false, follow: false } }

export default async function ShortlistPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const data = await getShortlist(id)
  if (!data) return <section className="ops-content"><h1>Shortlist unavailable</h1></section>

  return (
    <section className="ops-content" aria-labelledby="shortlist-heading">
      <RoleHeader roleId={id} title={data.title} organization={data.organization} status={data.roleStatus} current="shortlist" titleId="shortlist-heading" />
      <article className="admin-empty-card">
        <h2>Shortlist</h2>
        <p>Status: {statusLabel(data.status)}. Approval needs sharing consent from every candidate listed.</p>
        <ul>
          {data.items.map((item) => (
            <li key={item.candidateId}>
              <strong>{candidateCode(item.candidateId)}</strong>: {!item.hasProcessing ? 'Consent withdrawn' : item.hasSharing ? 'Sharing allowed' : 'Waiting for sharing consent'}{' '}
              {data.removable && <ShortlistButton action={{ kind: 'remove', roleId: id, candidateId: item.candidateId }} label={`Remove ${candidateCode(item.candidateId)}`} />}
            </li>
          ))}
        </ul>
        {data.addable.map((candidateId) => (
          <p key={candidateId}><ShortlistButton action={{ kind: 'add', roleId: id, candidateId }} label={`Add ${candidateCode(candidateId)} and ask for consent`} /></p>
        ))}
        {data.items.length === 0 && data.addable.length === 0 && <p>Only reviewed candidates can be added.</p>}
        {data.canApprove && <ShortlistButton action={{ kind: 'approve', roleId: id }} label="Approve shortlist" />}
        {data.feedback.length > 0 && (
          <>
            <h2>Employer feedback</h2>
            <ul>{data.feedback.map((entry) => (
              <li key={entry.id}><strong>{candidateCode(entry.candidateId)}</strong>: {stageLabel(entry.stage)}, {entry.createdAt.toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata' })}{entry.comment && <p>{entry.comment}</p>}</li>
            ))}</ul>
          </>
        )}
      </article>
    </section>
  )
}
