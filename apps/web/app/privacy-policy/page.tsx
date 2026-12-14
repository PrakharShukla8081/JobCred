import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { SiteHeader } from '@/components/site-header'
import { createPageMetadata } from '@/lib/seo'

export const metadata = createPageMetadata(
  'Privacy Policy Draft | JobCred',
  'Read the draft JobCred Privacy Policy, pending legal review.',
  '/privacy-policy',
)

const sections = [
  { id: 'who-we-are', label: 'Who we are' },
  { id: 'data-we-collect', label: 'What data we collect today' },
  { id: 'purpose', label: 'Purpose' },
  { id: 'legal-basis', label: 'Legal basis: consent' },
  { id: 'storage', label: 'Where information is stored' },
  { id: 'retention', label: 'Retention' },
  { id: 'sharing', label: 'Sharing' },
  { id: 'your-rights', label: 'Your rights' },
  { id: 'contact-us', label: 'How to contact us' },
  { id: 'children', label: "Children's data" },
  { id: 'future-candidate-services', label: 'Future candidate services' },
  { id: 'policy-changes', label: 'Changes to this policy' },
] as const

export default function PrivacyPolicyPage() {
  return (
    <>
      <SiteHeader variant="trust" />
      <main className="resources-page" id="main-content" tabIndex={-1}>
        <article className="resource-article legal-document section-wrap">
          <h1>Privacy Policy</h1>
          <p className="pilot-form-message pilot-form-message-error" role="note">Draft, pending legal review</p>
          <p className="legal-last-updated"><strong>Last updated:</strong> <mark className="legal-placeholder">[DATE – TO CONFIRM]</mark></p>
          <p className="resource-article-intro">
            This draft covers information submitted through JobCred&apos;s current lead and inquiry forms. It is
            oriented to India&apos;s Digital Personal Data Protection Act, 2023, and uses general data protection
            wording for review where the GDPR may apply. It does not claim a certification or compliance status.
          </p>

          <nav className="legal-toc" aria-label="Privacy policy table of contents">
            <h2>Contents</h2>
            <ol>
              {sections.map((section) => (
                <li key={section.id}><a href={`#${section.id}`}>{section.label}</a></li>
              ))}
            </ol>
          </nav>

          <div className="resource-prose legal-document-body">
            <section id="who-we-are">
              <h2>1. Who we are</h2>
              <p>
                JobCred is a talent intelligence and career development service operated by{' '}
                <mark className="legal-placeholder">[LEGAL ENTITY NAME – TO CONFIRM]</mark>. In this policy,
                “JobCred”, “we” and “us” refer to the service and its operator. The operator&apos;s registered or
                business address is <mark className="legal-placeholder">[ADDRESS – TO CONFIRM]</mark>.
              </p>
              <p>
                This draft describes how we handle details you choose to provide through our current lead and
                inquiry forms. Candidate profiles and CV processing are future services and are addressed below.
              </p>
            </section>

            <section id="data-we-collect">
              <h2>2. What data we collect today</h2>
              <p>
                The fields depend on the form you submit. They may include your name, email address,
                company or organization, role or role-to-hire details, partnership or inquiry type, message,
                your consent choice, and the timestamp when that choice was recorded.
              </p>
              <p>
                Please provide only information relevant to your inquiry. This policy does not cover candidate
                profile information or CVs.
              </p>
            </section>

            <section id="purpose">
              <h2>3. Purpose</h2>
              <p>
                We use the information in these forms to respond to your inquiry, follow up on your request,
                and discuss a hiring pilot or other relevant conversation with you.
              </p>
            </section>

            <section id="legal-basis">
              <h2>4. Legal basis: consent</h2>
              <p>
                We rely on your consent to collect and use the information you submit for the purpose described
                above. You provide that consent through the consent control on the form. If you do not consent,
                we may not be able to respond to the inquiry through that form.
              </p>
              <p>
                You may withdraw consent using the contact details below. Withdrawal applies to future
                processing and does not undo processing that took place before withdrawal.
              </p>
            </section>

            <section id="storage">
              <h2>5. Where information is stored</h2>
              <p>
                Lead-form submissions are stored in a cloud database, and the website is hosted by a hosting
                provider. Provider names and storage locations have not been confirmed for this draft:
                {' '}<mark className="legal-placeholder">[PROVIDER AND LOCATION DETAILS – TO CONFIRM]</mark>.
              </p>
            </section>

            <section id="retention">
              <h2>6. Retention</h2>
              <p>
                We intend to keep lead-form information only for as long as needed to respond to and manage
                the inquiry, unless a longer period is required by law. The retention period and deletion
                schedule must be confirmed before publication:
                {' '}<mark className="legal-placeholder">[RETENTION PERIOD – TO CONFIRM]</mark>.
              </p>
            </section>

            <section id="sharing">
              <h2>7. Sharing</h2>
              <p>
                We share this information only with service providers needed to host the website, operate the
                cloud database, or support form submissions, and only for those service purposes. Provider
                details and the terms governing their work must be confirmed before publication.
              </p>
              <p>We do not sell your personal information.</p>
            </section>

            <section id="your-rights">
              <h2>8. Your rights</h2>
              <p>
                Depending on the law that applies, you may ask us to help you exercise the following rights in
                relation to information you submitted:
              </p>
              <ul>
                <li>Access the information we hold about your inquiry.</li>
                <li>Correct information that is inaccurate or incomplete.</li>
                <li>Request deletion of your information.</li>
                <li>Withdraw consent for future use.</li>
                <li>Raise a grievance about how your information is handled.</li>
              </ul>
              <p>
                To make a request, use the contact details below and tell us enough to locate the relevant
                submission. We will handle requests under applicable law. This draft does not set a response
                deadline; the process and applicable timeframes require legal review.
              </p>
            </section>

            <section id="contact-us">
              <h2>9. How to contact us</h2>
              <p>Use these details for privacy questions, rights requests, consent withdrawal, or grievances:</p>
              <ul>
                <li>Organization: <mark className="legal-placeholder">[LEGAL ENTITY NAME – TO CONFIRM]</mark></li>
                <li>Privacy contact: <mark className="legal-placeholder">[PRIVACY CONTACT EMAIL – TO CONFIRM]</mark></li>
                <li>Postal address: <mark className="legal-placeholder">[POSTAL ADDRESS – TO CONFIRM]</mark></li>
                <li>Grievance contact or officer: <mark className="legal-placeholder">[GRIEVANCE CONTACT – TO CONFIRM]</mark></li>
                <li>Grievance contact email: <mark className="legal-placeholder">[GRIEVANCE EMAIL – TO CONFIRM]</mark></li>
              </ul>
            </section>

            <section id="children">
              <h2>10. Children&apos;s data</h2>
              <p>
                Our lead and inquiry forms are not intended for children. Please do not submit a child&apos;s
                personal information through them. If you believe a child has submitted information, contact
                us using the details above so we can review the request and take appropriate action.
              </p>
            </section>

            <section id="future-candidate-services">
              <h2>11. Future candidate services</h2>
              <p>
                Candidate profiles, CV processing, and sharing information with an employer are future
                services. Before any of these services launch, they will have a separate privacy notice and
                a two-stage consent process.
              </p>
              <p>
                Stage 1 consent will be requested before candidate information is processed. After review,
                Stage 2 consent will be requested separately for each employer or job before sharing a
                candidate&apos;s name and contact details. Candidates can withdraw consent. Until Stage 2 consent
                is given, an employer will see an anonymous profile only.
              </p>
            </section>

            <section id="policy-changes">
              <h2>12. Changes to this policy</h2>
              <p>
                We may update this policy as the service or applicable requirements change. The latest draft
                will appear on this page with its updated date. Any final version should be reviewed and
                approved before publication.
              </p>
            </section>
          </div>

          <div className="hero-actions">
            <Link className="text-link" href="/trust">Trust &amp; privacy<ArrowRight aria-hidden="true" /></Link>
            <Link className="text-link" href="/terms">Terms<ArrowRight aria-hidden="true" /></Link>
          </div>
        </article>
      </main>
    </>
  )
}
