'use client'

import { useRef, useState } from 'react'
import type { KeyboardEvent } from 'react'
import { EvidenceStatusLabels, MatchBandLabels } from '@jobcred/shared'
import type { EvidenceStatus, MatchBand } from '@jobcred/shared'
import { LayoutGroup, motion, useReducedMotion } from 'motion/react'
import { RevealHeading } from '@/components/motion/reveal-heading'

type ExampleEvidence = Exclude<EvidenceStatus, 'NEEDS_CORRECTION'>
type RoleId = 'backend' | 'analyst' | 'designer'

type ExampleCandidate = {
  id: string
  name: string
  band: MatchBand
  matchedSkills: { name: string; evidence: ExampleEvidence }[]
  gap: string
}

type RoleExample = {
  label: string
  mustHave: string[]
  niceToHave: string[]
  candidates: ExampleCandidate[]
}

const roleOrder: RoleId[] = ['backend', 'analyst', 'designer']
const bandOrder: MatchBand[] = ['STRONG', 'PARTIAL', 'INSUFFICIENT_EVIDENCE']

const roleExamples: Record<RoleId, RoleExample> = {
  backend: {
    label: 'Backend Developer',
    mustHave: ['Node.js', 'TypeScript', 'API design'],
    niceToHave: ['PostgreSQL', 'CI/CD'],
    candidates: [
      {
        id: 'candidate-a',
        name: 'Candidate A',
        band: 'STRONG',
        matchedSkills: [
          { name: 'Node.js', evidence: 'DOCUMENT_SUPPORTED' },
          { name: 'TypeScript', evidence: 'ASSESSED' },
          { name: 'API design', evidence: 'DOCUMENT_SUPPORTED' },
        ],
        gap: 'PostgreSQL',
      },
      {
        id: 'candidate-b',
        name: 'Candidate B',
        band: 'PARTIAL',
        matchedSkills: [
          { name: 'Node.js', evidence: 'SELF_REPORTED' },
          { name: 'API design', evidence: 'DOCUMENT_SUPPORTED' },
        ],
        gap: 'Automated testing',
      },
      {
        id: 'candidate-c',
        name: 'Candidate C',
        band: 'INSUFFICIENT_EVIDENCE',
        matchedSkills: [{ name: 'Express', evidence: 'SELF_REPORTED' }],
        gap: 'Production API design',
      },
    ],
  },
  analyst: {
    label: 'Data Analyst',
    mustHave: ['SQL', 'Data visualization', 'Statistical analysis'],
    niceToHave: ['Python', 'Data storytelling'],
    candidates: [
      {
        id: 'candidate-a',
        name: 'Candidate A',
        band: 'PARTIAL',
        matchedSkills: [
          { name: 'SQL', evidence: 'DOCUMENT_SUPPORTED' },
          { name: 'Python', evidence: 'SELF_REPORTED' },
        ],
        gap: 'Statistical analysis',
      },
      {
        id: 'candidate-b',
        name: 'Candidate B',
        band: 'STRONG',
        matchedSkills: [
          { name: 'SQL', evidence: 'ASSESSED' },
          { name: 'Data visualization', evidence: 'DOCUMENT_SUPPORTED' },
          { name: 'Statistical analysis', evidence: 'ASSESSED' },
        ],
        gap: 'Data storytelling',
      },
      {
        id: 'candidate-c',
        name: 'Candidate C',
        band: 'INSUFFICIENT_EVIDENCE',
        matchedSkills: [{ name: 'Spreadsheet modeling', evidence: 'SELF_REPORTED' }],
        gap: 'SQL proficiency',
      },
    ],
  },
  designer: {
    label: 'Product Designer',
    mustHave: ['User research', 'Interaction design', 'Prototyping'],
    niceToHave: ['Accessibility', 'Design systems'],
    candidates: [
      {
        id: 'candidate-a',
        name: 'Candidate A',
        band: 'STRONG',
        matchedSkills: [
          { name: 'User research', evidence: 'DOCUMENT_SUPPORTED' },
          { name: 'Interaction design', evidence: 'DOCUMENT_SUPPORTED' },
          { name: 'Prototyping', evidence: 'ASSESSED' },
        ],
        gap: 'Accessibility',
      },
      {
        id: 'candidate-b',
        name: 'Candidate B',
        band: 'PARTIAL',
        matchedSkills: [
          { name: 'Interaction design', evidence: 'DOCUMENT_SUPPORTED' },
          { name: 'Design systems', evidence: 'SELF_REPORTED' },
        ],
        gap: 'Research synthesis',
      },
      {
        id: 'candidate-c',
        name: 'Candidate C',
        band: 'INSUFFICIENT_EVIDENCE',
        matchedSkills: [{ name: 'Wireframing', evidence: 'SELF_REPORTED' }],
        gap: 'Accessibility practice',
      },
    ],
  },
}

