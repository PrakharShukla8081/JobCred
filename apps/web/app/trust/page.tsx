import Link from 'next/link'

import { SiteHeader } from '@/components/site-header'
import { ConsentArt, EvidenceMark } from '@/components/site/art'
import { PageHero, SectionHead } from '@/components/site/page-parts'
import { createPageMetadata } from '@/lib/seo'

export const metadata = createPageMetadata(
  'Trust and Privacy | JobCred',
  'Learn about JobCred’s approach to consent, AI assistance, evidence, personal data, and access.',
  '/trust',
)

const evidenceTypes = [
  { kind: 'self', title: 'Self-reported', text: 'Information or skills shared by a candidate about their experience.' },
  { kind: 'document', title: 'Document-supported', text: 'Skills accompanied by relevant work, learning, or project materials.' },
  { kind: 'assessed', title: 'Assessed', text: 'Skills observed through a structured task or evaluation.' },
] as const

export default function TrustPage() {
  return (
    <>
      <SiteHeader variant="trust" />
      <main id="main-content" tabIndex={-1}>
        <PageHero id="trust-heading" title="Clarity, consent, and human judgment" text="How JobCred approaches candidate choice, evidence, AI assistance, and access to information." art={<ConsentArt />}>
          <p className="draft-note" role="note">Draft, pending legal review</p>
        </PageHero>

        <section className="section wrap" aria-labelledby="consent-heading">
          <SectionHead id="consent-heading" title="We ask twice" text="Candidate information is used and shared in separate steps, with a clear choice before any employer sees it." />
          <ol className="big-steps">
            <li><span aria-hidden="true">1</span><div><h3>Before we process anything</h3><p>Candidates receive a notice and are asked to consent to data use and review.</p></div></li>
            <li><span aria-hidden="true">2</span><div><h3>For each employer and role</h3><p>After review, a candidate chooses whether to share their name and contact details with a specific employer. This consent can be taken back.</p></div></li>
          </ol>
        </section>

        <section className="section section-ink" aria-labelledby="ai-heading">
          <div className="wrap statement-pair">
            <article><h2 id="ai-heading">What AI may do</h2><p>Organize skill information, and point out areas that may need more evidence. It does not make hiring decisions.</p></article>
            <article><h2>What people must do</h2><p>Review the relevant context, approve what is shared, and remain responsible for decisions.</p></article>
          </div>
        </section>

        <section className="section wrap evidence-layout" aria-labelledby="evidence-heading">
          <SectionHead id="evidence-heading" title="Different sources, different labels" text="Labels describe where a skill signal comes from. They do not guarantee a particular outcome." />
          <ul className="evidence-scale">{evidenceTypes.map((item) => <li key={item.kind}><EvidenceMark kind={item.kind} size={64} /><div><h3>{item.title}</h3><p>{item.text}</p></div></li>)}</ul>
        </section>

        <section className="section section-tint" aria-labelledby="data-heading">
          <div className="wrap problem-layout">
            <SectionHead id="data-heading" title="Your information, and who can reach it" />
            <dl className="ruled-list">
              <div><dt>Correction and deletion</dt><dd>Candidates can ask to correct information in their profile or request deletion of their data.</dd></div>
              <div><dt>No candidate search for employers</dt><dd>Employers cannot search or browse candidates. They see reviewed, consented shortlist reports for their own organization.</dd></div>
              <div><dt>Access follows role</dt><dd>What someone can open depends on their role and organization, and important actions are logged.</dd></div>
              <div><dt>Legal documents</dt><dd>These are drafts pending review by the client’s lawyer. <Link className="text-link" href="/privacy-policy">Privacy Policy</Link> <Link className="text-link" href="/terms">Terms</Link></dd></div>
            </dl>
          </div>
        </section>
      </main>
    </>
  )
}
