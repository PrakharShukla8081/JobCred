'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

import { resendOwnerInvite, setOrganizationStatus } from '@/server/organizations/operations'
import { changeReviewerAccess } from '@/server/staff'

type Action =
  | { kind: 'organization'; organizationId: string; status: 'ACTIVE' | 'SUSPENDED' }
  | { kind: 'revoke'; email: string }

// These change what other people can open, so they need a second click.
export function ConfirmAction({ action, label }: { action: Action; label: string }) {
  const router = useRouter()
  const [step, setStep] = useState<'idle' | 'confirm' | 'busy'>('idle')
  const [error, setError] = useState('')

  const click = async () => {
    if (step === 'idle') {
      setStep('confirm')
      return
    }
    setStep('busy')
    setError('')
    try {
      const result = action.kind === 'organization'
        ? await setOrganizationStatus({ organizationId: action.organizationId, status: action.status })
        : await changeReviewerAccess({ email: action.email, action: 'REVOKE' })
      if (result.ok) router.refresh()
      else setError('Could not save. Reload and try again.')
    } catch {
      setError('Could not save. Please try again.')
    }
    setStep('idle')
  }

  return (
    <>
      <button className="button button-small button-outline" type="button" disabled={step === 'busy'} onClick={click}>{step === 'confirm' ? `Confirm: ${label}` : label}</button>
      {step === 'confirm' && <button className="button button-small button-text" type="button" onClick={() => setStep('idle')}>Cancel</button>}
      {error && <span role="alert">{error}</span>}
    </>
  )
}

export function ResendInviteForm({ organizationId, email }: { organizationId: string; email: string }) {
  const router = useRouter()
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')

  return (
    <form method="post" className="pilot-form" onSubmit={async (event) => {
      event.preventDefault()
      const data = new FormData(event.currentTarget)
      setBusy(true)
      setMessage('')
      try {
        const result = await resendOwnerInvite({ organizationId, employerEmail: data.get('employerEmail') })
        setMessage(!result.ok ? 'Could not send. Check the email, then reload and try again.' : result.value.emailSent ? 'New invitation sent. The old link no longer works.' : 'Invitation created, but the email could not be sent.')
        if (result.ok) router.refresh()
      } catch {
        setMessage('Could not send. Please try again.')
      }
      setBusy(false)
    }}>
      <div className="pilot-field"><label htmlFor={`invite-${organizationId}`}>Owner email</label><input id={`invite-${organizationId}`} name="employerEmail" type="email" defaultValue={email} required maxLength={254} /></div>
      <button className="button button-small button-outline" type="submit" disabled={busy}>Send a new invitation</button>
      {message && <p role="status">{message}</p>}
    </form>
  )
}
