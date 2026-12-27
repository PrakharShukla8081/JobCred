'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

import { addRoleCandidate, setRoleCandidateStage } from '@/server/pipeline'
import { PIPELINE_STAGES, STAGE_LABELS } from '@/server/pipeline-policy'

function useRun() {
  const router = useRouter()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const run = async (action: () => Promise<{ ok: boolean }>) => {
    setBusy(true)
    setError('')
    try {
      if ((await action()).ok) router.refresh()
      else setError('Could not save. Reload and try again.')
    } catch {
      setError('Could not save. Please try again.')
    }
    setBusy(false)
  }
  return { busy, error, run }
}

export function AddCandidateForm({ roleId, options }: { roleId: string; options: { id: string; label: string }[] }) {
  const { busy, error, run } = useRun()
  return (
    <form className="pilot-form" action={(data) => run(() => addRoleCandidate({ roleId, candidateId: data.get('candidateId') }))}>
      <div className="pilot-field">
        <label htmlFor="candidateId">Add a consented candidate</label>
        <select id="candidateId" name="candidateId" required>{options.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}</select>
      </div>
      <button className="button button-primary pilot-submit" type="submit" disabled={busy}>Add to role</button>
      {error && <p role="alert">{error}</p>}
    </form>
  )
}

export function StageSelect({ roleId, candidateId, stage, label }: { roleId: string; candidateId: string; stage: string; label: string }) {
  const { busy, error, run } = useRun()
  return (
    <>
      <select aria-label={`Stage for ${label}`} value={stage} disabled={busy} onChange={(event) => run(() => setRoleCandidateStage({ roleId, candidateId, stage: event.target.value }))}>
        {PIPELINE_STAGES.map((item) => <option key={item} value={item}>{STAGE_LABELS[item]}</option>)}
      </select>
      {error && <p role="alert">{error}</p>}
    </>
  )
}
