'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

import { statusLabel } from '@/lib/status'
import { transitionOpsRoleStatus } from '@/server/roles/ops'

export function RoleStatusForm({ roleId, nextStatuses }: { roleId: string; nextStatuses: readonly string[] }) {
  const router = useRouter()
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle')
  const [message, setMessage] = useState('')

  const submit = async (formData: FormData) => {
    setStatus('loading')
    setMessage('')
    const result = await transitionOpsRoleStatus({
      roleId,
      nextStatus: String(formData.get('nextStatus') ?? ''),
      note: String(formData.get('note') ?? ''),
    })

    if (!result.ok) {
      setStatus('error')
      setMessage(result.error === 'INVALID_TRANSITION' ? 'That status change is not allowed.' : 'We could not update the role status.')
      return
    }

    setStatus('success')
    setMessage(`Status changed to ${statusLabel(result.value.nextStatus)}.`)
    router.refresh()
  }

  if (nextStatuses.length === 0) {
    return <p className="pilot-form-message pilot-form-message-error" role="status">This role has no valid next status.</p>
  }

  return (
    <form className="pilot-form" action={submit}>
      {status === 'error' && <p className="pilot-form-message pilot-form-message-error" role="alert">{message}</p>}
      {status === 'success' && <p className="pilot-form-message pilot-form-message-success" role="status" aria-live="polite">{message}</p>}
      <div className="pilot-field"><label htmlFor="next-status">Next status</label><select id="next-status" name="nextStatus" required>{nextStatuses.map((item) => <option key={item} value={item}>{statusLabel(item)}</option>)}</select></div>
      <div className="pilot-field"><label htmlFor="status-note">Note <span className="pilot-optional">Optional</span></label><textarea id="status-note" name="note" rows={3} maxLength={500} /></div>
      <button className="button button-primary pilot-submit" type="submit" disabled={status === 'loading'}>{status === 'loading' ? 'Updating…' : 'Update status'}</button>
    </form>
  )
}
