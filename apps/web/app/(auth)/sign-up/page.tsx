import type { Metadata } from 'next'
import { SignUpForm } from '@/components/auth/sign-up-form'

export const metadata: Metadata = {
  title: 'Sign up | JobCred',
  robots: { index: false, follow: false },
}

export default async function SignUpPage({ searchParams }: { searchParams: Promise<{ redirect?: string }> }) {
  const params = await searchParams
  return (
    <main className="auth-page" id="main-content" tabIndex={-1}>
      <section className="auth-shell" aria-labelledby="sign-up-heading">
        <SignUpForm redirectTo={params.redirect} />
      </section>
    </main>
  )
}
