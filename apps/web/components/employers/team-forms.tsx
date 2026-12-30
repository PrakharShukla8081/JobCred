'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

import { cancelTeamInvitation, inviteTeamMember, removeTeamMember } from '@/server/organizations/operations'

const ERRORS: Record<string, string> = {
  ALREADY_MEMBER: 'This person is already in your team.',
  INVITATION_LIMIT: 'You have reached the limit of 20 invitations a day. Try again tomorrow.',
}

export function InviteMemberForm() {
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
        const result = await inviteTeamMember({ email: data.get('email'), role: data.get('role') })
        setMessage(!result.ok ? ERRORS[result.error] ?? 'Could not send. Check the email and try again.' : result.value.emailSent ? 'Invitation sent. The link works for 48 hours.' : 'Invitation created, but the email could not be sent. Cancel it and try again.')
        if (result.ok) {
          form.reset()
          router.refresh()
        }
      } catch {
        setMessage('Could not send. Please try again.')
      }
      setBusy(false)
    }}>
      <div className="pilot-form-grid">
        <div className="pilot-field"><label htmlFor="invite-email">Work email</label><input id="invite-email" name="email" type="email" required maxLength={254} /></div>
        <div className="pilot-field"><label htmlFor="invite-role">Access</label><select id="invite-role" name="role"><option value="member">Member</option><option value="admin">Admin</option></select></div>
      </div>
      <button className="button button-primary pilot-submit" type="submit" disabled={busy}>{busy ? 'Sending…' : 'Send invitation'}</button>
      {message && <p role="status">{message}</p>}
    </form>
  )
}

// Both actions take access away, so they need a second click.
export function TeamAction({ kind, id, label }: { kind: 'remove' | 'cancel'; id: string; label: string }) {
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
      const result = kind === 'remove' ? await removeTeamMember({ id }) : await cancelTeamInvitation({ id })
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
      {step === 'confirm' && <button className="button button-small button-text" type="button" onClick={() => setStep('idle')}>Keep</button>}
      {error && <span role="alert">{error}</span>}
    </>
  )
}
