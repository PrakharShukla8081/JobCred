import type { Metadata } from 'next'
import { ForgotPasswordForm } from '@/components/auth/forgot-password-form'

export const metadata: Metadata = { title: 'Forgot password | JobCred', robots: { index: false, follow: false } }

export default function ForgotPasswordPage() {
  return <main className="auth-page" id="main-content" tabIndex={-1}><section className="auth-shell"><ForgotPasswordForm /></section></main>
}
