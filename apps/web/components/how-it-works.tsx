'use client'

import { useRef, useState, type KeyboardEvent } from 'react'
import { ArrowRight, Check, UserRound, BriefcaseBusiness } from 'lucide-react'
import { gsap, useGSAP } from '@/lib/gsap'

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
    icon: ArrowRight,
    points: [
      'Helps organize role requirements and candidate profile information.',
      'Surfaces relevant skills, evidence, and areas that may need more context.',
      'Supports consistency; it does not make hiring decisions.',
    ],
  },
  {
    title: 'What humans do',
    icon: UserRound,
    points: [
      'Review evidence, context, and potential gaps.',
      'Confirm quality and candidate consent before sharing a shortlist.',
      'Bring judgment and accountability to decisions; AI does not decide.',
    ],
  },
]

export function HowItWorks() {
  const [activeJourney, setActiveJourney] = useState<JourneyKey>('employer')
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([])
  const stepperRef = useRef<HTMLDivElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const processListRef = useRef<HTMLOListElement>(null)
  const processLineRef = useRef<SVGPathElement>(null)
  const journey = journeys[activeJourney]

  useGSAP(() => {
    const panel = panelRef.current
    const stepper = stepperRef.current
    const processList = processListRef.current
    const processLine = processLineRef.current
    if (!panel || !stepper || !processList || !processLine) return

    const media = gsap.matchMedia()
    media.add(
      {
        desktop: '(min-width: 1024px)',
        mobile: '(max-width: 1023px)',
        reduceMotion: '(prefers-reduced-motion: reduce)',
      },
      (context) => {
        const conditions = context.conditions as { desktop?: boolean; mobile?: boolean; reduceMotion?: boolean }
        const steps = gsap.utils.toArray<HTMLElement>('.process-step', processList)
        const markers = steps.map((step) => step.querySelector<HTMLElement>('.step-index'))
        if (!steps.length || markers.some((marker) => !marker)) return

        const getLineGeometry = () => {
          const listBounds = processList.getBoundingClientRect()
          const svg = processLine.ownerSVGElement
          if (!svg || listBounds.width <= 0 || listBounds.height <= 0) {
            return { length: 0, markerDistances: [] as number[] }
          }

          const points = markers.map((marker) => {
            const bounds = marker!.getBoundingClientRect()
            return {
              x: bounds.left + bounds.width / 2 - listBounds.left,
              y: bounds.top + bounds.height / 2 - listBounds.top,
            }
          })
          svg.setAttribute('viewBox', `0 0 ${listBounds.width} ${listBounds.height}`)
          processLine.setAttribute(
            'd',
            points.map((point, index) => `${index === 0 ? 'M' : 'L'} ${point.x} ${point.y}`).join(' '),
          )

          let distance = 0
          const markerDistances = points.map((point, index) => {
            if (index > 0) {
              const previous = points[index - 1]
              distance += Math.hypot(point.x - previous.x, point.y - previous.y)
            }
            return distance
          })

          return { length: processLine.getTotalLength(), markerDistances }
        }

        let lineGeometry = getLineGeometry()
        if (!lineGeometry.length) return
        if (conditions.reduceMotion) return

        const updateReachedMarkers = () => {
          const offset = Number(gsap.getProperty(processLine, 'strokeDashoffset'))
          const drawnLength = lineGeometry.length - offset
          markers.forEach((marker, index) => {
            marker!.classList.toggle('is-reached', drawnLength + 0.5 >= lineGeometry.markerDistances[index])
          })
        }

        const timeline = gsap.timeline({
          scrollTrigger: {
            trigger: stepper,
            start: conditions.desktop ? 'top top+=100' : 'top 80%',
            end: conditions.desktop ? `+=${steps.length * 160}` : 'bottom 80%',
            scrub: 0.6,
            pin: conditions.desktop ? stepper : false,
            pinSpacing: conditions.desktop,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            onRefreshInit: () => {
              lineGeometry = getLineGeometry()
            },
            onRefresh: updateReachedMarkers,
          },
        })

        timeline.fromTo(
          processLine,
          {
            strokeDasharray: () => lineGeometry.length,
            strokeDashoffset: () => lineGeometry.length,
          },
          { strokeDashoffset: 0, duration: 1, ease: 'none' },
          0,
        )
        timeline.eventCallback('onUpdate', updateReachedMarkers)
        updateReachedMarkers()

        return () => {
          markers.forEach((marker) => marker!.classList.remove('is-reached'))
          timeline.scrollTrigger?.kill()
          timeline.kill()
        }
      },
    )

    return () => media.revert()
  }, { scope: stepperRef, dependencies: [activeJourney], revertOnUpdate: true })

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
      <div className="journey-stepper" ref={stepperRef}>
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

        <div aria-labelledby={`journey-tab-${activeJourney}`} className="journey-panel" id="journey-panel" ref={panelRef} role="tabpanel" tabIndex={0}>
          <div className="process-line-wrap">
            <svg aria-hidden="true" className="process-line" focusable="false">
              <path ref={processLineRef} />
            </svg>
            <ol className={`process-list process-list-${activeJourney}`} ref={processListRef}>
              {journey.steps.map(([title, description], index) => (
                <li className="process-step" key={title}>
                  <div className="step-top"><span className="step-index">{String(index + 1).padStart(2, '0')}</span></div>
                  <h3>{title}</h3><p>{description}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>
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
