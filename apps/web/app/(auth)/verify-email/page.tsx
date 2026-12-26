import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = { title: 'Email verification | JobCred', robots: { index: false, follow: false } }

export default async function VerifyEmailPage({ searchParams }: { searchParams: Promise<{ token?: string; error?: string }> }) {
  const params = await searchParams
  let success = false

  if (params.token) {
    const origin = process.env.BETTER_AUTH_URL?.trim() || 'http://127.0.0.1:3000'
    const response = await fetch(`${origin}/api/auth/verify-email?token=${encodeURIComponent(params.token)}&callbackURL=/verify-email`, { cache: 'no-store' })
    success = response.ok
  } else {
    success = false
  }

  return (
    <main className="auth-page" id="main-content" tabIndex={-1}>
      <section className="auth-shell">
        <div className="auth-card">
          <span className="eyebrow"><span className="eyebrow-dot" />Email verification</span>
          <h1>{success ? 'Email verified.' : 'Verification unavailable.'}</h1>
          <p className={success ? 'pilot-form-message pilot-form-message-success' : 'pilot-form-message pilot-form-message-error'} role="status" aria-live="polite">{success ? 'Your email address is verified. You can now sign in.' : 'This verification link is invalid or has expired.'}</p>
          <p className="auth-links"><Link className="text-link" href="/sign-in">Continue to sign in</Link></p>
        </div>
      </section>
    </main>
  )
}
