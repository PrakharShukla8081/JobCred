import Link from 'next/link'
import { ArrowRight, ArrowUpRight, Check, FileCheck2, ScanSearch, ShieldCheck, Sparkles, UserRoundCheck } from 'lucide-react'
import { SiteHeader, Wordmark } from '@/components/site-header'
import { createPageMetadata } from '@/lib/seo'

export const metadata = createPageMetadata(
  'About | JobCred',
  'Learn about JobCred’s mission, values, and approach to thoughtful talent decisions.',
  '/about',
)

const values = [
  {
    title: 'Trustworthy',
    description: 'We put consent, candidate choice, and careful handling of information at the center.',
    icon: ShieldCheck,
  },
  {
    title: 'Intelligent',
    description: 'AI helps organize skill evidence and surface questions; people remain accountable for decisions.',
    icon: Sparkles,
  },
  {
    title: 'Human',
    description: 'People bring context and judgment to decisions that affect other people.',
    icon: UserRoundCheck,
  },
  {
    title: 'Progressive',
    description: 'We look beyond titles and keywords to make skills and experience easier to understand.',
    icon: ArrowUpRight,
  },
  {
    title: 'Clear',
    description: 'We make evidence and its limits easier to see, so people can make more informed decisions.',
    icon: Check,
  },
]

export default function AboutPage() {
  return (
    <>
      <SiteHeader variant="about" />
      <main className="about-page" id="main-content" tabIndex={-1}>

      <section className="resources-hero section-wrap" aria-labelledby="about-heading">
        <span className="eyebrow"><span className="eyebrow-dot" />About JobCred</span>
        <h1 id="about-heading">A thoughtful way to understand talent.</h1>
        <p>We bring skills, evidence, and human judgment into clearer view for employers and candidates.</p>
      </section>

      <section className="difference-section section-wrap about-purpose" aria-labelledby="purpose-heading">
        <div className="section-intro">
          <span className="eyebrow"><span className="eyebrow-dot" />What guides us</span>
          <h2 id="purpose-heading">Our purpose.</h2>
        </div>
        <div className="difference-grid about-pillars">
          <article className="difference-card" id="mission">
            <div className="difference-icon"><ScanSearch aria-hidden="true" /></div>
            <span className="difference-kicker">Mission</span>
            <h3>Make skills easier to understand.</h3>
            <p>Help employers make considered talent decisions and help people express the skills and experience they bring.</p>
          </article>
          <article className="difference-card" id="vision">
            <div className="difference-icon"><FileCheck2 aria-hidden="true" /></div>
            <span className="difference-kicker">Vision</span>
            <h3>A clearer, more human world of work.</h3>
            <p>We envision talent decisions grounded in relevant evidence, clear communication, and human judgment.</p>
          </article>
        </div>
      </section>

      <section className="difference-section section-wrap" aria-labelledby="values-heading">
        <div className="section-intro">
          <span className="eyebrow"><span className="eyebrow-dot" />Our values</span>
          <h2 id="values-heading">How we work.</h2>
          <p>These principles shape how JobCred approaches talent intelligence and career development.</p>
        </div>
        <div className="difference-grid">
          {values.map((value) => {
            const Icon = value.icon
            return (
              <article className="difference-card" key={value.title}>
                <div className="difference-icon"><Icon aria-hidden="true" /></div>
                <span className="difference-kicker">Our value</span>
                <h3>{value.title}</h3>
                <p>{value.description}</p>
              </article>
            )
          })}
        </div>
      </section>

      <section className="difference-section section-wrap" aria-labelledby="team-heading">
        <div className="section-intro">
          <span className="eyebrow"><span className="eyebrow-dot" />Team</span>
          <h2 id="team-heading">The people behind JobCred.</h2>
        </div>
        <article className="difference-card about-team-card">
          <span className="difference-kicker">Placeholder</span>
          <h3>Team details coming soon</h3>
        </article>
      </section>

      <section className="closing-section">
        <div className="closing-inner section-wrap">
          <div>
            <span className="eyebrow eyebrow-light"><span className="eyebrow-dot" />A better next step</span>
            <h2>Start with a conversation.</h2>
            <p>Explore what a more considered approach to talent could look like for your team—or for you.</p>
          </div>
          <div className="closing-actions">
            <Link className="button button-light" href="/contact">Discuss a hiring pilot<ArrowUpRight aria-hidden="true" /></Link>
            <Link className="button button-outline-light" href="/candidates">Explore career development<ArrowRight aria-hidden="true" /></Link>
          </div>
          <span className="closing-watermark" aria-hidden="true">JC</span>
        </div>
      </section>

      </main>
      <footer className="site-footer">
        <div className="footer-main section-wrap">
          <div className="footer-brand"><Wordmark /><p>Talent intelligence with a human point of view.</p></div>
          <div className="footer-column"><span>Explore</span><Link href="/employers">For employers</Link><Link href="/candidates">For candidates</Link><Link href="/how-it-works">How it works</Link></div>
          <div className="footer-column"><span>Company</span><Link href="#mission">About JobCred</Link><Link href="/partners#partnership-inquiry">Partners</Link><Link href="/#trust">Trust &amp; privacy</Link></div>
          <div className="footer-column footer-contact"><span>Get in touch</span><Link href="/contact">Contact JobCred</Link><p>Let’s make talent decisions more thoughtful.</p></div>
        </div>
        <div className="footer-bottom section-wrap"><span>© {new Date().getFullYear()} JobCred. All rights reserved.</span><span>Hire better. Become better.</span></div>
      </footer>
    </>
  )
}