export function ShortlistDemo() {
  const [activeRole, setActiveRole] = useState<RoleId>('backend')
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([])
  const reduceMotion = useReducedMotion()
  const example = roleExamples[activeRole]

  function handleTabKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    let nextIndex: number

    switch (event.key) {
      case 'ArrowRight':
        nextIndex = (index + 1) % roleOrder.length
        break
      case 'ArrowLeft':
        nextIndex = (index + roleOrder.length - 1) % roleOrder.length
        break
      case 'Home':
        nextIndex = 0
        break
      case 'End':
        nextIndex = roleOrder.length - 1
        break
      default:
        return
    }

    event.preventDefault()
    setActiveRole(roleOrder[nextIndex])
    tabRefs.current[nextIndex]?.focus()
  }

  return (
    <section className="shortlist-demo-section employer-band" aria-labelledby="shortlist-demo-heading">
      <div className="employer-shell">
        <div className="shortlist-demo-heading">
          <span className="eyebrow"><span className="eyebrow-dot" />Interactive example</span>
          <RevealHeading as="h2" id="shortlist-demo-heading">See how a shortlist comes together.</RevealHeading>
        </div>

        <div className="shortlist-demo-tabs" role="tablist" aria-label="Example roles">
          {roleOrder.map((roleId, index) => {
            const selected = activeRole === roleId
            return (
              <button
                aria-controls="shortlist-demo-panel"
                aria-selected={selected}
                className={`shortlist-demo-tab${selected ? ' is-active' : ''}`}
                id={`shortlist-demo-tab-${roleId}`}
                key={roleId}
                onClick={() => setActiveRole(roleId)}
                onKeyDown={(event) => handleTabKeyDown(event, index)}
                ref={(element) => { tabRefs.current[index] = element }}
                role="tab"
                tabIndex={selected ? 0 : -1}
                type="button"
              >
                {roleExamples[roleId].label}
              </button>
            )
          })}
        </div>

        <div
          aria-labelledby={`shortlist-demo-tab-${activeRole}`}
          className="shortlist-demo-panel"
          id="shortlist-demo-panel"
          role="tabpanel"
          tabIndex={0}
        >
          <div className="shortlist-demo-criteria">
            <div className="shortlist-demo-criteria-group">
              <h3>Must-have</h3>
              <ul>{example.mustHave.map((criterion) => <li key={criterion}>{criterion}</li>)}</ul>
            </div>
            <div className="shortlist-demo-criteria-group">
              <h3>Nice-to-have</h3>
              <ul>{example.niceToHave.map((criterion) => <li key={criterion}>{criterion}</li>)}</ul>
            </div>
          </div>

          <LayoutGroup id="shortlist-demo-candidates">
            <div className="shortlist-demo-columns">
              {bandOrder.map((band) => (
                <section className="shortlist-demo-column" key={band} aria-label={MatchBandLabels[band]}>
                  <h3>{MatchBandLabels[band]}</h3>
                  {example.candidates.filter((candidate) => candidate.band === band).map((candidate) => (
                    <motion.article
                      className="shortlist-demo-candidate"
                      key={candidate.id}
                      layout={!reduceMotion}
                      layoutId={reduceMotion ? undefined : candidate.id}
                      transition={reduceMotion ? { duration: 0 } : { layout: { type: 'spring', stiffness: 280, damping: 28 } }}
                    >
                      <h4>{candidate.name}</h4>
                      <div className="shortlist-demo-matched">
                        <span className="shortlist-demo-label">Matched skills</span>
                        <ul>
                          {candidate.matchedSkills.map((skill) => (
                            <li key={skill.name}>
                              <span>{skill.name}</span>
                              <span className="shortlist-demo-evidence">{EvidenceStatusLabels[skill.evidence]}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                      <p className="shortlist-demo-gap"><span>Needs evidence</span>{candidate.gap}</p>
                    </motion.article>
                  ))}
                </section>
              ))}
            </div>
          </LayoutGroup>
        </div>

        <div className="shortlist-demo-notes">
          <p>Illustrative example. Not real candidates.</p>
          <p>AI assists, a human reviewer decides.</p>
        </div>
      </div>
    </section>
  )
}
