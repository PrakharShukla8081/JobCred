import Link from 'next/link'
import { ArrowRight, ArrowUpRight, Check, CircleHelp, Clock3, FileCheck2, Files, ListChecks, SearchCheck, ShieldCheck } from 'lucide-react'
import { PilotRequestForm } from '@/components/employers/pilot-request-form'
import { SiteHeader, Wordmark } from '@/components/site-header'
import { createPageMetadata } from '@/lib/seo'

export const metadata = createPageMetadata(
  'For Employers | JobCred',
  'Build a reviewed shortlist from structured role requirements, relevant evidence, and human quality review.',
  '/employers',
)

const problems = [
  {
    label: 'Too many resumes',
    description: 'A large stack can make it harder to focus on the experience that matters for the role.',
    icon: Files,
  },
  {
    label: 'Unclear skill evidence',
    description: 'A keyword or job title alone does not show how a skill was used or what supports it.',
    icon: CircleHelp,
  },
  {
    label: 'Slow shortlisting',
    description: 'Repeated manual review can delay a thoughtful, consistent first shortlist.',
    icon: Clock3,
  },
]

const helps = [
  {
    title: 'Structured requirements',
    description: 'Turn the role brief into clear, relevant skills and requirements before reviewing candidates.',
    icon: ListChecks,
  },
  {
    title: 'Evidence review',
    description: 'See matched skills alongside the evidence label and any areas that need more context.',
    icon: SearchCheck,
  },
  {
    title: 'Human quality review',
    description: 'A reviewer checks the shortlist for relevance, context, and clear explanations.',
    icon: ShieldCheck,
  },
  {
    title: 'Reviewed shortlist report',
    description: 'Receive a concise report that helps your team decide what to explore next.',
    icon: FileCheck2,
  },
]

const pilotSteps = [
  ['Scope the role', 'Share the hiring context and the role you want to explore.'],
  ['Structure requirements', 'Agree which skills and signals are relevant for the role.'],
  ['Review evidence', 'Consider matched skills, gaps, and their evidence labels.'],
  ['Human quality review', 'A reviewer checks each shortlist report for clarity and relevance.'],
  ['Receive the report', 'Review the shortlist together and decide on next steps.'],
]

function SectionHeading({ eyebrow, title, description, id }: { eyebrow: string; title: string; description: string; id?: string }) {
  return (
    <div className="employer-section-heading">
      <span className="eyebrow"><span className="eyebrow-dot" />{eyebrow}</span>
      <h2 id={id}>{title}</h2>
      <p>{description}</p>
    </div>
  )
}

