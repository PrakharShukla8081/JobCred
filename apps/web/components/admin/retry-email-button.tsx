'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

import { retryNotification } from '@/server/notifications/actions'

const RESULTS = { SENT: 'Sent.', FAILED: 'It failed again.', OUTDATED: 'Not sent: it no longer applies to this person.' }

export function RetryEmailButton({ id }: { id: string }) {
  const router = useRouter()
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')

  return (
    <div className="row-actions">
      <button className="button button-small button-outline" type="button" disabled={busy} onClick={async () => {
        setBusy(true)
        setMessage('')
        try {
          const result = await retryNotification({ id })
          setMessage(result.ok ? RESULTS[result.result] : 'It is already being sent. Reload in a moment.')
          if (result.ok && result.result !== 'FAILED') router.refresh()
        } catch {
          setMessage('Could not send. Please try again.')
        }
        setBusy(false)
      }}>Send again</button>
      {message && <span role="status">{message}</span>}
    </div>
  )
}
