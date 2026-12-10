import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { SiteHeader, Wordmark } from '@/components/site-header'

type LegalDraftPlaceholderProps = {
  title: string
  description: string
  otherDocumentHref: string
  otherDocumentLabel: string
}

export function LegalDraftPlaceholder({
  title,
  description,
  otherDocumentHref,
  otherDocumentLabel,
}: LegalDraftPlaceholderProps) {
  return (
    <>
      <SiteHeader variant="trust" />
      <main className="resources-page" id="main-content" tabIndex={-1}>
      <section className="resources-hero section-wrap" aria-labelledby="legal-heading">
        <span className="eyebrow"><span className="eyebrow-dot" />Legal document draft</span>
        <h1 id="legal-heading">{title}</h1>
        <p>{description}</p>
        <p className="pilot-form-message pilot-form-message-error" role="note">Draft, pending legal review</p>
        <div className="hero-actions">
          <Link className="text-link" href="/trust">Trust &amp; privacy<ArrowRight aria-hidden="true" /></Link>
          <Link className="text-link" href={otherDocumentHref}>{otherDocumentLabel}<ArrowRight aria-hidden="true" /></Link>
        </div>
      </section>
      </main>
      <footer className="site-footer">
        <div className="footer-main section-wrap">
          <div className="footer-brand"><Wordmark href="/" /><p>Talent intelligence with a human point of view.</p></div>
          <div className="footer-column"><span>Explore</span><Link href="/employers">For employers</Link><Link href="/candidates">For candidates</Link><Link href="/how-it-works">How it works</Link></div>
          <div className="footer-column"><span>Company</span><Link href="/about">About JobCred</Link><Link href="/partners">Partners</Link><Link href="/trust">Trust &amp; privacy</Link></div>
          <div className="footer-column footer-contact"><span>Get in touch</span><Link href="/contact">Contact JobCred</Link><p>Let’s make talent decisions more thoughtful.</p></div>
        </div>
        <div className="footer-bottom section-wrap"><span>© {new Date().getFullYear()} JobCred. All rights reserved.</span><span>Hire better. Become better.</span></div>
      </footer>
    </>
  )
}
