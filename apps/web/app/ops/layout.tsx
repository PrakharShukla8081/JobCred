import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'

import { OPS_ROLES, requireRole } from '@/server/auth-guard'

export const metadata: Metadata = {
  title: 'Operations | JobCred',
  robots: { index: false, follow: false },
}

export default async function OpsLayout({ children }: { children: React.ReactNode }) {
  const access = await requireRole(OPS_ROLES)

  if (!access.ok) {
    if (access.reason === 'MFA_REQUIRED') redirect('/account/security')

    if (access.error === 'UNAUTHENTICATED') {
      redirect('/sign-in?redirect=%2Fops%2Froles')
    }

    return (
      <main className="auth-page" id="main-content" tabIndex={-1}>
        <section className="auth-shell">
          <div className="auth-card">
            <span className="eyebrow"><span className="eyebrow-dot" />Restricted area</span>
            <h1>Access denied.</h1>
            <p className="pilot-form-message pilot-form-message-error" role="alert">You do not have permission to access operations.</p>
          </div>
        </section>
      </main>
    )
  }

  return (
    <div className="ops-shell">
      <header className="ops-header">
        <Link className="wordmark" href="/ops/roles" aria-label="JobCred operations"><span className="brand-mark" aria-hidden="true"><span>J</span><span>C</span></span><span>JobCred ops<span className="wordmark-period">.</span></span></Link>
        <nav aria-label="Operations navigation">{access.context.user.role === 'ADMIN' && <Link href="/admin">Admin</Link>}<Link href="/ops/roles">Role Queue</Link><Link href="/account">Account</Link></nav>
      </header>
      <main className="ops-main" id="main-content" tabIndex={-1}>{children}</main>
    </div>
  )
}
