import type { Metadata } from 'next'
import { TwoFactorForm } from '@/components/auth/two-factor-form'

export const metadata: Metadata = {
  title: 'Two-step sign-in | JobCred',
  robots: { index: false, follow: false },
}

export default async function TwoFactorPage({ searchParams }: { searchParams: Promise<{ redirect?: string }> }) {
  const params = await searchParams
  return (
    <main className="auth-page" id="main-content" tabIndex={-1}>
      <section className="auth-shell"><TwoFactorForm redirectTo={params.redirect} /></section>
    </main>
  )
}
