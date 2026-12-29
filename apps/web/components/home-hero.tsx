'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'

import { EvidenceMark, type EvidenceKind } from '@/components/site/art'

const STEPS = [
  { label: 'Claimed', text: 'A candidate lists a skill. It is marked as their own claim.' },
  { label: 'Supported', text: 'Work or documents back it up, so the label changes.' },
  { label: 'Reviewed', text: 'A person checks the evidence and writes down why.' },
  { label: 'Shared', text: 'The candidate says yes. Only then does the employer see a name.' },
] as const

const LABELS: Record<EvidenceKind, string> = { self: 'Self-reported', document: 'Document-supported', assessed: 'Assessed' }

const SKILLS: { name: string; at: (step: number) => EvidenceKind }[] = [
  { name: 'Node.js', at: (step) => (step >= 1 ? 'document' : 'self') },
  { name: 'PostgreSQL', at: (step) => (step >= 1 ? 'document' : 'self') },
  { name: 'API design', at: () => 'self' },
]

export function HomeHero() {
  const [step, setStep] = useState(0)
  const [playing, setPlaying] = useState(true)

  // Plays through once, in under five seconds, and stops as soon as someone takes over.
  useEffect(() => {
    if (!playing || step >= STEPS.length - 1) return
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const timer = window.setTimeout(() => setStep(still ? STEPS.length - 1 : step + 1), still ? 0 : 1500)
    return () => window.clearTimeout(timer)
  }, [playing, step])

  const shared = step === 3
  const supported = SKILLS.filter((skill) => skill.at(step) !== 'self').length

  return (
    <section className="hero" aria-labelledby="hero-heading">
      <div className="hero-panel">
        <div className="hero-copy">
          <h1 id="hero-heading">Hire better.<br />Become better.</h1>
          <p>JobCred turns skills into evidence that a person has checked. Employers get a short, explained list. Candidates decide who sees it.</p>
          <div className="hero-actions">
            <Link className="button button-bright" href="/contact#contact-form">Discuss a Hiring Pilot</Link>
            <Link className="button button-ghost" href="/candidates">Explore career development</Link>
          </div>
        </div>

        <figure className="record-stage" data-step={step} aria-label="Example of a candidate record moving from claim to shared">
          <div className="record-back" aria-hidden="true" />
          <div className="record">
            <div className="record-top">
              <span className="record-photo" aria-hidden="true"><i /></span>
              <span className="record-name">
                <strong>{shared ? 'Meera K.' : <><span className="record-mask" aria-hidden="true" /><span className="visually-hidden">Name hidden</span></>}</strong>
                <span>{shared ? 'Shared for this role only' : 'Candidate C-4F2A, name hidden'}</span>
              </span>
            </div>
            <ul className="record-skills">
              {SKILLS.map((skill) => {
                const kind = skill.at(step)
                return <li key={skill.name}><EvidenceMark kind={kind} size={26} /><strong>{skill.name}</strong><span>{LABELS[kind]}</span></li>
              })}
            </ul>
            <div className="record-match">
              <span>Backend engineer</span>
              <strong>{step >= 2 ? 'Partial match' : 'Not reviewed yet'}</strong>
            </div>
            <div className="record-count">
              <span aria-hidden="true">{SKILLS.map((skill) => <i key={skill.name} className={skill.at(step) !== 'self' ? 'is-on' : undefined} />)}</span>
              {supported} of {SKILLS.length} skills supported
            </div>
          </div>
          <blockquote className="record-note">
            <p>Strong service work. Ask about API versioning in the interview.</p>
            <footer>Reviewer’s note</footer>
          </blockquote>
          <div className="record-consent">
            <span className="record-switch" aria-hidden="true"><i /></span>
            <span>Share with this employer</span>
          </div>
          <figcaption>Illustrative example</figcaption>
        </figure>

        <ol className="hero-steps">
          {STEPS.map((item, index) => (
            <li key={item.label} className={index <= step ? 'is-done' : undefined}>
              <button type="button" aria-current={index === step ? 'step' : undefined} onClick={() => { setPlaying(false); setStep(index) }}>
                <strong>{item.label}</strong>
                <span>{item.text}</span>
              </button>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
