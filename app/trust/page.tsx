import Link from 'next/link'
import { ArrowRight, ArrowUpRight, Check, FileCheck2, LockKeyhole, ShieldCheck, Sparkles, UserRoundCheck } from 'lucide-react'
import { SiteHeader, Wordmark } from '@/components/site-header'
import { createPageMetadata } from '@/lib/seo'

export const metadata = createPageMetadata(
  'Trust and Privacy | JobCred',
  'Learn about JobCred’s approach to consent, AI assistance, evidence, personal data, and access.',
  '/trust',
)

const evidenceTypes = [
  { title: 'Self-reported', description: 'Information or skills shared by a candidate about their experience.', marker: 'S' },
  { title: 'Document-supported', description: 'Skills accompanied by relevant work, learning, or project materials.', marker: 'D' },
  { title: 'Assessed', description: 'Skills observed through a structured task or evaluation.', marker: 'A' },
]

function SectionIntro({ eyebrow, title, description, id }: { eyebrow: string; title: string; description?: string; id?: string }) {
  return (
    <div className="section-intro">
      <span className="eyebrow"><span className="eyebrow-dot" />{eyebrow}</span>
      <h2 id={id}>{title}</h2>
      {description && <p>{description}</p>}
    </div>
  )
}

export default function TrustPage() {
  return (
    <>
      <SiteHeader variant="trust" />
      <main className="resources-page" id="main-content" tabIndex={-1}>

      <section className="resources-hero section-wrap" aria-labelledby="trust-heading">
        <span className="eyebrow"><span className="eyebrow-dot" />Trust &amp; privacy</span>
        <h1 id="trust-heading">Clarity, consent, and human judgment.</h1>
        <p>How JobCred approaches candidate choice, evidence, AI assistance, and access to information.</p>
        <p className="pilot-form-message pilot-form-message-error" role="note">Draft, pending legal review</p>
      </section>

      <section className="difference-section section-wrap" aria-labelledby="consent-heading">
        <SectionIntro
          id="consent-heading"
          eyebrow="Consent before sharing"
          title="Choice at each stage."
          description="Candidate information is used and shared in separate steps, with a clear choice before employer sharing."
        />
        <div className="difference-grid about-pillars">
          <article className="difference-card">
            <div className="difference-icon"><LockKeyhole aria-hidden="true" /></div>
            <span className="difference-kicker">Stage 1 · Before processing</span>
            <h3>Notice and consent for review.</h3>
            <p>Before processing, candidates receive a notice and are asked to consent to data use and review.</p>
          </article>
          <article className="difference-card">
            <div className="difference-icon"><Check aria-hidden="true" /></div>
            <span className="difference-kicker">Stage 2 · Per employer and role</span>
            <h3>Explicit consent to share.</h3>
            <p>After review, a candidate chooses whether to share their name and contact details with a specific employer. This consent can be revoked.</p>
          </article>
        </div>
      </section>

      <section className="evidence-section" aria-labelledby="ai-heading">
        <div className="section-wrap evidence-inner">
          <div className="evidence-intro">
            <SectionIntro
              id="ai-heading"
              eyebrow="AI transparency"
              title="AI assists. Humans decide."
              description="AI may help organize information and surface questions for further review. It does not make hiring decisions."
            />
          </div>
          <div className="evidence-types">
            <article className="evidence-type">
              <span className="evidence-marker" aria-hidden="true"><Sparkles size={16} /></span>
              <div><h3>AI-assisted analysis</h3><p>AI can support the review process by organizing skill information and highlighting areas that may need more evidence.</p></div>
            </article>
            <article className="evidence-type">
              <span className="evidence-marker" aria-hidden="true"><UserRoundCheck size={16} /></span>
              <div><h3>Human review</h3><p>People review the relevant context and remain responsible for decisions.</p></div>
            </article>
          </div>
        </div>
      </section>

      <section className="evidence-section" aria-labelledby="evidence-heading">
        <div className="section-wrap evidence-inner">
          <div className="evidence-intro">
            <SectionIntro
              id="evidence-heading"
              eyebrow="Evidence, clearly labelled"
              title="Different sources. Different labels."
              description="Labels describe where a skill signal comes from. They do not guarantee a particular outcome."
            />
          </div>
          <div className="evidence-types">
            {evidenceTypes.map((item) => (
              <article className="evidence-type" key={item.title}>
                <span className="evidence-marker" aria-hidden="true">{item.marker}</span>
                <div><h3>{item.title}</h3><p>{item.description}</p></div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="difference-section section-wrap" aria-labelledby="data-heading">
        <SectionIntro
          id="data-heading"
          eyebrow="Your information"
          title="Correction, deletion, and access."
          description="People should be able to understand and exercise choice over their information."
        />
        <div className="difference-grid about-pillars">
          <article className="difference-card">
            <div className="difference-icon"><FileCheck2 aria-hidden="true" /></div>
            <span className="difference-kicker">Data requests</span>
            <h3>Correct or request deletion.</h3>
            <p>Candidates can ask to correct information in their profile or request deletion of their data.</p>
          </article>
          <article className="difference-card">
            <div className="difference-icon"><ShieldCheck aria-hidden="true" /></div>
            <span className="difference-kicker">Access controls</span>
            <h3>Access follows role and organization.</h3>
            <p>The Phase 1 access model is designed around role and organization boundaries. Employers are not given candidate search; the intended employer view is limited to reviewed, consented shortlist reports for their organization.</p>
          </article>
        </div>
      </section>

      <section className="difference-section section-wrap" aria-labelledby="legal-documents-heading">
        <SectionIntro
          id="legal-documents-heading"
          eyebrow="Legal documents"
          title="Drafts for review."
          description="These legal document placeholders are drafts pending review by the client’s lawyer."
        />
        <div className="difference-grid about-pillars">
          <article className="difference-card">
            <span className="difference-kicker">Draft placeholder</span>
            <h3 id="privacy-policy">Privacy Policy</h3>
            <p>Policy content is pending legal review.</p>
            <Link className="text-link" href="/privacy-policy">Read the Privacy Policy<ArrowRight aria-hidden="true" /></Link>
          </article>
          <article className="difference-card">
            <span className="difference-kicker">Draft placeholder</span>
            <h3 id="terms">Terms</h3>
            <p>Terms content is pending legal review.</p>
            <Link className="text-link" href="/terms">Read the Terms<ArrowRight aria-hidden="true" /></Link>
          </article>
        </div>
      </section>

      <section className="closing-section">
        <div className="closing-inner section-wrap">
          <div>
            <span className="eyebrow eyebrow-light"><span className="eyebrow-dot" />Questions welcome</span>
            <h2>Talk to us about trust.</h2>
            <p>For questions about JobCred’s approach, get in touch with our team.</p>
          </div>
          <div className="closing-actions">
            <Link className="button button-light" href="/contact">Contact JobCred<ArrowUpRight aria-hidden="true" /></Link>
            <Link className="button button-outline-light" href="/about">About JobCred<ArrowRight aria-hidden="true" /></Link>
          </div>
          <span className="closing-watermark" aria-hidden="true">JC</span>
        </div>
      </section>

      </main>
      <footer className="site-footer">
        <div className="footer-main section-wrap">
          <div className="footer-brand"><Wordmark href="/" /><p>Talent intelligence with a human point of view.</p></div>
          <div className="footer-column"><span>Explore</span><Link href="/employers">For employers</Link><Link href="/candidates">For candidates</Link><Link href="/how-it-works">How it works</Link></div>
          <div className="footer-column"><span>Company</span><Link href="/about">About JobCred</Link><Link href="/partners">Partners</Link><Link href="#top">Trust &amp; privacy</Link></div>
          <div className="footer-column footer-contact"><span>Get in touch</span><Link href="/contact">Contact JobCred</Link><p>Let’s make talent decisions more thoughtful.</p></div>
        </div>
        <div className="footer-bottom section-wrap"><span>© {new Date().getFullYear()} JobCred. All rights reserved.</span><span>Hire better. Become better.</span></div>
      </footer>
    </>
  )
}
