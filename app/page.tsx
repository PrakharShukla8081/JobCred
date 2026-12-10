import Link from 'next/link'
import { SiteHeader, Wordmark } from '@/components/site-header'
import { HowItWorks } from '@/components/how-it-works'
import { HomeHero } from '@/components/home-hero'
import { createPageMetadata } from '@/lib/seo'
import { ArrowRight, ArrowUpRight, Check, ChevronRight, CircleCheck, FileCheck2, LockKeyhole, ScanSearch, Sparkles, UserRoundCheck } from 'lucide-react'

export const metadata = createPageMetadata(
  'JobCred — Hire better. Become better.',
  'Thoughtful talent decisions start with relevant skills evidence, AI assistance, and human judgment.',
  '/',
)

const journeys = [
  {
    id: 'employers',
    eyebrow: 'For employers',
    title: 'See the person behind the profile.',
    description: 'Make talent decisions with a clearer view of the skills, experience, and evidence that matter to your role.',
    points: ['Turn role requirements into a clear skills picture', 'Review evidence with AI-assisted analysis', 'Bring human judgment to every decision'],
    link: 'Explore employer solutions',
    href: '/employers',
    icon: ScanSearch,
  },
  {
    id: 'candidates',
    eyebrow: 'For candidates',
    title: 'Know what you bring. See what’s next.',
    description: 'Understand your strengths, identify skill gaps, and take practical steps toward the work you want to do.',
    points: ['Make your skills and experience easier to explain', 'Get a clearer view of areas to develop', 'Choose what you share and when'],
    link: 'Explore career development',
    href: '/candidates',
    icon: ArrowUpRight,
  },
]

const differentiators = [
  { title: 'Evidence, not just keywords', body: 'Look beyond titles and keyword overlap to understand the work someone can do.', icon: FileCheck2 },
  { title: 'AI assists. Humans decide.', body: 'AI can organize information and surface patterns. People remain accountable for decisions.', icon: Sparkles },
  { title: 'Candidates stay in control', body: 'Candidates can understand their development areas and choose what they share.', icon: UserRoundCheck },
]

const evidence = [
  { title: 'Self-reported', description: 'Shared by the candidate as part of their profile.', marker: 'S' },
  { title: 'Document-supported', description: 'Accompanied by relevant work or learning materials.', marker: 'D' },
  { title: 'Assessed', description: 'Observed through a structured task or evaluation.', marker: 'A' },
]

function SectionIntro({ eyebrow, title, description, align = 'left' }: { eyebrow: string; title: string; description?: string; align?: 'left' | 'center' }) {
  return (
    <div className={`section-intro section-intro-${align}`}>
      <span className="eyebrow"><span className="eyebrow-dot" />{eyebrow}</span>
      <h2>{title}</h2>
      {description && <p>{description}</p>}
    </div>
  )
}

function JourneyCard({ item }: { item: (typeof journeys)[number] }) {
  const Icon = item.icon
  return (
    <article className={`journey-card journey-${item.id}`}>
      <div className="journey-top"><span className="journey-icon"><Icon aria-hidden="true" /></span><span className="journey-label">{item.eyebrow}</span><ArrowUpRight className="journey-corner" aria-hidden="true" /></div>
      <h3>{item.title}</h3><p className="journey-description">{item.description}</p>
      <ul>{item.points.map((point) => <li key={point}><CircleCheck aria-hidden="true" />{point}</li>)}</ul>
      <Link className="text-link" href={item.href}>{item.link}<ArrowRight aria-hidden="true" /></Link>
    </article>
  )
}

