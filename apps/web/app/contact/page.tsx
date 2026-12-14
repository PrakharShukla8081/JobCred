import { ContactRequestForm } from '@/components/contact/contact-request-form'
import { RevealHeading } from '@/components/motion/reveal-heading'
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
      <main className="employers-page font-sans" id="main-content" tabIndex={-1}>

      <section className="pilot-contact employer-band" aria-labelledby="contact-heading">
        <div className="employer-shell pilot-contact-layout">
          <div className="pilot-contact-copy">
            <span className="eyebrow"><span className="eyebrow-dot" />Contact JobCred</span>
            <RevealHeading as="h1" id="contact-heading">Start with a conversation.</RevealHeading>
            <p>Tell us what you’re exploring. For employers, share a little about your hiring needs and we can discuss whether a pilot is a fit.</p>
            <span className="pilot-contact-footnote">AI assists. People make decisions.</span>
          </div>
          <div className="pilot-form-card" id="contact-form">
            <ContactRequestForm />
          </div>
        </div>
      </section>

      </main>
    </>
  )
}
