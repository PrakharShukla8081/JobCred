import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { SiteHeader } from '@/components/site-header'
import { createPageMetadata } from '@/lib/seo'

export const metadata = createPageMetadata(
  'Terms Draft | JobCred',
  'Read the draft JobCred Terms, pending legal review.',
  '/terms',
)

const sections = [
  { id: 'use-of-website', label: 'Use of the website' },
  { id: 'hiring-outcomes', label: 'No guarantees of hiring outcomes' },
  { id: 'ai-and-human-decisions', label: 'AI assists; humans decide' },
  { id: 'intellectual-property', label: 'Intellectual property' },
  { id: 'limitation-of-liability', label: 'Limitation of liability' },
  { id: 'governing-law', label: 'Governing law and jurisdiction' },
  { id: 'changes-to-terms', label: 'Changes to these terms' },
] as const

export default function TermsPage() {
  return (
    <>
      <SiteHeader variant="trust" />
      <main className="resources-page" id="main-content" tabIndex={-1}>
        <article className="resource-article legal-document section-wrap">
          <h1>Terms</h1>
          <p className="pilot-form-message pilot-form-message-error" role="note">Draft, pending legal review</p>
          <p className="legal-last-updated"><strong>Last updated:</strong> <mark className="legal-placeholder">[DATE – TO CONFIRM]</mark></p>
          <p className="resource-article-intro">
            These draft terms describe basic rules for using the JobCred website. They require legal review
            before publication.
          </p>

          <nav className="legal-toc" aria-label="Terms table of contents">
            <h2>Contents</h2>
            <ol>
              {sections.map((section) => (
                <li key={section.id}><a href={`#${section.id}`}>{section.label}</a></li>
              ))}
            </ol>
          </nav>

          <div className="resource-prose legal-document-body">
            <section id="use-of-website">
              <h2>1. Use of the website</h2>
              <p>
                You may use the JobCred website to learn about the service and to submit genuine inquiries
                through its forms. Use the website lawfully and do not interfere with its operation or try to
                access systems, accounts, or information without permission.
              </p>
              <p>
                When you submit a form, provide information that you are entitled to share and use the form
                only for its stated purpose. The website and its content may change or become unavailable.
              </p>
            </section>

            <section id="hiring-outcomes">
              <h2>2. No guarantees of hiring outcomes</h2>
              <p>
                JobCred does not guarantee that an inquiry will lead to a pilot, that a shortlist will be
                produced, or that any candidate will be interviewed, hired, or successful in a role. Hiring
                decisions and outcomes depend on many factors outside the website.
              </p>
              <p>
                Examples on the website are illustrative and are not promises about actual candidates,
                employers, timing, or results. Any pilot timing described elsewhere is a target only where
                explicitly stated, not a guarantee.
              </p>
            </section>

            <section id="ai-and-human-decisions">
              <h2>3. AI assists; humans decide</h2>
              <p>
                Where available, AI may assist with organizing information or explaining skills and evidence.
                AI-generated output may be incomplete or inaccurate and is not, by itself, a hiring decision.
                Human reviewers are responsible for review, and employers remain responsible for their own
                hiring decisions.
              </p>
            </section>

            <section id="intellectual-property">
              <h2>4. Intellectual property</h2>
              <p>
                Website text, design, branding, software, and other materials may be protected by
                intellectual-property rights. The relevant rights holder and any licences for JobCred
                materials must be confirmed before publication:
                {' '}<mark className="legal-placeholder">[RIGHTS HOLDER / LICENSOR – TO CONFIRM]</mark>.
              </p>
              <p>
                Unless applicable law allows otherwise, do not copy, modify, distribute, or commercially use
                website materials without permission from the relevant rights holder. You retain any rights
                you already hold in information you submit; these terms do not transfer ownership of that
                information.
              </p>
            </section>

            <section id="limitation-of-liability">
              <h2>5. Limitation of liability</h2>
              <p>
                The website and its general information are provided on an “as is” and “as available” basis.
                To the extent permitted by applicable law, JobCred disclaims responsibility for indirect,
                incidental, special, consequential, or punitive loss arising from use of, or inability to use,
                the website.
              </p>
              <p>
                Nothing in these terms excludes or limits liability or rights that cannot legally be excluded
                or limited. The scope and wording of this section require legal review for the applicable
                jurisdiction.
              </p>
            </section>

            <section id="governing-law">
              <h2>6. Governing law and jurisdiction</h2>
              <p>
                The governing law and courts or dispute-resolution forum for these terms have not been
                confirmed:
                {' '}<mark className="legal-placeholder">[GOVERNING LAW AND JURISDICTION – TO CONFIRM]</mark>.
              </p>
            </section>

            <section id="changes-to-terms">
              <h2>7. Changes to these terms</h2>
              <p>
                We may revise these terms as the website or service changes. Updated wording will be posted
                on this page, with the last-updated date shown above. Any required notice or effective-date
                process must be confirmed before publication.
              </p>
            </section>
          </div>

          <div className="hero-actions">
            <Link className="text-link" href="/trust">Trust &amp; privacy<ArrowRight aria-hidden="true" /></Link>
            <Link className="text-link" href="/privacy-policy">Privacy Policy<ArrowRight aria-hidden="true" /></Link>
          </div>
        </article>
      </main>
    </>
  )
}
