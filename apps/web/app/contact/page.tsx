import { ContactRequestForm } from '@/components/contact/contact-request-form'
import { SiteHeader } from '@/components/site-header'
import { createPageMetadata } from '@/lib/seo'

export const metadata = createPageMetadata(
  'Contact | JobCred',
  'Contact JobCred about a hiring pilot, career development, or another inquiry.',
  '/contact',
)

export default function ContactPage() {
  return (
    <>
      <SiteHeader variant="contact" />
      <main id="main-content" tabIndex={-1}>
        <section className="contact-page wrap form-layout" aria-labelledby="contact-heading">
          <div className="section-head">
            <h1 id="contact-heading">Start with a conversation</h1>
            <p className="lead">Tell us what you’re exploring. If you are hiring, share a little about the role and we can discuss whether a pilot is a fit.</p>
            <dl className="ruled-list ruled-list-small">
              <div><dt>Hiring</dt><dd>Choose Employer pilot</dd></div>
              <div><dt>Looking to grow</dt><dd>Choose Candidate / career development</dd></div>
              <div><dt>Working together</dt><dd>Choose Partnership</dd></div>
            </dl>
          </div>
          <div className="pilot-form-card" id="contact-form"><ContactRequestForm /></div>
        </section>
      </main>
    </>
  )
}
