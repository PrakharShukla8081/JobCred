'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

import { addEmployerFeedback } from '@/server/feedback'
import { FEEDBACK_STAGES } from '@/server/feedback-policy'

export function FeedbackForm({ roleId, candidateId }: { roleId: string; candidateId: string }) {
  const router = useRouter()
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')

  const save = async (data: FormData) => {
    setBusy(true)
    setMessage('')
    try {
      const result = await addEmployerFeedback({ roleId, candidateId, stage: data.get('stage'), comment: data.get('comment') })
      setMessage(result.ok ? 'Feedback saved.' : 'Could not save. Reload and try again.')
      if (result.ok) router.refresh()
    } catch {
      setMessage('Could not save. Please try again.')
    }
    setBusy(false)
  }

  return (
    <form className="pilot-form report-screen-only" action={save}>
      <div className="pilot-field">
        <label htmlFor={`stage-${candidateId}`}>Stage</label>
        <select id={`stage-${candidateId}`} name="stage" required defaultValue="">
          <option value="" disabled>Choose a stage</option>
          {Object.entries(FEEDBACK_STAGES).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </select>
      </div>
      <div className="pilot-field">
        <label htmlFor={`comment-${candidateId}`}>Comment (optional, shared with JobCred)</label>
        <textarea id={`comment-${candidateId}`} name="comment" rows={3} maxLength={1000} />
      </div>
      <button className="button button-primary pilot-submit" type="submit" disabled={busy}>Save feedback</button>
      {message && <p role="status">{message}</p>}
    </form>
  )
}
