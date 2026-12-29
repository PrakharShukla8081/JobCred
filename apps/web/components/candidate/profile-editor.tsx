'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

import { EvidenceMark } from '@/components/site/art'
import { addMySkill, removeMySkill, saveMyProfile } from '@/server/candidates'
import { EVIDENCE_LABELS } from '@/server/candidates-policy'

type Profile = { headline: string; experience: string; education: string; projects: string }
type Skill = { id: string; name: string; evidenceStatus: string }

export function ProfileEditor({ profile, skills }: { profile: Profile; skills: Skill[] }) {
  const router = useRouter()
  const [form, setForm] = useState(profile)
  const [skill, setSkill] = useState('')
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')

  const run = async (action: () => Promise<{ ok: boolean; error?: string }>, done: string) => {
    setBusy(true)
    setMessage('')
    try {
      const result = await action()
      setMessage(result.ok ? done : result.error === 'DUPLICATE' ? 'That skill is already added.' : 'Could not save. Check your entries.')
      if (result.ok) {
        setSkill('')
        router.refresh()
      }
    } catch {
      setMessage('Could not save. Please try again.')
    }
    setBusy(false)
  }

  const split = (value: string) => value.split('\n').map((line) => line.trim()).filter(Boolean)

  return (
    <>
    <div className="panel"><div className="pilot-form">
      <h2>About you</h2>
      {(['headline', 'experience', 'education', 'projects'] as const).map((key) => (
        <div className="pilot-field" key={key}>
          <label htmlFor={key}>{key[0].toUpperCase() + key.slice(1)}{key !== 'headline' && ' (one per line)'}</label>
          {key === 'headline'
            ? <input id={key} maxLength={160} value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} />
            : <textarea id={key} rows={3} value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} />}
        </div>
      ))}
      <button className="button button-primary pilot-submit" type="button" disabled={busy} onClick={() => run(() => saveMyProfile({
        headline: form.headline,
        experience: split(form.experience),
        education: split(form.education),
        projects: split(form.projects),
      }), 'Profile saved.')}>Save profile</button>
      {message && <p className="pilot-form-message pilot-form-message-success" role="status">{message}</p>}
    </div></div>

    <div className="panel" id="skills"><div className="pilot-form">
      <h2>Skills</h2>
      {skills.length === 0 && <p>Nothing listed yet. Add the skills you would want to be asked about.</p>}
      <ul className="skill-list">
        {skills.map((item) => (
          <li key={item.id}>
            <EvidenceMark kind={item.evidenceStatus === 'DOCUMENT_SUPPORTED' ? 'document' : item.evidenceStatus === 'ASSESSED' ? 'assessed' : 'self'} />
            <strong>{item.name}</strong><span>{EVIDENCE_LABELS[item.evidenceStatus] ?? 'Self-reported'}</span>
            <button type="button" disabled={busy} aria-label={`Remove ${item.name}`} onClick={() => run(() => removeMySkill({ skillId: item.id }), 'Skill removed.')}>Remove</button>
          </li>
        ))}
      </ul>
      <div className="pilot-field">
        <label htmlFor="new-skill">Add a skill</label>
        <input id="new-skill" maxLength={160} value={skill} onChange={(e) => setSkill(e.target.value)} />
      </div>
      <button className="button button-primary pilot-submit" type="button" disabled={busy || !skill.trim()} onClick={() => run(() => addMySkill({ name: skill }), 'Skill added.')}>Add skill</button>
    </div></div>
    </>
  )
}
