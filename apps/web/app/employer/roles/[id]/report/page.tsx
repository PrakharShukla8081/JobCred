import { EvidenceMark } from '@/components/site/art'
import { requirementLabel } from '@/lib/status'
import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'

import { FeedbackForm } from '@/components/employers/feedback-form'
import { PrintReportButton } from '@/components/employers/print-report-button'
import { stageLabel } from '@/server/feedback-policy'
import { getShortlistReport } from '@/server/report'
import { REPORT_RESULT_LABELS } from '@/server/report-policy'

export const metadata: Metadata = { title: 'Shortlist report | JobCred', robots: { index: false, follow: false } }

const day = (value: Date) => value.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Kolkata' })

export default async function ShortlistReportPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const report = await getShortlistReport(id)

  if (!report.ok) {
    if (report.error === 'UNAUTHENTICATED') redirect(`/sign-in?redirect=${encodeURIComponent(`/employer/roles/${id}/report`)}`)
    return (
      <main className="auth-page" id="main-content" tabIndex={-1}>
        <section className="auth-shell"><div className="auth-card">
          <h1>Report unavailable</h1>
          <p>{report.error === 'NOT_READY' ? 'There is no approved shortlist for this role yet.' : 'You do not have access to this report.'}</p>
          <p><Link className="text-link" href="/employer/roles">Back to my roles</Link></p>
        </div></section>
      </main>
    )
  }

  return (
    <main className="auth-page employer-role-page report-page" id="main-content" tabIndex={-1}>
      <article className="employer-role-shell">
        <p className="report-screen-only"><Link className="text-link" href={`/employer/roles/${id}`}>Back to role</Link></p>
        <header>
          <h1>{report.title}</h1>
          <p>Shortlist report for {report.organization}. Approved on {day(report.approvedAt)}, viewed on {day(new Date())}.</p>
          <p>Skill results come from fixed rules. A reviewer wrote each summary and JobCred approved the shortlist. The hiring decision is yours. No assessment is included. Confidential: for this role only.</p>
          <p className="report-screen-only"><PrintReportButton /></p>
        </header>

        {report.withheld > 0 && <p role="status">{report.withheld} shortlisted {report.withheld === 1 ? 'candidate is' : 'candidates are'} no longer available to view.</p>}
        {report.candidates.length === 0 && <p>No candidate details are available.</p>}

        {report.candidates.map((candidate) => (
          <section className="shortlist-candidate" key={candidate.id} aria-labelledby={`candidate-${candidate.id}`}>
            <div className="report-candidate-top">
              <div>
                <h2 id={`candidate-${candidate.id}`}>{candidate.name}</h2>
                {candidate.headline && <p>{candidate.headline}</p>}
                <p>{candidate.email}</p>
              </div>
              <strong className="role-status-badge">{candidate.band}</strong>
            </div>
            <table>
              <thead><tr><th scope="col">Skill</th><th scope="col">Requirement</th><th scope="col">Evidence</th></tr></thead>
              <tbody>{candidate.skills.map((skill) => (
                <tr key={skill.name}><th scope="row">{skill.name}</th><td>{requirementLabel(skill.type)}</td><td><span className="evidence-cell"><EvidenceMark kind={skill.result === 'SUPPORTED' ? 'document' : 'self'} />{REPORT_RESULT_LABELS[skill.result] ?? skill.result}</span></td></tr>
              ))}</tbody>
            </table>
            <h3>Reviewer summary ({day(candidate.reviewedAt)})</h3>
            <p>{candidate.summary}</p>
            {([['Experience', candidate.experience], ['Education', candidate.education], ['Projects', candidate.projects]] as const).map(([title, lines]) => lines.length > 0 && (
              <div key={title}>
                <h3>{title} (self-reported)</h3>
                <ul>{lines.map((line, index) => <li key={index}>{line}</li>)}</ul>
              </div>
            ))}
            <div className="report-screen-only">
              <h3>Your team’s feedback</h3>
              {candidate.feedback.length === 0 ? <p>No feedback yet.</p> : (
                <ul>{candidate.feedback.map((entry) => (
                  <li key={entry.id}>{stageLabel(entry.stage)}, {entry.author}, {day(entry.createdAt)}{entry.comment && <p>{entry.comment}</p>}</li>
                ))}</ul>
              )}
              <FeedbackForm roleId={id} candidateId={candidate.id} />
            </div>
          </section>
        ))}
      </article>
    </main>
  )
}
