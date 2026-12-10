import Link from 'next/link'
import { ArrowRight, ArrowUpRight, Check, FileCheck2, LockKeyhole, ShieldCheck, Sparkles, UserRound } from 'lucide-react'
import { SiteHeader, Wordmark } from '@/components/site-header'
import { createPageMetadata } from '@/lib/seo'

export const metadata = createPageMetadata(
  'For Candidates | JobCred',
  'Build a clear skills profile and stay in control of what you share with JobCred.',
  '/candidates',
)

const evidenceLabels = [
  { title: 'Self-reported', text: 'Information and skills you choose to include in your profile.', letter: 'S' },
  { title: 'Document-supported', text: 'Skills accompanied by relevant work, learning, or project materials.', letter: 'D' },
  { title: 'Assessed', text: 'Skills observed through a structured task or evaluation.', letter: 'A' },
]

const principles = [
  { title: 'You choose what to share', text: 'Your profile is yours. You decide what information is shared, and with whom.', icon: LockKeyhole },
  { title: 'Evidence stays clear', text: 'Every skill signal is labelled, so it’s easier to understand what supports it.', icon: FileCheck2 },
  { title: 'You can make changes', text: 'Correct your information or ask us to delete your data at any time.', icon: ShieldCheck },
]

export default function CandidatesPage() {
  return (
    <>
      <SiteHeader variant="candidates" />
      <main className="candidate-page font-sans" id="main-content" tabIndex={-1}>

      <section className="candidate-hero candidate-shell">
        <div className="candidate-hero-copy">
          <span className="eyebrow"><span className="eyebrow-dot" />For candidates</span>
          <h1>Your experience is more than a job title.</h1>
          <p>Build a profile that brings your skills, experience, and supporting evidence into focus—so you can decide how to present your story.</p>
          <div className="candidate-hero-actions">
            <Link className="button button-primary" href="/contact#contact-form">Explore Career Development<ArrowUpRight aria-hidden="true" /></Link>
            <Link className="text-link" href="#profile">See how your profile works<ArrowRight aria-hidden="true" /></Link>
          </div>
          <p className="candidate-hero-note"><UserRound aria-hidden="true" />Your profile is about your skills—not an automated hiring decision.</p>
        </div>
        <aside className="candidate-profile-card" aria-label="Illustrative candidate profile">
          <div className="candidate-card-header"><span className="candidate-card-overline">YOUR PROFILE</span><span className="candidate-private"><LockKeyhole aria-hidden="true" /> Private by default</span></div>
          <div className="candidate-profile-person"><div className="candidate-avatar" aria-hidden="true">J</div><div><strong>Your profile</strong><span>Skills and experience</span></div></div>
          <div className="candidate-card-rule" />
          <div className="candidate-skills-head"><strong>Skills in context</strong><span>EXAMPLE</span></div>
          <div className="candidate-skill"><span className="candidate-skill-check"><Check aria-hidden="true" /></span><strong>Project coordination</strong><span className="candidate-evidence document">Document-supported</span></div>
          <div className="candidate-skill"><span className="candidate-skill-check"><Check aria-hidden="true" /></span><strong>Customer research</strong><span className="candidate-evidence self">Self-reported</span></div>
          <div className="candidate-skill"><span className="candidate-skill-check"><Check aria-hidden="true" /></span><strong>Data analysis</strong><span className="candidate-evidence assessed">Assessed</span></div>
          <div className="candidate-card-foot"><span>Illustrative profile</span><span>Share only when you choose</span></div>
        </aside>
      </section>

      <section className="candidate-profile-section" id="profile" aria-labelledby="candidate-profile-heading">
        <div className="candidate-shell candidate-profile-layout">
          <div className="candidate-section-copy">
            <span className="eyebrow"><span className="eyebrow-dot" />Build a profile</span>
            <h2 id="candidate-profile-heading">Make the work behind your skills easier to see.</h2>
            <p>Capture the experience and skills you want others to understand. Add context and supporting materials when they help tell the story.</p>
            <Link className="text-link" href="/contact#contact-form">Explore Career Development<ArrowRight aria-hidden="true" /></Link>
          </div>
          <div className="candidate-evidence-panel">
            <div className="candidate-evidence-panel-heading"><div><span className="candidate-card-overline">CLEAR LABELS</span><h3>Know where each signal comes from.</h3></div><FileCheck2 aria-hidden="true" /></div>
            {evidenceLabels.map((item) => <article className="candidate-evidence-row" key={item.title}><span className="candidate-evidence-letter" aria-hidden="true">{item.letter}</span><div><h4>{item.title}</h4><p>{item.text}</p></div></article>)}
            <p className="candidate-evidence-note">A label explains the source of information; it isn’t a guarantee or a hiring recommendation.</p>
          </div>
        </div>
      </section>

      <section className="candidate-control candidate-shell" aria-labelledby="candidate-control-heading">
        <div className="candidate-section-copy">
          <span className="eyebrow"><span className="eyebrow-dot" />Your information, your call</span>
          <h2 id="candidate-control-heading">You’re in control of your profile.</h2>
          <p>Clarity and choice should be part of the process from the start.</p>
        </div>
        <div className="candidate-principles">
          {principles.map((item) => { const Icon = item.icon; return <article className="candidate-principle" key={item.title}><span className="candidate-principle-icon"><Icon aria-hidden="true" /></span><div><h3>{item.title}</h3><p>{item.text}</p></div><Check className="candidate-principle-check" aria-hidden="true" /></article> })}
        </div>
      </section>

      <section className="candidate-coming" aria-labelledby="candidate-coming-heading">
        <div className="candidate-shell candidate-coming-inner">
          <div className="candidate-coming-mark"><Sparkles aria-hidden="true" /></div>
          <div><span className="candidate-future-label">Coming next · Future feature</span><h2 id="candidate-coming-heading">Skill-gap reports and learning recommendations.</h2><p>We’re exploring ways to help you spot areas to grow and find practical learning recommendations. This is planned for the future and isn’t available yet.</p></div>
          <span className="candidate-coming-status">Not available yet</span>
        </div>
      </section>

      <section className="candidate-cta candidate-shell">
        <div><span className="eyebrow"><span className="eyebrow-dot" />Your next chapter</span><h2>Explore Career Development.</h2><p>Start a conversation about building a profile that reflects your experience and goals.</p></div>
        <Link className="button button-primary" href="/contact#contact-form">Explore Career Development<ArrowUpRight aria-hidden="true" /></Link>
      </section>

      </main>
      <footer className="employer-footer"><div className="candidate-shell employer-footer-inner"><Wordmark href="/" /><p>Talent intelligence with a human point of view.</p><Link className="text-link" href="/how-it-works">How it works<ArrowRight aria-hidden="true" /></Link><Link className="text-link" href="/#trust">Trust &amp; privacy<ArrowRight aria-hidden="true" /></Link></div></footer>
    </>
  )
}
