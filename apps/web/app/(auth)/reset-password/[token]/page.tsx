import type { Metadata } from 'next'
import { ResetPasswordForm } from '@/components/auth/reset-password-form'

export const metadata: Metadata = { title: 'Reset password | JobCred', robots: { index: false, follow: false } }

export default async function ResetPasswordTokenPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params
  return <main className="auth-page" id="main-content" tabIndex={-1}><section className="auth-shell"><ResetPasswordForm token={token} /></section></main>
}
