'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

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
  const completed = [form.headline, form.experience, form.education, form.projects].filter((value) => value.trim()).length + (skills.length ? 1 : 0)

  return (
    <div className="pilot-form">
      <p>{completed} of 5 profile sections filled.</p>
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

      <h2>Skills</h2>
      <ul>
        {skills.map((item) => (
          <li key={item.id}>
            {item.name} · {EVIDENCE_LABELS[item.evidenceStatus] ?? 'Self-reported'}{' '}
            <button type="button" disabled={busy} onClick={() => run(() => removeMySkill({ skillId: item.id }), 'Skill removed.')}>Remove</button>
          </li>
        ))}
      </ul>
      <div className="pilot-field">
        <label htmlFor="new-skill">Add a skill</label>
        <input id="new-skill" maxLength={160} value={skill} onChange={(e) => setSkill(e.target.value)} />
      </div>
      <button className="button button-primary pilot-submit" type="button" disabled={busy || !skill.trim()} onClick={() => run(() => addMySkill({ name: skill }), 'Skill added.')}>Add skill</button>
      {message && <p role="status">{message}</p>}
    </div>
  )
}
