'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { authClient } from '@/lib/auth-client'
import { getTotpSetupKey } from '@/lib/totp-uri'

export function MfaSetup({ enabled }: { enabled: boolean }) {
  const router = useRouter()
  const [password, setPassword] = useState('')
  const [code, setCode] = useState('')
  const [totpUri, setTotpUri] = useState('')
  const [backupCodes, setBackupCodes] = useState<string[]>([])
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')

  // Step 1: confirm the password and get a new secret (or, when already on, new backup codes).
  const onPassword = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setLoading(true)
    setMessage('')
    const result = enabled
      ? await authClient.twoFactor.generateBackupCodes({ password })
      : await authClient.twoFactor.enable({ password })
    setLoading(false)
    if (result.error || !result.data) {
      setMessage('That did not work. Check your password and try again.')
      return
    }
    setPassword('')
    if ('totpURI' in result.data) setTotpUri(result.data.totpURI)
    if ('backupCodes' in result.data) setBackupCodes(result.data.backupCodes)
  }

  // Step 2: prove the authenticator app works. MFA turns on only after this.
  const onCode = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setLoading(true)
    setMessage('')
    const result = await authClient.twoFactor.verifyTotp({ code: code.trim() })
    if (result.error) {
      setLoading(false)
      setMessage('That code did not work. Enter the current code from your app.')
      return
    }
    // Sessions opened before MFA only needed the password, so end them.
    await authClient.revokeOtherSessions()
    setLoading(false)
    setTotpUri('')
    setCode('')
    router.refresh()
  }

  const setupKey = getTotpSetupKey(totpUri)

  return (
    <>
      <p>{enabled ? 'Two-step sign-in is on.' : 'Add a code from an authenticator app to your sign-in.'}</p>
      {message && <p className="pilot-form-message pilot-form-message-error" role="alert">{message}</p>}

      {backupCodes.length > 0 && (
        <div>
          <p>Save these backup codes now. Each works once, and they are not shown again.</p>
          <ul>{backupCodes.map((backupCode) => <li key={backupCode}><code>{backupCode}</code></li>)}</ul>
        </div>
      )}

      {totpUri ? (
        <form method="post" className="pilot-form" onSubmit={onCode}>
          <p>In your authenticator app, add an account with this setup key: <code style={{ wordBreak: 'break-all' }}>{setupKey}</code></p>
          <p><a className="text-link" href={totpUri}>Or open it in an authenticator app on this device</a></p>
          <div className="pilot-field">
            <label htmlFor="mfa-code">6-digit code from the app</label>
            <input id="mfa-code" type="text" inputMode="numeric" autoComplete="one-time-code" value={code} onChange={(event) => setCode(event.target.value)} required />
          </div>
          <button className="button button-primary pilot-submit" type="submit" disabled={loading}>{loading ? 'Checking…' : 'Turn on'}</button>
        </form>
      ) : (
        <form method="post" className="pilot-form" onSubmit={onPassword}>
          <div className="pilot-field">
            <label htmlFor="mfa-password">Your password</label>
            <input id="mfa-password" type="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} required />
          </div>
          <button className="button button-primary pilot-submit" type="submit" disabled={loading}>{loading ? 'Please wait…' : enabled ? 'Make new backup codes' : 'Set up'}</button>
        </form>
      )}
    </>
  )
}
