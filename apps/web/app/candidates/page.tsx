import Link from 'next/link'

import { SiteHeader } from '@/components/site-header'
import { ConsentArt, EvidenceMark } from '@/components/site/art'
import { Closing, PageHero, SectionHead } from '@/components/site/page-parts'
import { createPageMetadata } from '@/lib/seo'

export const metadata = createPageMetadata(
  'For Candidates | JobCred',
  'Build a clear skills profile and stay in control of what you share with JobCred.',
  '/candidates',
)

const labels = [
  { kind: 'self', title: 'Self-reported', text: 'Skills you choose to list. Everyone starts here.' },
  { kind: 'document', title: 'Document-supported', text: 'A reviewer has seen your work, learning or project material.' },
  { kind: 'assessed', title: 'Assessed', text: 'Observed through a structured task or evaluation.' },
] as const

const steps = [
  ['Upload your CV', 'We read the sections and fill your profile. You correct it before anything is saved.'],
  ['See where each skill stands', 'Every skill carries a label that says what supports it.'],
  ['Decide who sees you', 'When a shortlist includes you, we ask first. You answer for that employer and that role only.'],
] as const

export default function CandidatesPage() {
  return (
    <>
      <SiteHeader variant="candidates" />
      <main id="main-content" tabIndex={-1}>
        <PageHero id="candidates-heading" title="Your experience is more than a job title" text="Build a profile that shows your skills and what stands behind them. You decide who gets to see it." art={<ConsentArt />}>
          <div className="hero-actions">
            <Link className="button button-primary" href="/sign-up">Create your profile</Link>
            <Link className="button button-outline" href="/contact?type=candidate_interest#contact-form">Explore Career Development</Link>
          </div>
        </PageHero>

        <section className="section wrap" id="profile" aria-labelledby="profile-heading">
          <SectionHead id="profile-heading" title="From CV to a profile that explains itself" />
          <ol className="big-steps">{steps.map(([title, text], index) => <li key={title}><span aria-hidden="true">{index + 1}</span><div><h3>{title}</h3><p>{text}</p></div></li>)}</ol>
        </section>

        <section className="section section-tint" aria-labelledby="labels-heading">
          <div className="wrap evidence-layout">
            <SectionHead id="labels-heading" title="Know what each label means" text="A label explains where the information came from. It isn’t a guarantee or a hiring recommendation." />
            <ul className="evidence-scale">{labels.map((item) => <li key={item.kind}><EvidenceMark kind={item.kind} size={64} /><div><h3>{item.title}</h3><p>{item.text}</p></div></li>)}</ul>
          </div>
        </section>

        <section className="section wrap problem-layout" aria-labelledby="control-heading">
          <SectionHead id="control-heading" title="You’re in control of your profile" />
          <dl className="ruled-list">
            <div><dt>Choose what you share</dt><dd>You decide what information is shared, and with whom.</dd></div>
            <div><dt>Change your mind</dt><dd>Stop sharing with an employer at any time. That ends further access.</dd></div>
            <div><dt>Correct or delete</dt><dd>Fix your information, or ask us to delete your data.</dd></div>
          </dl>
        </section>

        <section className="wrap" aria-labelledby="future-heading">
          <div className="future-note">
            <div><h2 id="future-heading">Skill-gap reports and learning ideas</h2><p>We’re exploring ways to help you spot areas to grow. This is planned, and isn’t available yet.</p></div>
            <span>Not available yet</span>
          </div>
        </section>

        <Closing title="Put your skills on the record" text="Start with your CV. You can correct everything before it is saved." primary={{ label: 'Create your profile', href: '/sign-up' }} secondary={{ label: 'Talk to us first', href: '/contact?type=candidate_interest#contact-form' }} />
      </main>
    </>
  )
}
