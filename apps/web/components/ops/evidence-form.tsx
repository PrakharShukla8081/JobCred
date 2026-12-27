'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

import { setEvidenceStatus } from '@/server/evidence'

export function EvidenceForm({ roleId, candidateId, skills }: { roleId: string; candidateId: string; skills: { id: string; name: string }[] }) {
  const router = useRouter()
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')

  return (
    <form className="pilot-form" onSubmit={async (event) => {
      event.preventDefault()
      const form = event.currentTarget
      const data = new FormData(form)
      setBusy(true)
      setMessage('')
      try {
        const result = await setEvidenceStatus({ roleId, candidateId, skillId: data.get('skillId'), status: data.get('status'), note: data.get('note') })
        if (result.ok) {
          form.reset()
          router.refresh()
        }
        setMessage(result.ok ? 'Evidence status saved.' : 'Could not save. Reload and try again.')
      } catch {
        setMessage('Could not save. Please try again.')
      }
      setBusy(false)
    }}>
      <h3>Evidence check</h3>
      <p><a className="text-link" href={`/api/ops/cv?roleId=${encodeURIComponent(roleId)}&candidateId=${encodeURIComponent(candidateId)}`}>Download CV (logged; may show personal details)</a></p>
      <div className="pilot-field"><label htmlFor="skillId">Skill</label><select id="skillId" name="skillId">{skills.map((skill) => <option key={skill.id} value={skill.id}>{skill.name}</option>)}</select></div>
      <div className="pilot-field">
        <label htmlFor="status">New status</label>
        <select id="status" name="status">
          <option value="DOCUMENT_SUPPORTED">Document-supported</option>
          <option value="NEEDS_CORRECTION">Needs correction</option>
          <option value="SELF_REPORTED">Self-reported</option>
        </select>
      </div>
      <div className="pilot-field"><label htmlFor="note">What did you check?</label><textarea id="note" name="note" rows={2} maxLength={500} required /></div>
      <button className="button button-primary pilot-submit" type="submit" disabled={busy}>Save status</button>
      {message && <p role="status">{message}</p>}
    </form>
  )
}
