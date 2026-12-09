import Link from 'next/link'
import { SiteHeader, Wordmark } from '@/components/site-header'
import { HowItWorks } from '@/components/how-it-works'
import { ArrowDownRight, ArrowRight, ArrowUpRight, Check, ChevronRight, CircleCheck, FileCheck2, LockKeyhole, ScanSearch, ShieldCheck, Sparkles, UserRoundCheck } from 'lucide-react'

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

function EvidencePreview() {
  return (
    <div className="evidence-visual" aria-label="Illustrative candidate evidence card">
      <div className="visual-orbit orbit-one" />
      <div className="visual-orbit orbit-two" />
      <div className="orbit-node node-one" /><div className="orbit-node node-two" /><div className="orbit-node node-three" />
      <div className="evidence-card-wrap">
        <div className="evidence-card">
          <div className="evidence-card-top"><span className="micro-label">CANDIDATE PROFILE</span><span className="status-pill"><span /> In review</span></div>
          <div className="profile-row">
            <div className="avatar-placeholder" aria-hidden="true">A</div>
            <div><strong>Candidate A</strong><span>Backend Developer</span></div>
            <span className="profile-menu" aria-hidden="true">···</span>
          </div>
          <div className="card-rule" />
          <div className="skills-heading"><span>Skills in context</span><span className="micro-label">4 SKILLS</span></div>
          <div className="skill-line"><div className="skill-icon"><Check /></div><div className="skill-copy"><strong>Node.js</strong></div><span className="skill-tag skill-tag-document">Document-supported</span></div>
          <div className="skill-line"><div className="skill-icon"><Check /></div><div className="skill-copy"><strong>Express</strong></div><span className="skill-tag skill-tag-self">Self-reported</span></div>
          <div className="skill-line"><div className="skill-icon"><Check /></div><div className="skill-copy"><strong>MongoDB</strong></div><span className="skill-tag skill-tag-document">Document-supported</span></div>
          <div className="skill-line skill-gap"><div className="gap-icon">?</div><div className="skill-copy"><strong>REST APIs</strong></div><span className="needs-pill">Needs evidence</span></div>
          <div className="review-stamp"><span className="review-check"><Check /></span><span><strong>Reviewed by JobCred</strong><small>Human review included</small></span><ShieldCheck className="review-shield" aria-hidden="true" /></div>
          <div className="card-foot"><span>Not a hiring recommendation</span></div>
        </div>
        <span className="illustrative-label">Illustrative example</span>
      </div>
      <div className="visual-caption"><span className="caption-line" />Skills, considered in context</div>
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
    <main id="top">
      <SiteHeader variant="home" />

      <section className="hero section-wrap">
        <div className="hero-copy">
          <span className="eyebrow"><span className="eyebrow-dot" />A more thoughtful way forward</span>
          <h1>Hire better.<br /><span>Become better.</span></h1>
          <p className="hero-description">Better talent decisions start with better evidence. JobCred brings AI-assisted skills analysis and human judgment together—while helping people understand what they can grow into.</p>
          <div className="hero-actions"><Link className="button button-primary" href="mailto:hello@jobcred.com?subject=Hiring%20pilot">Discuss a hiring pilot<ArrowUpRight aria-hidden="true" /></Link><Link className="button button-text" href="#candidates">Explore career development<ArrowDownRight aria-hidden="true" /></Link></div>
          <div className="hero-footnote"><span className="footnote-rule" />Not a job portal. A clearer way to understand potential.</div>
        </div>
        <EvidencePreview />
      </section>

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

      <section className="trust-strip section-wrap" id="trust" aria-labelledby="trust-heading"><div className="trust-title"><span className="eyebrow"><span className="eyebrow-dot" />Built with care</span><h2 id="trust-heading">Trust isn’t a feature.<br />It’s how we work.</h2><Link className="text-link" href="mailto:hello@jobcred.com?subject=Trust%20and%20privacy">Trust and privacy<ArrowRight aria-hidden="true" /></Link></div><ul className="trust-list"><li><span><Check /></span>Consent before sharing</li><li><span><Check /></span>Explainable recommendations</li><li><span><Check /></span>Correction and deletion</li><li><span><Check /></span>Human accountability</li></ul></section>

      <section className="closing-section"><div className="closing-inner section-wrap"><div><span className="eyebrow eyebrow-light"><span className="eyebrow-dot" />A better next step</span><h2>Start with a conversation.</h2><p>Explore what a more considered approach to talent could look like for your team—or for you.</p></div><div className="closing-actions"><Link className="button button-light" href="mailto:hello@jobcred.com?subject=Hiring%20pilot">Discuss a hiring pilot<ArrowUpRight aria-hidden="true" /></Link><Link className="button button-outline-light" href="#candidates">Explore career development<ArrowRight aria-hidden="true" /></Link></div><span className="closing-watermark" aria-hidden="true">JC</span></div></section>

      <footer className="site-footer"><div className="footer-main section-wrap"><div className="footer-brand"><Wordmark /><p>Talent intelligence with a human point of view.</p></div><div className="footer-column"><span>Explore</span><Link href="#employers">For employers</Link><Link href="#candidates">For candidates</Link><Link href="#how-it-works">How it works</Link></div><div className="footer-column"><span>Company</span><Link href="#difference">About JobCred</Link><Link href="mailto:hello@jobcred.com?subject=Partnership">Partners</Link><Link href="#trust">Trust &amp; privacy</Link></div><div className="footer-column footer-contact"><span>Get in touch</span><a href="mailto:hello@jobcred.com">hello@jobcred.com</a><p>Let’s make talent decisions more thoughtful.</p></div></div><div className="footer-bottom section-wrap"><span>© {new Date().getFullYear()} JobCred. All rights reserved.</span><span>Hire better. Become better.</span></div></footer>
    </main>
  )
}
