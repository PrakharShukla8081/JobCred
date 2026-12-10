import Link from 'next/link'
import { ArrowRight, ArrowUpRight, FileCheck2, ShieldCheck, Sparkles, UserRoundCheck } from 'lucide-react'
import { PartnershipInquiryForm } from '@/components/partners/partnership-inquiry-form'
import { SiteHeader, Wordmark } from '@/components/site-header'
import { createPageMetadata } from '@/lib/seo'

export const metadata = createPageMetadata(
  'Partners | JobCred',
  'Explore partnership conversations across learning, assessment, training, and HR technology.',
  '/partners',
)

const partnerTypes = [
  {
    title: 'Learning platforms',
    description: 'Organizations helping people build skills and access learning opportunities.',
    icon: Sparkles,
  },
  {
    title: 'Assessment providers',
    description: 'Organizations creating structured ways to understand skills and capabilities.',
    icon: FileCheck2,
  },
  {
    title: 'Training organizations',
    description: 'Teams supporting practical learning and skills development.',
    icon: UserRoundCheck,
  },
  {
    title: 'HR technology companies',
    description: 'Technology teams working on thoughtful, people-centered talent processes.',
    icon: ShieldCheck,
  },
]

const partnershipPrinciples = [
  {
    title: 'A shared focus on evidence',
    description: 'Explore ways to make relevant skills and supporting context clearer in talent decisions.',
    icon: FileCheck2,
  },
  {
    title: 'People stay in the loop',
    description: 'AI can assist with organizing information; people retain judgment and accountability.',
    icon: UserRoundCheck,
  },
  {
    title: 'Careful by design',
    description: 'Keep candidate choice, consent, and clear expectations central to any collaboration.',
    icon: ShieldCheck,
  },
]

export default function PartnersPage() {
  return (
    <>
      <SiteHeader variant="partners" />
      <main className="resources-page" id="main-content" tabIndex={-1}>

      <section className="resources-hero section-wrap" aria-labelledby="partners-heading">
        <span className="eyebrow"><span className="eyebrow-dot" />Partnerships</span>
        <h1 id="partners-heading">Bring complementary expertise to a more thoughtful world of work.</h1>
        <p>We welcome conversations with organizations whose work supports skills, evidence, and people-centered talent decisions.</p>
      </section>

      <section className="difference-section section-wrap" id="partners" aria-labelledby="partner-types-heading">
        <div className="section-intro">
          <span className="eyebrow"><span className="eyebrow-dot" />Who we partner with</span>
          <h2 id="partner-types-heading">Different expertise. Shared care.</h2>
        </div>
        <div className="difference-grid">
          {partnerTypes.map((partner) => {
            const Icon = partner.icon
            return (
              <article className="difference-card" key={partner.title}>
                <div className="difference-icon"><Icon aria-hidden="true" /></div>
                <span className="difference-kicker">Potential partners</span>
                <h3>{partner.title}</h3>
                <p>{partner.description}</p>
              </article>
            )
          })}
        </div>
      </section>

      <section className="evidence-section" aria-labelledby="why-partner-heading">
        <div className="section-wrap">
          <div className="section-intro">
            <span className="eyebrow"><span className="eyebrow-dot" />Why partner with JobCred</span>
            <h2 id="why-partner-heading">Start from shared principles.</h2>
            <p>Partnership conversations begin with fit, clarity, and respect for the people affected by talent decisions.</p>
          </div>
          <div className="difference-grid">
            {partnershipPrinciples.map((principle) => {
              const Icon = principle.icon
              return (
                <article className="difference-card" key={principle.title}>
                  <div className="difference-icon"><Icon aria-hidden="true" /></div>
                  <span className="difference-kicker">Our approach</span>
                  <h3>{principle.title}</h3>
                  <p>{principle.description}</p>
                </article>
              )
            })}
          </div>
        </div>
      </section>

      <section className="pilot-contact employer-band" id="partnership-inquiry" aria-labelledby="inquiry-heading">
        <div className="employer-shell pilot-contact-layout">
          <div className="pilot-contact-copy">
            <span className="eyebrow"><span className="eyebrow-dot" />Start a conversation</span>
            <h2 id="inquiry-heading">Partnership inquiry</h2>
            <p>Tell us about your organization and the kind of collaboration you have in mind. This form is a UI prototype and will not send your information.</p>
          </div>
          <div className="pilot-form-card">
            <PartnershipInquiryForm />
          </div>
        </div>
      </section>

      <section className="closing-section">
        <div className="closing-inner section-wrap">
          <div>
            <span className="eyebrow eyebrow-light"><span className="eyebrow-dot" />A thoughtful next step</span>
            <h2>Let’s explore a fit.</h2>
            <p>Have an idea for working together? Start a partnership conversation with JobCred.</p>
          </div>
          <div className="closing-actions">
            <Link className="button button-light" href="#partnership-inquiry">Discuss a partnership<ArrowUpRight aria-hidden="true" /></Link>
            <Link className="button button-outline-light" href="/contact">General contact<ArrowRight aria-hidden="true" /></Link>
          </div>
          <span className="closing-watermark" aria-hidden="true">JC</span>
        </div>
      </section>

      </main>
      <footer className="site-footer">
        <div className="footer-main section-wrap">
          <div className="footer-brand"><Wordmark href="/" /><p>Talent intelligence with a human point of view.</p></div>
          <div className="footer-column"><span>Explore</span><Link href="/employers">For employers</Link><Link href="/candidates">For candidates</Link><Link href="/how-it-works">How it works</Link></div>
          <div className="footer-column"><span>Company</span><Link href="/about">About JobCred</Link><Link href="#partners">Partners</Link><Link href="/#trust">Trust &amp; privacy</Link></div>
          <div className="footer-column footer-contact"><span>Get in touch</span><Link href="/contact">Contact JobCred</Link><p>Let’s make talent decisions more thoughtful.</p></div>
        </div>
        <div className="footer-bottom section-wrap"><span>© {new Date().getFullYear()} JobCred. All rights reserved.</span><span>Hire better. Become better.</span></div>
      </footer>
    </>
  )
}
