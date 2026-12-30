'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

import { changeReviewerAccess } from '@/server/staff'

const ERRORS: Record<string, string> = {
  NOT_FOUND: 'No account uses this email. Ask the person to sign up first.',
  NOT_VERIFIED: 'This person has not verified their email yet.',
  NOT_ELIGIBLE: 'This account has candidate or employer access, or is already staff. Use a separate work email.',
}

export function AddReviewerForm() {
  const router = useRouter()
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')

  return (
    <form method="post" className="pilot-form" onSubmit={async (event) => {
      event.preventDefault()
      const form = event.currentTarget
      const data = new FormData(form)
      setBusy(true)
      setMessage('')
      try {
        const result = await changeReviewerAccess({ email: data.get('email'), action: 'GRANT' })
        setMessage(result.ok ? 'Reviewer access given. The person must sign in again.' : ERRORS[result.error] ?? 'Could not save. Check the email.')
        if (result.ok) {
          form.reset()
          router.refresh()
        }
      } catch {
        setMessage('Could not save. Please try again.')
      }
      setBusy(false)
    }}>
      <div className="pilot-field"><label htmlFor="reviewer-email">Email of an existing account</label><input id="reviewer-email" name="email" type="email" required maxLength={254} /></div>
      <label className="contact-consent"><input type="checkbox" required /> <span>This person may see candidate profiles and, when assigned, their CVs.</span></label>
      <button className="button button-primary pilot-submit" type="submit" disabled={busy}>Give reviewer access</button>
      {message && <p role="status">{message}</p>}
    </form>
  )
}
