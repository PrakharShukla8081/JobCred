'use client'

import { useRef, useState, type KeyboardEvent } from 'react'

const journeys = {
  employer: {
    label: 'Employer',
    steps: [
      ['Requirements intake', 'Share the role, team context, and hiring needs.'],
      ['Candidate discovery', 'Find relevant profiles among candidates who chose to be considered.'],
      ['Evidence review', 'Review skill signals alongside their supporting context.'],
      ['Candidate engagement', 'Confirm interest and share role details with candidates.'],
      ['Human quality review', 'A reviewer checks relevance, clarity, and context.'],
      ['Consented shortlist', 'Share a reviewed shortlist only after candidates approve sharing.'],
      ['Employer feedback', 'Share feedback to improve the shortlist and process.'],
    ],
  },
  candidate: {
    label: 'Candidate',
    steps: [
      ['Sign up', 'Create an account to begin your candidate journey.'],
      ['Add your profile', 'Add your experience after reviewing the data-use notice and giving consent.'],
      ['Choose to be considered', 'Opt in when you’re comfortable being considered for opportunities.'],
      ['Approve sharing', 'Give explicit consent before your details are shared with an employer.'],
      ['Correct or delete data', 'Update your information or request deletion at any time.'],
    ],
  },
} as const

type JourneyKey = keyof typeof journeys

const responsibilities = [
  {
    title: 'What AI does',
    points: [
      'Helps organize role requirements and candidate profile information.',
      'Surfaces relevant skills, evidence, and areas that may need more context.',
      'Supports consistency. It does not make hiring decisions.',
    ],
  },
  {
    title: 'What people do',
    points: [
      'Review evidence, context, and potential gaps.',
      'Confirm quality and candidate consent before sharing a shortlist.',
      'Make every decision, and answer for it.',
    ],
  },
]

export function HowItWorks() {
  const [activeJourney, setActiveJourney] = useState<JourneyKey>('employer')
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([])
  const journey = journeys[activeJourney]
  const keys = Object.keys(journeys) as JourneyKey[]

  function handleTabKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    let nextIndex = index
    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') nextIndex = (index + 1) % 2
    else if (event.key === 'Home') nextIndex = 0
    else if (event.key === 'End') nextIndex = 1
    else return
    event.preventDefault()
    setActiveJourney(keys[nextIndex])
    tabRefs.current[nextIndex]?.focus()
  }

  return (
    <>
      <div className="segmented" role="tablist" aria-label="Choose a journey">
        {keys.map((key, index) => (
          <button
            aria-controls="journey-panel"
            aria-selected={activeJourney === key}
            id={`journey-tab-${key}`}
            key={key}
            onClick={() => setActiveJourney(key)}
            onKeyDown={(event) => handleTabKeyDown(event, index)}
            ref={(element) => { tabRefs.current[index] = element }}
            role="tab"
            tabIndex={activeJourney === key ? 0 : -1}
            type="button"
          >
            {journeys[key].label}
          </button>
        ))}
      </div>

      <div aria-labelledby={`journey-tab-${activeJourney}`} className="journey-panel" id="journey-panel" role="tabpanel" tabIndex={0}>
        <ol className={`journey-steps journey-steps-${activeJourney}`} key={activeJourney}>
          {journey.steps.map(([title, description], index) => (
            <li key={title}><span className="journey-number" aria-hidden="true">{index + 1}</span><h3>{title}</h3><p>{description}</p></li>
          ))}
        </ol>
      </div>

      <div className="duties">
        {responsibilities.map((item) => (
          <article key={item.title}><h3>{item.title}</h3><ul>{item.points.map((point) => <li key={point}>{point}</li>)}</ul></article>
        ))}
      </div>
    </>
  )
}
