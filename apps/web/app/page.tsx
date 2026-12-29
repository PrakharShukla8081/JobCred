import Link from 'next/link'

import { HomeHero } from '@/components/home-hero'
import { HowItWorks } from '@/components/how-it-works'
import { SiteHeader } from '@/components/site-header'
import { EvidenceMark } from '@/components/site/art'
import { Closing, SectionHead } from '@/components/site/page-parts'
import { createPageMetadata } from '@/lib/seo'

export const metadata = createPageMetadata(
  'JobCred — Hire better. Become better.',
  'Thoughtful talent decisions start with relevant skills evidence, AI assistance, and human judgment.',
  '/',
)

const comparison = [
  ['What arrives', 'A stack of CVs, each written to impress', 'A short list, each skill labelled by its source'],
  ['How skills are judged', 'Keyword overlap', 'What supports the skill, and what is missing'],
  ['Who decides', 'Often a filter nobody can explain', 'A person, with written reasons'],
  ['What the candidate knows', 'Very little', 'Which employer is asking, and for which role'],
  ['Who sees personal details', 'Anyone the file is forwarded to', 'Only an employer the candidate has said yes to'],
] as const

const evidence = [
  { kind: 'self', title: 'Self-reported', text: 'The candidate says so. A fair starting point, shown for what it is.' },
  { kind: 'document', title: 'Document-supported', text: 'A reviewer has seen work or documents that back it up.' },
  { kind: 'assessed', title: 'Assessed', text: 'Observed in a structured task or evaluation.' },
] as const

const questions = [
  ['Is JobCred a job board?', 'No. There are no public job posts, and employers cannot search or browse candidates. An employer sees a reviewed shortlist for its own role.'],
  ['Who can see my name and CV?', 'An employer sees your name and contact details only after you allow it for that role. The reviewer assigned to you can open your CV to check evidence, and every download is logged.'],
  ['Does AI decide who is shortlisted?', 'No. Software helps organize skills and points out gaps. A person reviews each candidate, and a person approves each shortlist.'],
  ['Can I change my mind after sharing?', 'Yes. You can stop sharing at any time. That ends further access, but it cannot undo what an employer has already seen.'],
  ['How long does a shortlist take?', 'Five business days is our pilot target for eligible roles. It is a target, not a guarantee.'],
] as const

export default function Page() {
  return (
    <>
      <SiteHeader variant="home" />
      <main id="main-content" tabIndex={-1}>
        <HomeHero />

        <section className="section wrap" aria-labelledby="doors-heading">
          <SectionHead id="doors-heading" title="Two sides of one decision" text="A better match needs the employer to see more clearly, and the candidate to be seen fairly." />
          <div className="doors">
            <article className="door door-employers">
              <div>
                <h3>For employers</h3>
                <p>Describe the role. Agree which skills matter. Receive a short list that says what is supported, what is claimed, and what to ask next.</p>
                <Link className="button button-primary" href="/employers">See how shortlists work</Link>
              </div>
              <ul className="rubric-art" aria-label="Example of agreed skills for a role">
                <li><strong>API development</strong><span>Must have</span><i style={{ width: '100%' }} /></li>
                <li><strong>Database design</strong><span>Must have</span><i style={{ width: '82%' }} /></li>
                <li><strong>Testing</strong><span>Preferred</span><i style={{ width: '56%' }} /></li>
                <li><strong>System design</strong><span>Transferable</span><i style={{ width: '34%' }} /></li>
              </ul>
            </article>
            <article className="door door-candidates">
              <h3>For candidates</h3>
              <p>Show what you can do and what backs it up. You choose which employer sees your name, one role at a time.</p>
              <div className="permission-art" aria-label="Example of a permission request">
                <p><strong>Example Labs</strong> would like to see your profile for <strong>Backend engineer</strong></p>
                <div><span>Allow</span><span>Not now</span></div>
              </div>
              <Link className="button button-outline" href="/candidates">Explore career development</Link>
            </article>
          </div>
        </section>

        <section className="section section-tint" id="how-it-works" aria-labelledby="process-heading">
          <div className="wrap">
            <SectionHead id="process-heading" title="A clear process for both sides" text="Pick a side to follow it from the first step to the last." />
            <HowItWorks />
          </div>
        </section>

        <section className="section wrap" id="evidence" aria-labelledby="evidence-heading">
          <div className="evidence-layout">
            <SectionHead id="evidence-heading" title="Every skill shows its source" text="The mark fills as the evidence gets stronger. You will see the same three marks everywhere in JobCred." />
            <ul className="evidence-scale">
              {evidence.map((item) => (
                <li key={item.kind}><EvidenceMark kind={item.kind} size={72} /><div><h3>{item.title}</h3><p>{item.text}</p></div></li>
              ))}
            </ul>
          </div>
        </section>

        <section className="section wrap" id="difference" aria-labelledby="difference-heading">
          <SectionHead id="difference-heading" title="Less guessing, on both sides" />
          <div className="compare-scroll" tabIndex={0} role="region" aria-label="Comparison table">
            <table className="compare">
              <thead><tr><td /><th scope="col">The usual way</th><th scope="col">With JobCred</th></tr></thead>
              <tbody>{comparison.map(([topic, usual, ours]) => <tr key={topic}><th scope="row">{topic}</th><td>{usual}</td><td>{ours}</td></tr>)}</tbody>
            </table>
          </div>
        </section>

        <section className="section section-ink" id="trust" aria-labelledby="trust-heading">
          <div className="wrap control-layout">
            <div>
              <h2 id="trust-heading">Candidates hold the switch</h2>
              <p>Consent is asked for twice: once before we process anything, and again for every employer and role. Both can be taken back.</p>
              <ul className="plain-checks">
                <li>Correct your information, or ask for it to be deleted</li>
                <li>No photo, age, gender or address in matching</li>
                <li>No automatic rejection, and no percentage scores</li>
              </ul>
              <Link className="button button-ghost" href="/trust">Read about trust and privacy</Link>
            </div>
            <figure className="desk-preview" aria-label="Example of a candidate’s own page">
              <div className="desk-bar"><strong>Your permissions</strong><span>Illustrative example</span></div>
              <ul>
                <li><span><strong>Example Labs</strong>Backend engineer</span><i className="switch is-on"><b /></i></li>
                <li><span><strong>Sample Systems</strong>Platform engineer</span><i className="switch"><b /></i></li>
                <li><span><strong>Use of my profile</strong>Needed for any review</span><i className="switch is-on"><b /></i></li>
              </ul>
              <p>One employer can see your name.</p>
            </figure>
          </div>
        </section>

        <section className="section wrap faq-layout" aria-labelledby="faq-heading">
          <SectionHead id="faq-heading" title="Questions people ask first"><Link className="text-link" href="/contact">Ask us something else</Link></SectionHead>
          <div className="faq">
            {questions.map(([question, answer]) => <details key={question}><summary>{question}</summary><p>{answer}</p></details>)}
          </div>
        </section>

        <Closing title="Start with one role" text="Tell us who you are looking for. We will talk through whether a pilot is a good fit." primary={{ label: 'Discuss a Hiring Pilot', href: '/contact#contact-form' }} secondary={{ label: 'I am a candidate', href: '/candidates' }} />
      </main>
    </>
  )
}
