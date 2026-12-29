import type { Metadata } from 'next'
import Link from 'next/link'
import { getSafeInternalRedirect } from '@/lib/internal-redirect'

export const metadata: Metadata = { title: 'Email verification | JobCred', robots: { index: false, follow: false } }

type VerificationParams = {
  token?: string
  error?: string
  verified?: string
  next?: string
}

async function verifyToken(token: string): Promise<boolean> {
  const baseUrl = process.env.BETTER_AUTH_URL?.trim() || 'http://127.0.0.1:3000'
  const callbackUrl = `${baseUrl}/verify-email?verified=1`

  try {
    const response = await fetch(
      `${baseUrl}/api/auth/verify-email?token=${encodeURIComponent(token)}&callbackURL=${encodeURIComponent(callbackUrl)}`,
      { cache: 'no-store', redirect: 'manual' },
    )

    if (response.status >= 300 && response.status < 400) {
      const location = response.headers.get('location')
      if (!location) return false

      const redirectUrl = new URL(location, baseUrl)
      if (redirectUrl.searchParams.has('error')) return false
      return redirectUrl.pathname === '/verify-email' && redirectUrl.searchParams.get('verified') === '1'
    }

    if (!response.ok) return false

    const body = await response.json() as { status?: boolean }
    return body.status === true
  } catch {
    return false
  }
}

export default async function VerifyEmailPage({ searchParams }: { searchParams: Promise<VerificationParams> }) {
  const params = await searchParams
  const destination = getSafeInternalRedirect(params.next)
  const hasError = typeof params.error === 'string' && params.error.length > 0
  const verifiedCallback = params.verified === '1'

  let success = false
  if (hasError) {
    success = false
  } else if (verifiedCallback) {
    success = true
  } else if (params.token) {
    success = await verifyToken(params.token)
  }

  return (
    <main className="auth-page" id="main-content" tabIndex={-1}>
      <section className="auth-shell">
        <div className="auth-card">
          <span className="eyebrow"><span className="eyebrow-dot" />Email verification</span>
          <h1>{success ? 'Email verified.' : 'Verification unavailable.'}</h1>
          <p className={success ? 'pilot-form-message pilot-form-message-success' : 'pilot-form-message pilot-form-message-error'} role="status" aria-live="polite">{success ? 'Your email address is verified. You can now sign in.' : 'This verification link is invalid or has expired. Sign in with your email and password to get a new one.'}</p>
          <p className="auth-links"><Link className="text-link" href={destination === '/account' ? '/sign-in' : `/sign-in?redirect=${encodeURIComponent(destination)}`}>Continue to sign in</Link></p>
        </div>
      </section>
    </main>
  )
}
