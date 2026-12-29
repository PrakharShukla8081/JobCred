import { SiteHeader } from '@/components/site-header'
import { ThreadArt } from '@/components/site/art'
import { Closing, PageHero, SectionHead } from '@/components/site/page-parts'
import { createPageMetadata } from '@/lib/seo'

export const metadata = createPageMetadata(
  'About | JobCred',
  'Learn about JobCred’s mission, values, and approach to thoughtful talent decisions.',
  '/about',
)

const values = [
  ['Trustworthy', 'We put consent, candidate choice, and careful handling of information at the center.'],
  ['Intelligent', 'AI helps organize skill evidence and surface questions. People remain accountable for decisions.'],
  ['Human', 'People bring context and judgment to decisions that affect other people.'],
  ['Progressive', 'We look beyond titles and keywords to make skills and experience easier to understand.'],
  ['Clear', 'We make evidence and its limits easier to see, so people can make informed decisions.'],
] as const

export default function AboutPage() {
  return (
    <>
      <SiteHeader variant="about" />
      <main id="main-content" tabIndex={-1}>
        <PageHero id="about-heading" title="A thoughtful way to understand talent" text="We bring skills, evidence, and human judgment into clearer view for employers and candidates." art={<ThreadArt />} />

        <section className="section section-ink" aria-label="Mission and vision">
          <div className="wrap statement-pair">
            <article id="mission"><h2>Our mission</h2><p>Help employers make considered talent decisions, and help people express the skills and experience they bring.</p></article>
            <article id="vision"><h2>Our vision</h2><p>Talent decisions grounded in relevant evidence, clear communication, and human judgment.</p></article>
          </div>
        </section>

        <section className="section wrap problem-layout" aria-labelledby="values-heading">
          <SectionHead id="values-heading" title="How we work" text="Five principles shape how we approach talent intelligence and career development." />
          <dl className="ruled-list">{values.map(([title, text]) => <div key={title}><dt>{title}</dt><dd>{text}</dd></div>)}</dl>
        </section>

        <section className="wrap" aria-labelledby="team-heading">
          <div className="future-note"><div><h2 id="team-heading">The people behind JobCred</h2><p>Placeholder: team details are coming soon.</p></div></div>
        </section>

        <Closing title="Start with a conversation" text="Tell us what you are working on, for your team or for yourself." primary={{ label: 'Discuss a Hiring Pilot', href: '/contact' }} secondary={{ label: 'I am a candidate', href: '/candidates' }} />
      </main>
    </>
  )
}
