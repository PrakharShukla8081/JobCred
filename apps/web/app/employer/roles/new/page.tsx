import type { Metadata } from 'next'
import { redirect } from 'next/navigation'

import { EmployerRoleForm } from '@/components/employers/role-form'
import { requireRole } from '@/server/auth-guard'

export const metadata: Metadata = { title: 'New employer role | JobCred', robots: { index: false, follow: false } }

export default async function NewEmployerRolePage() {
  const access = await requireRole(['EMPLOYER'])
  if (!access.ok) {
    if (access.error === 'UNAUTHENTICATED') redirect('/sign-in?redirect=%2Femployer%2Froles%2Fnew')
    return <main className="auth-page" id="main-content" tabIndex={-1}><section className="auth-shell"><div className="auth-card"><h1>Access denied.</h1><p className="pilot-form-message pilot-form-message-error" role="alert">You do not have permission to create employer roles.</p></div></section></main>
  }

  return (
    <main className="auth-page employer-role-page" id="main-content" tabIndex={-1}>
      <section className="employer-role-shell">
        <span className="eyebrow"><span className="eyebrow-dot" />Employer workspace</span>
        <h1>New role.</h1>
        <div className="pilot-form-card"><EmployerRoleForm /></div>
      </section>
    </main>
  )
}
