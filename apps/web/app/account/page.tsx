import type { Metadata } from 'next'
import Link from 'next/link'
import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { auth } from '@/server/auth'
import { SignOutButton } from '@/components/auth/sign-out-button'

export const metadata: Metadata = { title: 'Account | JobCred', robots: { index: false, follow: false } }

export default async function AccountPage() {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session) redirect('/sign-in?redirect=%2Faccount')

  return (
    <main className="auth-page" id="main-content" tabIndex={-1}>
      <section className="auth-shell">
        <div className="auth-card account-card">
          <span className="eyebrow"><span className="eyebrow-dot" />Your account</span>
          <h1>Account.</h1>
          <dl className="account-details">
            <div><dt>Name</dt><dd>{session.user.name}</dd></div>
            <div><dt>Email</dt><dd>{session.user.email}</dd></div>
            <div><dt>Role</dt><dd>{String(session.user.role ?? 'CANDIDATE')}</dd></div>
          </dl>
          {session.user.role === 'CANDIDATE' && <p className="auth-links"><Link className="text-link" href="/candidate">My profile</Link></p>}
          {session.user.role === 'EMPLOYER' && <p className="auth-links"><Link className="text-link" href="/employer/roles">My roles</Link></p>}
          {session.user.role === 'ADMIN' && <p className="auth-links"><Link className="text-link" href="/admin">Admin</Link></p>}
          {(session.user.role === 'ADMIN' || session.user.role === 'REVIEWER') && <p className="auth-links"><Link className="text-link" href="/ops/roles">Role queue</Link></p>}
          {(session.user.role === 'ADMIN' || session.user.role === 'REVIEWER') && <p className="auth-links"><Link className="text-link" href="/account/security">Two-step sign-in</Link></p>}
          <SignOutButton />
        </div>
      </section>
    </main>
  )
}
