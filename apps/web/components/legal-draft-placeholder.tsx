import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { RevealHeading } from '@/components/motion/reveal-heading'
import { SiteHeader } from '@/components/site-header'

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
        <RevealHeading as="h1" id="legal-heading">{title}</RevealHeading>
        <p>{description}</p>
        <p className="pilot-form-message pilot-form-message-error" role="note">Draft, pending legal review</p>
        <div className="hero-actions">
          <Link className="text-link" href="/trust">Trust &amp; privacy<ArrowRight aria-hidden="true" /></Link>
          <Link className="text-link" href={otherDocumentHref}>{otherDocumentLabel}<ArrowRight aria-hidden="true" /></Link>
        </div>
      </section>
      </main>
    </>
  )
}
