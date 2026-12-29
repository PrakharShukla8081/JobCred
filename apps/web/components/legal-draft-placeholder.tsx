import Link from 'next/link'
import { PageHero } from '@/components/site/page-parts'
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
      <main id="main-content" tabIndex={-1}>
        <PageHero id="legal-heading" title={title} text={description}>
          <p className="draft-note" role="note">Draft, pending legal review</p>
          <div className="hero-actions">
            <Link className="button button-outline" href="/trust">Trust and privacy</Link>
            <Link className="button button-outline" href={otherDocumentHref}>{otherDocumentLabel}</Link>
          </div>
        </PageHero>
      </main>
    </>
  )
}
