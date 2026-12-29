'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

import { statusLabel } from '@/lib/status'
import { updateDataRequest } from '@/server/privacy'

export function RequestStatusForm({ requestId, nextStatuses }: { requestId: string; nextStatuses: readonly string[] }) {
  const router = useRouter()
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')

  const submit = async (data: FormData) => {
    setBusy(true)
    setMessage('')
    try {
      const result = await updateDataRequest({ requestId, nextStatus: data.get('nextStatus'), note: data.get('note') })
      if (result.ok) router.refresh()
      else setMessage(result.error === 'INVALID_INPUT' ? 'Add a note to close a request.' : 'Could not update. Reload and try again.')
    } catch {
      setMessage('Could not update. Please try again.')
    }
    setBusy(false)
  }

  return (
    <form className="pilot-form" action={submit}>
      <div className="pilot-field">
        <label htmlFor={`status-${requestId}`}>Next status</label>
        <select id={`status-${requestId}`} name="nextStatus">{nextStatuses.map((status) => <option key={status} value={status}>{statusLabel(status)}</option>)}</select>
      </div>
      <div className="pilot-field">
        <label htmlFor={`note-${requestId}`}>Note (required to close; the candidate can see it)</label>
        <textarea id={`note-${requestId}`} name="note" rows={2} maxLength={1000} />
      </div>
      <button className="button button-primary pilot-submit" type="submit" disabled={busy}>Update</button>
      {message && <p role="alert">{message}</p>}
    </form>
  )
}
