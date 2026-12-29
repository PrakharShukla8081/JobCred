import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { statusLabel } from '@/lib/status'
import { isMfaRole } from '@/server/mfa-policy'
import { getSession } from '@/server/session'

export const metadata: Metadata = { title: 'Account | JobCred', robots: { index: false, follow: false } }

export default async function AccountPage() {
  const session = await getSession()
  if (!session) redirect('/sign-in?redirect=%2Faccount')

  return (
    <main className="auth-page" id="main-content" tabIndex={-1}>
      <section className="auth-shell">
        <div className="auth-card account-card">
          <h1>Account</h1>
          <dl className="account-details">
            <div><dt>Name</dt><dd>{session.user.name}</dd></div>
            <div><dt>Email</dt><dd>{session.user.email}</dd></div>
            <div><dt>Role</dt><dd>{statusLabel(String(session.user.role ?? 'CANDIDATE'))}</dd></div>
          </dl>
          {isMfaRole(session.user.role) && <p><Link className="button button-outline" href="/account/security">Two-step sign-in</Link></p>}
        </div>
      </section>
    </main>
  )
}
