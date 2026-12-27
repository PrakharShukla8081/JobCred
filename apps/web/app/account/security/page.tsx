import type { Metadata } from 'next'
import Link from 'next/link'
import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { auth } from '@/server/auth'
import { isMfaRole } from '@/server/mfa-policy'
import { MfaSetup } from '@/components/auth/mfa-setup'

export const metadata: Metadata = { title: 'Two-step sign-in | JobCred', robots: { index: false, follow: false } }

// Outside /admin and /ops on purpose: staff who have not set up MFA must be able to open it.
export default async function AccountSecurityPage() {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session) redirect('/sign-in?redirect=%2Faccount%2Fsecurity')
  if (!isMfaRole(session.user.role)) redirect('/account')

  return (
    <main className="auth-page" id="main-content" tabIndex={-1}>
      <section className="auth-shell">
        <div className="auth-card account-card">
          <span className="eyebrow"><span className="eyebrow-dot" />Account security</span>
          <h1>Two-step sign-in.</h1>
          <MfaSetup enabled={session.user.twoFactorEnabled === true} />
          <p className="auth-links"><Link className="text-link" href="/account">Back to account</Link></p>
        </div>
      </section>
    </main>
  )
}
