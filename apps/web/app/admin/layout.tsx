import type { Metadata } from 'next'
import { redirect } from 'next/navigation'

import { ADMIN_ONLY, requireRole } from '@/server/auth-guard'
import { AppShell } from '@/components/workspace/app-shell'

export const metadata: Metadata = {
  title: 'Admin | JobCred',
  robots: { index: false, follow: false },
}

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const access = await requireRole(ADMIN_ONLY)

  if (!access.ok) {
    if (access.reason === 'MFA_REQUIRED') redirect('/account/security')

    if (access.error === 'UNAUTHENTICATED') {
      redirect('/sign-in?redirect=%2Fadmin')
    }

    return (
      <AppShell><main className="auth-page" id="main-content" tabIndex={-1}>
        <section className="auth-shell">
          <div className="auth-card">
            <h1>Access denied</h1>
            <p className="pilot-form-message pilot-form-message-error" role="alert">You do not have permission to access this area.</p>
          </div>
        </section>
      </main></AppShell>
    )
  }

  return <AppShell><main id="main-content" tabIndex={-1}>{children}</main></AppShell>
}
