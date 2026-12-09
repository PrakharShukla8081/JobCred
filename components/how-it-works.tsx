'use client'

import { useRef, useState, type KeyboardEvent } from 'react'
import { ArrowRight, Check, UserRound, BriefcaseBusiness } from 'lucide-react'

const journeys = {
  employer: {
    label: 'Employer',
    steps: [
      ['Requirements intake', 'Share the role, team context, and hiring needs.'],
      ['Role requirements', 'Agree the skills and criteria that matter for this role.'],
      ['Candidate discovery', 'Identify candidate profiles that may be relevant.'],
      ['Evidence review', 'Review skill signals with their supporting context.'],
      ['Human quality review', 'A reviewer checks relevance, clarity, and context.'],
      ['Employer feedback', 'Share feedback to improve the shortlist and process.'],
    ],
  },
  candidate: {
    label: 'Candidate',
    steps: [
      ['Sign up', 'Create an account to begin your candidate journey.'],
      ['Add your profile', 'Describe your experience and the skills you want to show.'],
      ['Choose to be considered', 'Opt in when you’re comfortable being considered.'],
      ['Approve sharing', 'Review and approve sharing before your profile is sent.'],
    ],
  },
} as const

type JourneyKey = keyof typeof journeys

const responsibilities = [
  {
    title: 'What AI does',
    icon: ArrowRight,
    points: [
      'Helps organize role requirements and profile information.',
      'Surfaces relevant skills and evidence for people to review.',
      'Supports consistency; it does not make hiring decisions.',
    ],
  },
  {
    title: 'What humans do',
    icon: UserRound,
    points: [
      'Review evidence, context, and potential gaps.',
      'Bring judgment and accountability to the process.',
      'Make decisions and provide feedback—not AI alone.',
    ],
  },
]

export function HowItWorks() {
  const [activeJourney, setActiveJourney] = useState<JourneyKey>('employer')
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([])
  const journey = journeys[activeJourney]

  function handleTabKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    let nextIndex = index
    if (event.key === 'ArrowRight') nextIndex = (index + 1) % 2
    else if (event.key === 'ArrowLeft') nextIndex = (index + 1) % 2
    else if (event.key === 'Home') nextIndex = 0
    else if (event.key === 'End') nextIndex = 1
    else return

    event.preventDefault()
    const nextJourney = nextIndex === 0 ? 'employer' : 'candidate'
    setActiveJourney(nextJourney)
    tabRefs.current[nextIndex]?.focus()
  }

  return (
    <>
      <div className="journey-tabs" role="tablist" aria-label="Choose a journey">
        {(Object.keys(journeys) as JourneyKey[]).map((key, index) => {
          const Icon = key === 'employer' ? BriefcaseBusiness : UserRound
          const selected = activeJourney === key
          return (
            <button
              aria-controls="journey-panel"
              aria-selected={selected}
              className={`journey-tab${selected ? ' is-active' : ''}`}
              id={`journey-tab-${key}`}
              key={key}
              onClick={() => setActiveJourney(key)}
              onKeyDown={(event) => handleTabKeyDown(event, index)}
              ref={(element) => { tabRefs.current[index] = element }}
              role="tab"
              tabIndex={selected ? 0 : -1}
              type="button"
            >
              <Icon aria-hidden="true" />{journeys[key].label}
            </button>
          )
        })}
      </div>

      <div aria-labelledby={`journey-tab-${activeJourney}`} className="journey-panel" id="journey-panel" role="tabpanel" tabIndex={0}>
        <ol className={`process-list process-list-${activeJourney}`}>
          {journey.steps.map(([title, description], index) => (
            <li className="process-step" key={title}>
              <div className="step-top"><span className="step-index">{String(index + 1).padStart(2, '0')}</span><span className="step-connector" /></div>
              <h3>{title}</h3><p>{description}</p>
            </li>
          ))}
        </ol>
      </div>

      <div className="responsibility-grid" aria-label="How AI and people contribute">
        {responsibilities.map((item) => {
          const Icon = item.icon
          return (
            <article className="responsibility-card" key={item.title}>
              <div className="responsibility-heading"><span className="responsibility-icon"><Icon aria-hidden="true" /></span><h3>{item.title}</h3></div>
              <ul>{item.points.map((point) => <li key={point}><Check aria-hidden="true" />{point}</li>)}</ul>
            </article>
          )
        })}
      </div>
    </>
  )
}
