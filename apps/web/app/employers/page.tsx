import Link from 'next/link'
import { MatchBandLabels } from '@jobcred/shared'

import { PilotRequestForm } from '@/components/employers/pilot-request-form'
import { ShortlistDemo } from '@/components/employers/shortlist-demo'
import { SiteHeader } from '@/components/site-header'
import { EvidenceMark, ShortlistArt } from '@/components/site/art'
import { PageHero, SectionHead } from '@/components/site/page-parts'
import { createPageMetadata } from '@/lib/seo'

export const metadata = createPageMetadata(
  'For Employers | JobCred',
  'Build a reviewed shortlist from structured role requirements, relevant evidence, and human quality review.',
  '/employers',
)

const problems = [
  ['Too many resumes', 'A large stack makes it harder to focus on the experience that matters for the role.'],
  ['Unclear skill evidence', 'A keyword or job title does not show how a skill was used, or what supports it.'],
  ['Slow shortlisting', 'Repeated manual review delays a thoughtful, consistent first shortlist.'],
] as const

const pilotSteps = [
  ['Scope the role', 'Share the hiring context and the role you want to explore.'],
  ['Agree requirements', 'Settle which skills and signals are relevant for the role.'],
  ['Review evidence', 'We look at matched skills, gaps, and their evidence labels.'],
  ['Check quality', 'A reviewer checks each report for clarity and relevance.'],
  ['Receive the report', 'Go through the shortlist together and decide what happens next.'],
] as const

function ShortlistReport() {
  return (
    <article className="shortlist-report" aria-label="Illustrative shortlist report">
      <div className="report-topline">
        <span className="report-overline">Shortlist report</span>
        <span className="report-review">Reviewed by a person</span>
      </div>
      <div className="report-candidate">
        <div>
          <span className="report-label">Candidate</span>
          <strong>Candidate A</strong>
          <p>Backend Developer</p>
        </div>
        <div className="match-band">
          <span className="report-label">Match</span>
          <strong>{MatchBandLabels.STRONG}</strong>
        </div>
      </div>

      <div className="report-section">
        <span className="report-label">Matched skills</span>
        <div className="report-chips"><span>Node.js</span><span>Express</span><span>MongoDB</span></div>
      </div>

      <div className="report-section report-split">
        <div>
          <span className="report-label">Gap to explore</span>
          <span className="evidence-tag evidence-tag-amber">REST APIs: needs evidence</span>
        </div>
        <div>
          <span className="report-label">Evidence labels</span>
          <div className="report-evidence-list">
            <span><EvidenceMark kind="document" size={18} />Document-supported</span>
            <span><EvidenceMark kind="self" size={18} />Self-reported</span>
          </div>
        </div>
      </div>

      <div className="reviewer-note">
        <span className="report-label">Reviewer’s note</span>
        <p>Evidence supports relevant backend experience. Explore API design depth in conversation.</p>
      </div>
      <p className="report-disclaimer">A discussion aid, not a hiring recommendation.</p>
    </article>
  )
}

export default function EmployersPage() {
  return (
    <>
      <SiteHeader variant="employers" />
      <main id="main-content" tabIndex={-1}>
        <PageHero id="employers-heading" title="Shortlists built around skills and evidence" text="Start with the role. We review the evidence and send you a short list with reasons, not a stack of files." art={<ShortlistArt />}>
          <div className="hero-actions">
            <Link className="button button-primary" href="#request-pilot">Request a pilot</Link>
            <Link className="button button-outline" href="#shortlist-example">See a sample report</Link>
          </div>
          <p className="small-note">Five business days to a first shortlist is a pilot target for eligible roles, not a guarantee.</p>
        </PageHero>

        <section className="section wrap problem-layout" aria-labelledby="problems-heading">
          <SectionHead id="problems-heading" title="More resumes don’t always mean more clarity" />
          <dl className="ruled-list">{problems.map(([title, text]) => <div key={title}><dt>{title}</dt><dd>{text}</dd></div>)}</dl>
        </section>

        <ShortlistDemo />

        <section className="section wrap report-layout" id="shortlist-example" aria-labelledby="report-heading">
          <div>
            <SectionHead id="report-heading" title="Useful detail, clear limits" text="Every report shows the same signals, so your team can ask better questions and keep its own judgment." />
            <ul className="plain-checks">
              <li>Match band and matched skills</li>
              <li>Gaps and evidence labels</li>
              <li>A short note from the reviewer</li>
            </ul>
          </div>
          <div className="report-example-wrap"><ShortlistReport /><span className="small-note">Illustrative example</span></div>
        </section>

        <section className="section section-tint" id="pilot-process" aria-labelledby="pilot-heading">
          <div className="wrap">
            <SectionHead id="pilot-heading" title="A pilot takes five steps" text="Enough to see how reviewed shortlists fit the way your team hires." />
            <ol className="journey-steps journey-steps-candidate">{pilotSteps.map(([title, text], index) => <li key={title}><span className="journey-number" aria-hidden="true">{index + 1}</span><h3>{title}</h3><p>{text}</p></li>)}</ol>
          </div>
        </section>

        <section className="section wrap form-layout" id="request-pilot" aria-labelledby="request-heading">
          <SectionHead id="request-heading" title="Request a pilot" text="Tell us about the role you’re hiring for. We’ll follow up to understand your needs and see whether a pilot is a fit."><p className="small-note">Starting the conversation commits you to nothing.</p></SectionHead>
          <div className="pilot-form-card"><PilotRequestForm /></div>
        </section>
      </main>
    </>
  )
}
