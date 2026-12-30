'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

import { assignReviewer, submitReview } from '@/server/review'

function useRun() {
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
  return { busy, message, run }
}

type Target = { roleId: string; candidateId: string }

export function AssignReviewerForm({ roleId, candidateId, assignOptions }: Target & { assignOptions: { id: string; name: string }[] }) {
  const { busy, message, run } = useRun()
  return (
    <form className="pilot-form" action={(data) => run(() => assignReviewer({ roleId, candidateId, reviewerUserId: data.get('reviewer') }), 'Reviewer assigned.')}>
      <div className="pilot-field">
        <label htmlFor="reviewer">Assign reviewer</label>
        <select id="reviewer" name="reviewer">{assignOptions.map((member) => <option key={member.id} value={member.id}>{member.name}</option>)}</select>
      </div>
      <button className="button button-small button-primary" type="submit" disabled={busy}>Assign</button>
      {message && <p role="status">{message}</p>}
    </form>
  )
}

export function ReviewForm({ roleId, candidateId, skills }: Target & { skills: string[] }) {
  const { busy, message, run } = useRun()
  return (
    // onSubmit keeps the typed values if saving fails.
    <form method="post" className="review-form" onSubmit={(event) => {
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
        <fieldset className="review-row" key={skill}>
          <legend>{skill}</legend>
          <div className="rating-input">
            {[1, 2, 3, 4, 5].map((value) => (
              <label key={value}><input type="radio" id={`rating-${index}-${value}`} name={`rating-${index}`} value={value} required /><span aria-hidden="true">{value}</span><span className="visually-hidden">{value} out of 5</span></label>
            ))}
          </div>
          <div className="pilot-field">
            <label className="visually-hidden" htmlFor={`note-${index}`}>Reason or evidence seen for {skill}</label>
            <textarea id={`note-${index}`} name={`note-${index}`} rows={1} maxLength={500} placeholder="Reason or evidence seen" required />
          </div>
        </fieldset>
      ))}
      <div className="pilot-field">
        <label htmlFor="summary">Reviewer summary <span className="pilot-optional">The employer reads this</span></label>
        <textarea id="summary" name="summary" rows={3} maxLength={2000} required />
      </div>
      <button className="button button-primary pilot-submit" type="submit" disabled={busy}>Submit review</button>
      {message && <p role="status">{message}</p>}
    </form>
  )
}
