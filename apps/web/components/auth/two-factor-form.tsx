'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { authClient } from '@/lib/auth-client'
import { getSafeInternalRedirect } from '@/lib/internal-redirect'

export function TwoFactorForm({ redirectTo }: { redirectTo?: string }) {
  const router = useRouter()
  const [code, setCode] = useState('')
  const [useBackupCode, setUseBackupCode] = useState(false)
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')

  const onSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setLoading(true)
    setMessage('')
    const result = useBackupCode
      ? await authClient.twoFactor.verifyBackupCode({ code: code.trim() })
      : await authClient.twoFactor.verifyTotp({ code: code.trim() })
    if (result.error) {
      setLoading(false)
      setMessage(result.error.status === 429
        ? 'Too many attempts. Wait 15 minutes and sign in again.'
        : 'That code did not work. Check it, or sign in again if this page has been open for a while.')
      return
    }
    router.replace(getSafeInternalRedirect(redirectTo))
    router.refresh()
  }

  return (
    <div className="auth-card">
      <span className="eyebrow"><span className="eyebrow-dot" />One more step</span>
      <h1>Enter your code.</h1>
      {message && <p className="pilot-form-message pilot-form-message-error" role="alert">{message}</p>}
      <form className="pilot-form" onSubmit={onSubmit}>
        <div className="pilot-field">
          <label htmlFor="two-factor-code">{useBackupCode ? 'Backup code' : '6-digit code from your authenticator app'}</label>
          <input id="two-factor-code" type="text" autoComplete="one-time-code" inputMode={useBackupCode ? 'text' : 'numeric'} value={code} onChange={(event) => setCode(event.target.value)} required />
        </div>
        <button className="button button-primary pilot-submit" type="submit" disabled={loading}>{loading ? 'Checking…' : 'Verify'}</button>
      </form>
      <p className="auth-links"><button className="button button-outline button-small" type="button" onClick={() => { setUseBackupCode(!useBackupCode); setCode(''); setMessage('') }}>{useBackupCode ? 'Use authenticator code' : 'Use a backup code'}</button></p>
      <p className="auth-links"><Link className="text-link" href="/sign-in">Back to sign in</Link></p>
    </div>
  )
}
