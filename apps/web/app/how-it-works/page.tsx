import { HowItWorks } from '@/components/how-it-works'
import { SiteHeader } from '@/components/site-header'
import { ThreadArt } from '@/components/site/art'
import { Closing, PageHero, SectionHead } from '@/components/site/page-parts'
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
        <PageHero id="how-it-works-heading" title="From a claim to a decision you can explain" text="Employers and candidates follow separate paths. Software helps along the way. People and permission move things forward." art={<ThreadArt />} />
        <section className="section section-tint" aria-labelledby="journeys-heading">
          <div className="wrap">
            <SectionHead id="journeys-heading" title="Choose a side" />
            <HowItWorks />
            <p className="boundary-note">Candidates consent before processing and approve sharing for each employer or role. They can correct their data or ask for deletion at any time.</p>
          </div>
        </section>
        <Closing title="See it with a real role" text="Bring one open position and we will walk you through a pilot." primary={{ label: 'Discuss a Hiring Pilot', href: '/contact#contact-form' }} secondary={{ label: 'I am a candidate', href: '/candidates' }} />
      </main>
    </>
  )
}
