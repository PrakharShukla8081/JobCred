'use client'

import { useState, type FormEvent } from 'react'
import { useRouter } from 'next/navigation'

import { saveBilling } from '@/server/billing'
import { BILLING_STATUSES, BILLING_STATUS_LABELS, MAX_FEE_INR } from '@/server/billing-policy'

type Props = { roleId: string; feeInr?: number; invoiceReference?: string; status?: string }

export function BillingForm({ roleId, feeInr, invoiceReference, status }: Props) {
  const router = useRouter()
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')

  // onSubmit instead of a form action, so the typed values stay if saving fails.
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    setBusy(true)
    setMessage('')
    try {
      const result = await saveBilling({
        roleId,
        feeInr: data.get('feeInr'),
        invoiceReference: data.get('invoiceReference'),
        status: data.get('status'),
      })
      if (result.ok) {
        setMessage('Saved.')
        router.refresh()
      } else {
        setMessage(result.error === 'INVALID_INPUT'
          ? 'Check the fee. Invoiced or paid needs a fee and an invoice reference.'
          : 'Could not save. Reload and try again.')
      }
    } catch {
      setMessage('Could not save. Please try again.')
    }
    setBusy(false)
  }

  return (
    <form method="post" className="pilot-form" onSubmit={submit}>
      <div className="pilot-field">
        <label htmlFor={`fee-${roleId}`}>Pilot fee (₹, whole rupees)</label>
        <input id={`fee-${roleId}`} name="feeInr" type="number" min={0} max={MAX_FEE_INR} step={1} required defaultValue={feeInr} />
      </div>
      <div className="pilot-field">
        <label htmlFor={`reference-${roleId}`}>Invoice reference</label>
        <input id={`reference-${roleId}`} name="invoiceReference" maxLength={80} defaultValue={invoiceReference} />
      </div>
      <div className="pilot-field">
        <label htmlFor={`status-${roleId}`}>Payment status</label>
        <select id={`status-${roleId}`} name="status" defaultValue={status ?? 'NOT_INVOICED'}>
          {BILLING_STATUSES.map((value) => <option key={value} value={value}>{BILLING_STATUS_LABELS[value]}</option>)}
        </select>
      </div>
      <button className="button button-primary pilot-submit" type="submit" disabled={busy}>Save</button>
      {message && <p role="status">{message}</p>}
    </form>
  )
}
