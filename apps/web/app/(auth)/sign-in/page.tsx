import type { Metadata } from 'next'
import { SignInForm } from '@/components/auth/sign-in-form'

export const metadata: Metadata = {
  title: 'Sign in | JobCred',
  robots: { index: false, follow: false },
}

export default async function SignInPage({ searchParams }: { searchParams: Promise<{ redirect?: string }> }) {
  const params = await searchParams
  return (
    <main className="auth-page" id="main-content" tabIndex={-1}>
      <section className="auth-shell"><SignInForm redirectTo={params.redirect} /></section>
    </main>
  )
}