export default function Page() {
  return (
    <>
      <SiteHeader variant="home" />
      <main id="main-content" tabIndex={-1}>

      <HomeHero />

      <section className="journeys section-wrap" aria-labelledby="journeys-heading">
        <div className="journey-heading"><div><span className="eyebrow"><span className="eyebrow-dot" />One platform, two journeys</span><h2 id="journeys-heading">Better outcomes start<br />with better understanding.</h2></div><p>Whether you’re building a team or building your next chapter, make the skills behind the story easier to see.</p></div>
        <div className="journey-grid">{journeys.map((item) => <JourneyCard key={item.id} item={item} />)}</div>
      </section>

      <section className="process-section" id="how-it-works">
        <div className="section-wrap process-inner">
          <SectionIntro eyebrow="How it works" title="A clear process for both sides." description="Separate journeys for employers and candidates, with transparent roles for AI and human judgment." />
          <HowItWorks />
          <p className="process-note"><LockKeyhole aria-hidden="true" />Candidates are only included in a shortlist with their consent.</p>
        </div>
      </section>

      <section className="difference-section section-wrap" id="difference">
        <SectionIntro eyebrow="What makes it different" title="More signal. More context.\nMore human." description="A thoughtful balance of technology and judgment—designed to serve both sides of a talent decision." />
        <div className="difference-grid">{differentiators.map((item, index) => { const Icon = item.icon; return <article className="difference-card" key={item.title}><div className="difference-icon"><Icon aria-hidden="true" /></div><span className="difference-kicker">{['A clearer picture', 'A human in the loop', 'Agency by design'][index]}</span><h3>{item.title}</h3><p>{item.body}</p></article> })}</div>
      </section>

      <section className="evidence-section" id="evidence">
        <div className="section-wrap evidence-inner"><div className="evidence-intro"><SectionIntro eyebrow="Evidence, made clear" title="Not all evidence is the same." description="Clear labels help everyone understand where a skill signal comes from—and what it does and doesn’t tell you." /><Link className="text-link" href="#trust">Our trust principles<ArrowRight aria-hidden="true" /></Link></div><div className="evidence-types">{evidence.map((item) => <article className="evidence-type" key={item.title}><span className="evidence-marker" aria-hidden="true">{item.marker}</span><div><h3>{item.title}</h3><p>{item.description}</p></div><ChevronRight className="evidence-chevron" aria-hidden="true" /></article>)}</div></div>
      </section>

      <section className="trust-strip section-wrap" id="trust" aria-labelledby="trust-heading"><div className="trust-title"><span className="eyebrow"><span className="eyebrow-dot" />Built with care</span><h2 id="trust-heading">Trust isn’t a feature.<br />It’s how we work.</h2><Link className="text-link" href="/trust">Trust and privacy<ArrowRight aria-hidden="true" /></Link></div><ul className="trust-list"><li><span><Check /></span>Consent before sharing</li><li><span><Check /></span>Explainable recommendations</li><li><span><Check /></span>Correction and deletion</li><li><span><Check /></span>Human accountability</li></ul></section>

      <section className="closing-section"><div className="closing-inner section-wrap"><div><span className="eyebrow eyebrow-light"><span className="eyebrow-dot" />A better next step</span><h2>Start with a conversation.</h2><p>Explore what a more considered approach to talent could look like for your team—or for you.</p></div><div className="closing-actions"><Link className="button button-light" href="/contact#contact-form">Discuss a hiring pilot<ArrowUpRight aria-hidden="true" /></Link><Link className="button button-outline-light" href="#candidates">Explore career development<ArrowRight aria-hidden="true" /></Link></div><span className="closing-watermark" aria-hidden="true">JC</span></div></section>

      </main>
      <footer className="site-footer"><div className="footer-main section-wrap"><div className="footer-brand"><Wordmark /><p>Talent intelligence with a human point of view.</p></div><div className="footer-column"><span>Explore</span><Link href="#employers">For employers</Link><Link href="#candidates">For candidates</Link><Link href="/how-it-works">How it works</Link></div><div className="footer-column"><span>Company</span><Link href="#difference">About JobCred</Link><Link href="/partners#partnership-inquiry">Partners</Link><Link href="#trust">Trust &amp; privacy</Link></div><div className="footer-column footer-contact"><span>Get in touch</span><Link href="/contact">Contact JobCred</Link><p>Let’s make talent decisions more thoughtful.</p></div></div><div className="footer-bottom section-wrap"><span>© {new Date().getFullYear()} JobCred. All rights reserved.</span><span>Hire better. Become better.</span></div></footer>
    </>
  )
}
