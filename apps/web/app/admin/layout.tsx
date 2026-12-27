import type { Metadata } from 'next'
import Link from 'next/link'
import { headers } from 'next/headers'
import { redirect } from 'next/navigation'

import { auth } from '@/server/auth'
import { ADMIN_ONLY, requireRole } from '@/server/auth-guard'
import { SignOutButton } from '@/components/auth/sign-out-button'

export const metadata: Metadata = {
  title: 'Admin | JobCred',
  robots: { index: false, follow: false },
}

const placeholders = [
  'Organizations',
  'Role Queue',
  'Candidates',
  'Reviews',
  'Shortlists',
  'Audit Log',
]

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const access = await requireRole(ADMIN_ONLY)

  if (!access.ok) {
    if (access.reason === 'MFA_REQUIRED') redirect('/account/security')

    if (access.error === 'UNAUTHENTICATED') {
      redirect('/sign-in?redirect=%2Fadmin')
    }

    return (
      <main className="auth-page" id="main-content" tabIndex={-1}>
        <section className="auth-shell">
          <div className="auth-card">
            <span className="eyebrow"><span className="eyebrow-dot" />Restricted area</span>
            <h1>Access denied.</h1>
            <p className="pilot-form-message pilot-form-message-error" role="alert">You do not have permission to access this area.</p>
          </div>
        </section>
      </main>
    )
  }

  const session = await auth.api.getSession({ headers: await headers() })
  if (!session) redirect('/sign-in?redirect=%2Fadmin')

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <div className="admin-brand"><span className="brand-mark" aria-hidden="true"><span>J</span><span>C</span></span><strong>JobCred Admin</strong></div>

        <nav className="admin-nav" aria-label="Admin navigation">
          <Link href="/admin">Overview</Link>
          <Link href="/admin/organizations">Organizations</Link>
          <Link href="/admin/requests">Data requests</Link>
          <Link href="/admin/notifications">Email delivery</Link>
          <Link href="/admin/reports">Reports</Link>
          <Link href="/admin/billing">Billing</Link>
          <Link href="/account">Account</Link>
          <div className="admin-placeholders" aria-label="Admin sections">
            {placeholders.map((label) => (
              label === 'Role Queue' ? (
                <Link className="admin-placeholder admin-placeholder-link" href="/ops/roles" key={label}>
                  <span>{label}</span>
                  <small>Open</small>
                </Link>
              ) : (
                <div className="admin-placeholder" key={label}>
                  <span>{label}</span>
                  <small>Coming soon</small>
                </div>
              )
            ))}
          </div>
        </nav>

        <div className="admin-user">
          <strong>{session.user.name}</strong>
          <span>{session.user.email}</span>
          <SignOutButton />
        </div>
      </aside>

      <details className="admin-mobile-menu">
        <summary aria-label="Open admin navigation">Admin menu</summary>
        <nav aria-label="Mobile admin navigation">
          <Link href="/admin">Overview</Link>
          <Link href="/admin/organizations">Organizations</Link>
          <Link href="/admin/requests">Data requests</Link>
          <Link href="/admin/notifications">Email delivery</Link>
          <Link href="/admin/reports">Reports</Link>
          <Link href="/admin/billing">Billing</Link>
          <Link href="/account">Account</Link>
          {placeholders.map((label) => label === 'Role Queue' ? <Link className="admin-placeholder-mobile" href="/ops/roles" key={label}>{label}</Link> : <span className="admin-placeholder-mobile" key={label}>{label} · Coming soon</span>)}
          <SignOutButton />
        </nav>
      </details>

      <main className="admin-main" id="main-content" tabIndex={-1}>{children}</main>
    </div>
  )
}
