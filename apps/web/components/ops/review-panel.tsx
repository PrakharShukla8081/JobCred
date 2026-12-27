'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

import { assignReviewer, submitReview } from '@/server/review'

type Props = { roleId: string; candidateId: string; skills: string[]; assignOptions: { id: string; name: string }[] }

export function ReviewPanel({ roleId, candidateId, skills, assignOptions }: Props) {
  const router = useRouter()
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')

  const run = async (action: () => Promise<{ ok: boolean }>, done: string) => {
    setBusy(true)
    setMessage('')
    try {
      const result = await action()
      setMessage(result.ok ? done : 'Could not save. Fill every field, then reload and try again.')
      if (result.ok) router.refresh()
    } catch {
      setMessage('Could not save. Please try again.')
    }
    setBusy(false)
  }

  return (
    <>
      {assignOptions.length > 0 && (
        <form className="pilot-form" action={(data) => run(() => assignReviewer({ roleId, candidateId, reviewerUserId: data.get('reviewer') }), 'Reviewer assigned.')}>
          <div className="pilot-field">
            <label htmlFor="reviewer">Assign reviewer</label>
            <select id="reviewer" name="reviewer">{assignOptions.map((member) => <option key={member.id} value={member.id}>{member.name}</option>)}</select>
          </div>
          <button className="button button-primary pilot-submit" type="submit" disabled={busy}>Assign</button>
        </form>
      )}
      {skills.length > 0 && (
        // onSubmit keeps the typed values if saving fails.
        <form className="pilot-form" onSubmit={(event) => {
          event.preventDefault()
          const data = new FormData(event.currentTarget)
          run(() => submitReview({
            roleId,
            candidateId,
            ratings: skills.map((skill, index) => ({ skill, rating: Number(data.get(`rating-${index}`)), note: data.get(`note-${index}`) })),
            summary: data.get('summary'),
          }), 'Review saved.')
        }}>
          {skills.map((skill, index) => (
            <fieldset key={skill}>
              <legend>{skill}</legend>
              <div className="pilot-field">
                <label htmlFor={`rating-${index}`}>Rating (1 low, 5 high; internal only)</label>
                <select id={`rating-${index}`} name={`rating-${index}`} required defaultValue="">
                  <option value="" disabled>Choose</option>
                  {[1, 2, 3, 4, 5].map((value) => <option key={value} value={value}>{value}</option>)}
                </select>
              </div>
              <div className="pilot-field">
                <label htmlFor={`note-${index}`}>Reason or evidence seen</label>
                <textarea id={`note-${index}`} name={`note-${index}`} rows={2} maxLength={500} required />
              </div>
            </fieldset>
          ))}
          <div className="pilot-field">
            <label htmlFor="summary">Reviewer summary</label>
            <textarea id="summary" name="summary" rows={4} maxLength={2000} required />
          </div>
          <button className="button button-primary pilot-submit" type="submit" disabled={busy}>Submit review</button>
        </form>
      )}
      {message && <p role="status">{message}</p>}
    </>
  )
}
