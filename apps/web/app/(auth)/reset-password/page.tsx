import type { Metadata } from 'next'
import { ResetPasswordForm } from '@/components/auth/reset-password-form'

export const metadata: Metadata = { title: 'Reset password | JobCred', robots: { index: false, follow: false } }

export default async function ResetPasswordPage({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const params = await searchParams
  return <main className="auth-page" id="main-content" tabIndex={-1}><section className="auth-shell"><ResetPasswordForm token={params.token} /></section></main>
}
