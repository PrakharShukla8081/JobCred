import Link from 'next/link'
import { ArrowRight, ArrowUpRight, Check, FileCheck2, ScanSearch, ShieldCheck, Sparkles, UserRoundCheck } from 'lucide-react'
import { JcMonogram } from '@/components/brand/jc-monogram'
import { team } from '@/content/team'
import { RevealHeading } from '@/components/motion/reveal-heading'
import { Spotlight } from '@/components/motion/spotlight'
import { SiteHeader } from '@/components/site-header'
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

function getInitials(name: string) {
  return name.trim().split(/\s+/).slice(0, 2).map((part) => part[0] ?? '').join('').toUpperCase()
}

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
          <RevealHeading as="h2" id="purpose-heading">Our purpose.</RevealHeading>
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

      <section className="difference-section section-wrap about-why" aria-labelledby="why-jobcred-heading">
        <div className="section-intro">
          <RevealHeading as="h2" id="why-jobcred-heading">Why JobCred exists</RevealHeading>
          <p>Hiring decisions often rest on job titles, keywords and first impressions, while the skills behind them stay hard to see. Candidates, in turn, rarely learn why they were or weren&apos;t a fit, or what to work on next.</p>
          <p>JobCred was started to make that picture clearer on both sides: helping employers review relevant evidence with AI assistance and human judgment, and helping people understand and present the skills they bring.</p>
        </div>
      </section>

      <section className="difference-section section-wrap" aria-labelledby="values-heading">
        <div className="section-intro">
          <span className="eyebrow"><span className="eyebrow-dot" />Our values</span>
          <RevealHeading as="h2" id="values-heading">How we work.</RevealHeading>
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
          <RevealHeading as="h2" id="team-heading">The people behind JobCred.</RevealHeading>
        </div>
        {team.length === 0 ? (
          <article className="difference-card about-team-card">
            <span className="difference-kicker">Placeholder</span>
            <h3>Team details coming soon</h3>
          </article>
        ) : (
          <div className={`about-team-grid${team.length < 3 ? ' about-team-grid-horizontal' : ''}`}>
            {team.map((member) => (
              <article className={`difference-card about-team-member${team.length < 3 ? ' about-team-member-horizontal' : ''}`} key={member.name}>
                <span className="about-team-avatar" aria-hidden="true">{getInitials(member.name)}</span>
                <h3>{member.name}</h3>
                <span className="difference-kicker">{member.role}</span>
                <p className="about-team-bio">{member.bio}</p>
                {member.linkedinUrl && (
                  <a
                    className="about-team-link"
                    href={member.linkedinUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    LinkedIn profile<ArrowUpRight aria-hidden="true" />
                  </a>
                )}
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="closing-section">
        <Spotlight />
        <div className="closing-inner section-wrap">
          <div>
            <span className="eyebrow eyebrow-light"><span className="eyebrow-dot" />A better next step</span>
            <RevealHeading as="h2">Start with a conversation.</RevealHeading>
            <p>Explore what a more considered approach to talent could look like for your team—or for you.</p>
          </div>
          <div className="closing-actions">
            <Link className="button button-light" href="/contact">Discuss a hiring pilot<ArrowUpRight className="motion-arrow-up-right" aria-hidden="true" /></Link>
            <Link className="button button-outline-light" href="/candidates">Explore career development<ArrowRight aria-hidden="true" /></Link>
          </div>
          <JcMonogram className="closing-watermark" />
        </div>
      </section>

      </main>
    </>
  )
}
