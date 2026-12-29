'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import type { RoleRubricSkill } from '@jobcred/shared'

import { statusLabel } from '@/lib/status'
import { approveRubric, proposeRubric, saveRubricDraft } from '@/server/roles/rubric'

type Version = { id: string; version: number; status: string; skills: RoleRubricSkill[] }

export function RubricEditor({ roleId, editable, versions }: { roleId: string; editable: boolean; versions: Version[] }) {
  const router = useRouter()
  const latest = versions[0]
  const [skills, setSkills] = useState<RoleRubricSkill[]>(latest?.skills ?? [])
  const [dirty, setDirty] = useState(false)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')

  const change = (index: number, patch: Partial<RoleRubricSkill>) => {
    setSkills(skills.map((skill, i) => (i === index ? { ...skill, ...patch } : skill)))
    setDirty(true)
  }

  const run = async (action: () => Promise<{ ok: boolean; error?: string }>, done: string) => {
    setBusy(true)
    setMessage('')
    try {
      const result = await action()
      setMessage(result.ok ? done : `Could not complete (${result.error}).`)
      if (result.ok) {
        setDirty(false)
        router.refresh()
      }
    } catch {
      setMessage('Could not complete. Please try again.')
    }
    setBusy(false)
  }

  return (
    <section className="admin-empty-card" aria-labelledby="rubric-heading">
      <h2 id="rubric-heading">Skill rubric {latest ? `version ${latest.version}: ${statusLabel(latest.status)}` : ''}</h2>
      {!editable && <p>The rubric can be edited when the role is in review or approved.</p>}
      {editable && !latest && skills.length === 0 && (
        <button className="button button-primary" type="button" disabled={busy} onClick={() => run(() => proposeRubric({ roleId }), 'Proposal created.')}>Propose skills (mock AI)</button>
      )}
      <fieldset className="rubric-fields" disabled={!editable || busy}>
        {skills.map((skill, index) => (
          <div className="pilot-field rubric-row" key={index}>
            <input aria-label="Skill name" value={skill.name} maxLength={160} onChange={(e) => change(index, { name: e.target.value })} />
            <select aria-label="Skill type" value={skill.type} onChange={(e) => change(index, { type: e.target.value as RoleRubricSkill['type'] })}>
              <option value="must">Must have</option>
              <option value="preferred">Preferred</option>
              <option value="transferable">Transferable</option>
            </select>
            <input aria-label="Level" placeholder="Level" value={skill.level ?? ''} maxLength={80} onChange={(e) => change(index, { level: e.target.value || undefined })} />
            <select aria-label="Importance, 1 to 5" value={skill.importance ?? ''} onChange={(e) => change(index, { importance: Number(e.target.value) || undefined })}>
              <option value="">Importance</option>
              {[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{n}</option>)}
            </select>
            <textarea aria-label="Rationale" placeholder="Rationale" rows={2} maxLength={1000} value={skill.rationale ?? ''} onChange={(e) => change(index, { rationale: e.target.value || undefined })} />
            <small>{statusLabel(skill.source)}</small>
            <button className="button button-small button-text" type="button" onClick={() => { setSkills(skills.filter((_, i) => i !== index)); setDirty(true) }}>Remove skill</button>
          </div>
        ))}
        {editable && (
          <div className="row-actions">
            <button className="button button-outline" type="button" onClick={() => { setSkills([...skills, { name: '', type: 'must', source: 'MANUAL' }]); setDirty(true) }}>Add skill</button>
            <button className="button button-primary" type="button" disabled={!dirty} onClick={() => run(() => saveRubricDraft({ roleId, skills }), 'Draft saved.')}>Save draft</button>
            <button className="button button-primary" type="button" disabled={dirty || latest?.status !== 'DRAFT'} onClick={() => run(() => approveRubric({ roleId, rubricId: latest?.id }), 'Rubric approved.')}>Approve rubric</button>
          </div>
        )}
      </fieldset>
      {message && <p role="status">{message}</p>}
    </section>
  )
}
