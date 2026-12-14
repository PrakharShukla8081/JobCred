import { LockKeyhole } from 'lucide-react'
import { HowItWorks } from '@/components/how-it-works'
import { RevealHeading } from '@/components/motion/reveal-heading'
import { SiteHeader } from '@/components/site-header'
import { createPageMetadata } from '@/lib/seo'

export const metadata = createPageMetadata(
  'How It Works | JobCred',
  'Explore the employer and candidate journeys, including how AI supports human review and candidate consent.',
  '/how-it-works',
)

export default function HowItWorksPage() {
  return (
    <>
      <SiteHeader />
      <main id="main-content" tabIndex={-1}>

      <section className="resources-hero section-wrap" aria-labelledby="how-it-works-heading">
        <span className="eyebrow"><span className="eyebrow-dot" />How it works</span>
        <RevealHeading as="h1" id="how-it-works-heading">A clear process for both sides.</RevealHeading>
        <p>Separate journeys for employers and candidates, with transparent roles for AI, human judgment, and candidate choice.</p>
      </section>

      <section className="process-section" aria-label="Employer and candidate journeys">
        <div className="section-wrap process-inner">
          <RevealHeading as="h2" className="process-page-title">Choose a journey</RevealHeading>
          <HowItWorks />
          <p className="process-note"><LockKeyhole aria-hidden="true" />Candidates consent before processing and approve sharing for each employer or job. They can correct or request deletion of their data at any time.</p>
        </div>
      </section>

      </main>
    </>
  )
}
