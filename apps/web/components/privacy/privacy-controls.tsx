'use client'

import Link from 'next/link'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { PROCESSING_NOTICE_VERSION } from '@jobcred/shared'

import { createMyDataRequest, grantMyProcessingConsent, withdrawMyConsent } from '@/server/privacy'

export function PrivacyControls({ hasConsent }: { hasConsent: boolean }) {
  const router = useRouter()
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')

  const run = async (action: () => Promise<{ ok: boolean; error?: string }>, success: string) => {
    setBusy(true)
    setMessage('')
    try {
      const result = await action()
      if (result.ok) {
        setMessage(success)
        router.refresh()
      } else {
        setMessage(result.error === 'DUPLICATE' ? 'You already have an open request of this type.' : 'That did not work. Please check and try again.')
      }
    } catch {
      setMessage('That did not work. Please try again.')
    }
    setBusy(false)
  }

  return (
    <>
      {message && <p role="status">{message}</p>}

      <h2>Processing consent</h2>
      {hasConsent ? (
        <form className="pilot-form" action={() => run(withdrawMyConsent, 'Consent withdrawn.')}>
          <p>Consent is active. If you withdraw it, your profile and CV are locked and nothing can be shared with employers. It does not delete your data; use a deletion request for that.</p>
          <label className="contact-consent"><input type="checkbox" required /> <span>I want to withdraw my consent.</span></label>
          <button className="button button-primary pilot-submit" type="submit" disabled={busy}>Withdraw consent</button>
        </form>
      ) : (
        <form className="pilot-form" action={() => run(() => grantMyProcessingConsent(PROCESSING_NOTICE_VERSION), 'Consent recorded.')}>
          <p>There is no active consent on this account.</p>
          <label className="contact-consent"><input type="checkbox" required /> <span>I agree that JobCred may process my name, email and the profile details I add, to run my account. It is not shared with an employer without my separate permission. <Link className="text-link" href="/privacy-policy">Privacy policy (draft)</Link></span></label>
          <button className="button button-primary pilot-submit" type="submit" disabled={busy}>Give consent</button>
        </form>
      )}

      <h2>Request correction or deletion</h2>
      <form className="pilot-form" action={(data) => run(() => createMyDataRequest({ type: data.get('type'), details: data.get('details') }), 'Request submitted.')}>
        <div className="pilot-field">
          <label htmlFor="request-type">Request type</label>
          <select id="request-type" name="type">
            <option value="CORRECTION">Correct my data</option>
            <option value="DELETION">Delete my data</option>
          </select>
        </div>
        <div className="pilot-field">
          <label htmlFor="request-details">Details</label>
          <textarea id="request-details" name="details" rows={4} maxLength={2000} required />
        </div>
        <button className="button button-primary pilot-submit" type="submit" disabled={busy}>Submit request</button>
      </form>
    </>
  )
}