function ShortlistReport() {
  return (
    <article className="shortlist-report" aria-label="Illustrative shortlist report">
      <div className="report-topline">
        <span className="report-overline font-mono">JOB CRED · SHORTLIST REPORT</span>
        <span className="report-review"><Check aria-hidden="true" /> Human reviewed</span>
      </div>
      <div className="report-candidate">
        <div>
          <span className="report-label">CANDIDATE</span>
          <strong>Candidate A</strong>
          <p>Backend Developer</p>
        </div>
        <div className="match-band">
          <span className="report-label">MATCH BAND</span>
          <strong>Strong alignment</strong>
        </div>
      </div>

      <div className="report-section">
        <span className="report-label">MATCHED SKILLS</span>
        <div className="report-chips"><span>Node.js</span><span>Express</span><span>MongoDB</span></div>
      </div>

      <div className="report-section report-split">
        <div>
          <span className="report-label">GAP TO EXPLORE</span>
          <span className="evidence-tag evidence-tag-amber">REST APIs · Needs evidence</span>
        </div>
        <div>
          <span className="report-label">EVIDENCE LABELS</span>
          <div className="report-evidence-list">
            <span><i className="evidence-dot evidence-dot-teal" />Document-supported</span>
            <span><i className="evidence-dot evidence-dot-gray" />Self-reported</span>
          </div>
        </div>
      </div>

      <div className="reviewer-note">
        <span className="report-label">REVIEWER NOTE</span>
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
      <main className="employers-page font-sans" id="main-content" tabIndex={-1}>

      <section className="employer-hero employer-shell">
        <div className="employer-hero-copy">
          <span className="eyebrow"><span className="eyebrow-dot" />For employers</span>
          <h1>Shortlists built around skills and evidence.</h1>
          <p>Start with the role. Review the evidence. Bring a human point of view to every shortlist.</p>
          <div className="employer-hero-actions">
            <Link className="button button-primary" href="#request-pilot">Request a Pilot<ArrowUpRight aria-hidden="true" /></Link>
            <Link className="text-link" href="#shortlist-example">See a sample report<ArrowRight aria-hidden="true" /></Link>
          </div>
          <p className="pilot-target"><span className="pilot-target-mark" aria-hidden="true" />A five-business-day shortlist is a pilot target for eligible roles.</p>
        </div>
        <div className="employer-hero-aside" aria-label="JobCred approach">
          <span className="aside-overline">A clearer first shortlist</span>
          <p>Role requirements</p><span className="aside-divider" />
          <p>Evidence with context</p><span className="aside-divider" />
          <p>Human quality review</p><span className="aside-divider" />
          <p className="aside-final">A reviewed shortlist report</p>
        </div>
      </section>

      <section className="employer-problems employer-band" aria-labelledby="employer-problems-heading">
        <div className="employer-shell">
          <SectionHeading
            id="employer-problems-heading"
            eyebrow="The hiring challenge"
            title="More resumes don’t always mean more clarity."
            description="When teams are moving quickly, the signal behind a candidate’s skills can be hard to see."
          />
          <div className="problem-grid">
            {problems.map((problem) => {
              const Icon = problem.icon
              return (
                <article className="problem-card" key={problem.label}>
                  <span className="problem-icon"><Icon aria-hidden="true" /></span>
                  <h3>{problem.label}</h3>
                  <p>{problem.description}</p>
                </article>
              )
            })}
          </div>
        </div>
      </section>

      <section className="employer-help employer-shell" aria-labelledby="employer-help-heading">
        <SectionHeading
          id="employer-help-heading"
          eyebrow="How JobCred helps"
          title="A considered path from role brief to shortlist."
          description="JobCred brings structure, evidence, and human review into one clear process."
        />
        <div className="help-grid">
          {helps.map((item) => {
            const Icon = item.icon
            return (
              <article className="help-card" key={item.title}>
                <span className="help-icon"><Icon aria-hidden="true" /></span>
                <h3>{item.title}</h3>
                <p>{item.description}</p>
              </article>
            )
          })}
        </div>
      </section>

      <section className="report-section-wrap employer-band" id="shortlist-example">
        <div className="employer-shell report-layout">
          <div className="report-intro">
            <span className="eyebrow"><span className="eyebrow-dot" />Inside the report</span>
            <h2>Useful detail. Clear boundaries.</h2>
            <p>Every shortlist report brings the same signals into view, so your team can ask better questions—not outsource its judgment.</p>
            <ul className="report-contents">
              <li><Check aria-hidden="true" />Match band and matched skills</li>
              <li><Check aria-hidden="true" />Gaps and evidence labels</li>
              <li><Check aria-hidden="true" />A concise reviewer note</li>
            </ul>
          </div>
          <div className="report-example-wrap">
            <ShortlistReport />
            <span className="report-example-caption">Illustrative example</span>
          </div>
        </div>
      </section>

      <section className="pilot-process employer-shell" id="pilot-process">
        <SectionHeading
          eyebrow="The pilot process"
          title="Five steps. One clear next move."
          description="A focused pilot helps your team see how structured, human-reviewed shortlists fit your hiring workflow."
        />
        <ol className="pilot-steps">
          {pilotSteps.map(([title, description], index) => (
            <li className="pilot-step" key={title}>
              <span className="pilot-step-number font-mono">{String(index + 1).padStart(2, '0')}</span>
              <div><h3>{title}</h3><p>{description}</p></div>
            </li>
          ))}
        </ol>
      </section>

      <section className="pilot-contact employer-band" id="request-pilot">
        <div className="employer-shell pilot-contact-layout">
          <div className="pilot-contact-copy">
            <span className="eyebrow"><span className="eyebrow-dot" />Start a conversation</span>
            <h2>Request a Pilot</h2>
            <p>Tell us about the role you’re hiring for. We’ll follow up to understand your needs and see whether a pilot is a fit.</p>
            <span className="pilot-contact-footnote">No commitment required to start the conversation.</span>
          </div>
          <div className="pilot-form-card">
            <PilotRequestForm />
          </div>
        </div>
      </section>

      </main>
      <footer className="employer-footer">
        <div className="employer-shell employer-footer-inner">
          <Wordmark href="/" />
          <p>Talent intelligence with a human point of view.</p>
          <Link className="text-link" href="/how-it-works">How it works<ArrowRight aria-hidden="true" /></Link>
          <Link className="text-link" href="/#trust">Trust &amp; privacy<ArrowRight aria-hidden="true" /></Link>
        </div>
      </footer>
    </>
  )
}
