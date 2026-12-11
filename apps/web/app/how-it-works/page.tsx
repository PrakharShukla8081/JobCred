import Link from 'next/link'
import { LockKeyhole } from 'lucide-react'
import { HowItWorks } from '@/components/how-it-works'
import { SiteHeader, Wordmark } from '@/components/site-header'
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
        <h1 id="how-it-works-heading">A clear process for both sides.</h1>
        <p>Separate journeys for employers and candidates, with transparent roles for AI, human judgment, and candidate choice.</p>
      </section>

      <section className="process-section" aria-label="Employer and candidate journeys">
        <div className="section-wrap process-inner">
          <h2 className="process-page-title">Choose a journey</h2>
          <HowItWorks />
          <p className="process-note"><LockKeyhole aria-hidden="true" />Candidates consent before processing and approve sharing for each employer or job. They can correct or request deletion of their data at any time.</p>
        </div>
      </section>

      </main>
      <footer className="site-footer">
        <div className="footer-main section-wrap">
          <div className="footer-brand"><Wordmark /><p>Talent intelligence with a human point of view.</p></div>
          <div className="footer-column"><span>Explore</span><Link href="/employers">For employers</Link><Link href="/candidates">For candidates</Link><Link href="/how-it-works">How it works</Link></div>
          <div className="footer-column"><span>Company</span><Link href="/about">About JobCred</Link><Link href="/partners">Partners</Link><Link href="/trust">Trust &amp; privacy</Link></div>
          <div className="footer-column footer-contact"><span>Get in touch</span><Link href="/contact">Contact JobCred</Link><p>Let’s make talent decisions more thoughtful.</p></div>
        </div>
        <div className="footer-bottom section-wrap"><span>© {new Date().getFullYear()} JobCred. All rights reserved.</span><span>Hire better. Become better.</span></div>
      </footer>
    </>
  )
}
