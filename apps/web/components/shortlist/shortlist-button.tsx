'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

import { addToShortlist, approveShortlist, removeFromShortlist, setMySharing } from '@/server/shortlist'

type Action =
  | { kind: 'add'; roleId: string; candidateId: string }
  | { kind: 'remove'; roleId: string; candidateId: string }
  | { kind: 'approve'; roleId: string }
  | { kind: 'sharing'; roleId: string; allow: boolean }

export function ShortlistButton({ action, label }: { action: Action; label: string }) {
  const router = useRouter()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [confirming, setConfirming] = useState(false)

  const click = async () => {
    // Removal withdraws consent, so it needs a second click.
    if (action.kind === 'remove' && !confirming) {
      setConfirming(true)
      return
    }
    setBusy(true)
    setError('')
    try {
      const result = action.kind === 'add' ? await addToShortlist({ roleId: action.roleId, candidateId: action.candidateId })
        : action.kind === 'remove' ? await removeFromShortlist({ roleId: action.roleId, candidateId: action.candidateId })
        : action.kind === 'approve' ? await approveShortlist(action.roleId)
        : await setMySharing({ roleId: action.roleId, allow: action.allow })
      if (result.ok) router.refresh()
      else setError('Could not save. Reload and try again.')
    } catch {
      setError('Could not save. Please try again.')
    }
    setBusy(false)
  }

  return (
    <>
      <button className="button button-primary" type="button" disabled={busy} onClick={click}>{confirming ? `Confirm: ${label}` : label}</button>
      {error && <span role="alert">{error}</span>}
    </>
  )
}
