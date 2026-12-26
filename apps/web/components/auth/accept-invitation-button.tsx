'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { acceptOrganizationInvitation } from '@/server/organizations/operations'

export function AcceptInvitationButton({ invitationId }: { invitationId: string }) {
  const router = useRouter()
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle')
  const [message, setMessage] = useState('')

  const accept = async () => {
    setStatus('loading')
    setMessage('')
    const result = await acceptOrganizationInvitation({ invitationId })

    if (!result.ok) {
      setStatus('error')
      setMessage('This invitation is unavailable, invalid, expired, or already used.')
      return
    }

    setStatus('success')
    setMessage('Invitation accepted.')
  }

  if (status === 'success') {
    return (
      <div>
        <p className="pilot-form-message pilot-form-message-success" role="status" aria-live="polite">{message}</p>
        <button className="button button-primary pilot-submit" type="button" onClick={() => router.push('/account')}>Continue</button>
      </div>
    )
  }

  return (
    <div>
      {status === 'error' && <p className="pilot-form-message pilot-form-message-error" role="alert">{message}</p>}
      <button className="button button-primary pilot-submit" type="button" onClick={accept} disabled={status === 'loading'}>{status === 'loading' ? 'Accepting…' : 'Accept invitation'}</button>
    </div>
  )
}
