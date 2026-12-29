import { PartnershipInquiryForm } from '@/components/partners/partnership-inquiry-form'
import { SiteHeader } from '@/components/site-header'
import { PartnerArt } from '@/components/site/art'
import { PageHero, SectionHead } from '@/components/site/page-parts'
import { createPageMetadata } from '@/lib/seo'
import Link from 'next/link'

export const metadata = createPageMetadata(
  'Partners | JobCred',
  'Explore partnership conversations across learning, assessment, training, and HR technology.',
  '/partners',
)

const partnerTypes = [
  ['Learning platforms', 'Helping people build skills and find learning opportunities.'],
  ['Assessment providers', 'Creating structured ways to understand skills and capabilities.'],
  ['Training organizations', 'Supporting practical learning and skills development.'],
  ['HR technology companies', 'Building thoughtful, people-centered talent processes.'],
] as const

const principles = [
  ['A shared focus on evidence', 'Make relevant skills and supporting context clearer in talent decisions.'],
  ['People stay in the loop', 'AI can help organize information. People keep the judgment and the accountability.'],
  ['Careful by design', 'Candidate choice, consent, and clear expectations stay central to any collaboration.'],
] as const

export default function PartnersPage() {
  return (
    <>
      <SiteHeader variant="partners" />
      <main id="main-content" tabIndex={-1}>
        <PageHero id="partners-heading" title="Bring your expertise to fairer hiring" text="We welcome conversations with organizations whose work supports skills, evidence, and people-centered talent decisions." art={<PartnerArt />}>
          <div className="hero-actions"><Link className="button button-primary" href="#partnership-inquiry">Start a partnership inquiry</Link></div>
        </PageHero>

        <section className="section wrap" id="partners" aria-labelledby="partner-types-heading">
          <SectionHead id="partner-types-heading" title="Who we would like to work with" />
          <ul className="tile-grid">{partnerTypes.map(([title, text]) => <li key={title}><h3>{title}</h3><p>{text}</p></li>)}</ul>
        </section>

        <section className="section section-tint" aria-labelledby="why-partner-heading">
          <div className="wrap problem-layout">
            <SectionHead id="why-partner-heading" title="Start from shared principles" text="A partnership begins with fit, clarity, and respect for the people affected by talent decisions." />
            <dl className="ruled-list">{principles.map(([title, text]) => <div key={title}><dt>{title}</dt><dd>{text}</dd></div>)}</dl>
          </div>
        </section>

        <section className="section wrap form-layout" id="partnership-inquiry" aria-labelledby="inquiry-heading">
          <SectionHead id="inquiry-heading" title="Partnership inquiry" text="Tell us about your organization and the kind of collaboration you have in mind." />
          <div className="pilot-form-card"><PartnershipInquiryForm /></div>
        </section>
      </main>
    </>
  )
}
