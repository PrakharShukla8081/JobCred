import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { ContactRequestForm } from '@/components/contact/contact-request-form'
import { SiteHeader, Wordmark } from '@/components/site-header'

export const metadata: Metadata = {
  title: 'Contact | JobCred',
  description: 'Get in touch with JobCred about a hiring pilot, career development, or another inquiry.',
}

export default function ContactPage() {
  return (
    <main className="employers-page font-sans" id="top">
      <SiteHeader variant="contact" />

      <section className="pilot-contact employer-band" aria-labelledby="contact-heading">
        <div className="employer-shell pilot-contact-layout">
          <div className="pilot-contact-copy">
            <span className="eyebrow"><span className="eyebrow-dot" />Contact JobCred</span>
            <h2 id="contact-heading">Start with a conversation.</h2>
            <p>Tell us what you’re exploring. For employers, share a little about your hiring needs and we can discuss whether a pilot is a fit.</p>
            <span className="pilot-contact-footnote">AI assists. People make decisions.</span>
          </div>
          <div className="pilot-form-card" id="contact-form">
            <ContactRequestForm />
          </div>
        </div>
      </section>

      <footer className="employer-footer">
        <div className="employer-shell employer-footer-inner">
          <Wordmark href="/" />
          <p>Talent intelligence with a human point of view.</p>
          <Link className="text-link" href="/#trust">Trust &amp; privacy<ArrowRight aria-hidden="true" /></Link>
        </div>
      </footer>
    </main>
  )
}
