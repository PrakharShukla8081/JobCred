'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { authClient } from '@/lib/auth-client'
import { getSafeInternalRedirect } from '@/lib/internal-redirect'

const schema = z.object({
  email: z.string().trim().email('Enter a valid email address.'),
  password: z.string().min(1, 'Enter your password.'),
})

type Values = z.infer<typeof schema>

export function SignInForm({ redirectTo }: { redirectTo?: string }) {
  const router = useRouter()
  const [status, setStatus] = useState<'idle' | 'loading' | 'error'>('idle')
  const [message, setMessage] = useState('')
  const { register, handleSubmit, formState: { errors } } = useForm<Values>({ resolver: zodResolver(schema), defaultValues: { email: '', password: '' } })

  const onSubmit = async (values: Values) => {
    setStatus('loading')
    setMessage('')
    const destination = getSafeInternalRedirect(redirectTo)
    const result = await authClient.signIn.email({ email: values.email, password: values.password, callbackURL: destination })
    if (result.error) {
      setStatus('error')
      setMessage(result.error.status === 429
        ? 'Too many attempts. Wait 15 minutes and try again.'
        : result.error.code === 'EMAIL_NOT_VERIFIED' ? 'Verify your email before signing in. We have sent a new link.' : 'Sign-in failed. Check your details and try again.')
      return
    }
    // The password was right but there is no session until the second step passes.
    if (result.data && 'twoFactorRedirect' in result.data && result.data.twoFactorRedirect) {
      router.replace(`/two-factor?redirect=${encodeURIComponent(destination)}`)
      return
    }
    router.replace(destination)
    router.refresh()
  }

  return (
    <div className="auth-card">
      <span className="eyebrow"><span className="eyebrow-dot" />Welcome back</span>
      <h1>Sign in.</h1>
      {status === 'error' && <p className="pilot-form-message pilot-form-message-error" role="alert">{message}</p>}
      <form className="pilot-form" onSubmit={handleSubmit(onSubmit)} noValidate>
        <div className="pilot-field"><label htmlFor="sign-in-email">Email</label><input id="sign-in-email" type="email" autoComplete="email" {...register('email')} aria-invalid={Boolean(errors.email)} aria-describedby={errors.email ? 'sign-in-email-error' : undefined} />{errors.email && <span className="pilot-field-error" id="sign-in-email-error" role="alert">{errors.email.message}</span>}</div>
        <div className="pilot-field"><label htmlFor="sign-in-password">Password</label><input id="sign-in-password" type="password" autoComplete="current-password" {...register('password')} aria-invalid={Boolean(errors.password)} aria-describedby={errors.password ? 'sign-in-password-error' : undefined} />{errors.password && <span className="pilot-field-error" id="sign-in-password-error" role="alert">{errors.password.message}</span>}</div>
        <button className="button button-primary pilot-submit" type="submit" disabled={status === 'loading'}>{status === 'loading' ? 'Signing in…' : 'Sign in'}</button>
      </form>
      <p className="auth-links"><Link className="text-link" href="/forgot-password">Forgot password?</Link></p>
      <p className="auth-links">New to JobCred? <Link className="text-link" href={redirectTo ? `/sign-up?redirect=${encodeURIComponent(getSafeInternalRedirect(redirectTo))}` : '/sign-up'}>Create an account</Link></p>
    </div>
  )
}
