'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { authClient } from '@/lib/auth-client'

const schema = z.object({ email: z.string().trim().email('Enter a valid email address.') })
type Values = z.infer<typeof schema>

export function ForgotPasswordForm() {
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle')
  const { register, handleSubmit, formState: { errors } } = useForm<Values>({ resolver: zodResolver(schema), defaultValues: { email: '' } })

  const onSubmit = async (values: Values) => {
    setStatus('loading')
    const result = await authClient.requestPasswordReset({ email: values.email, redirectTo: '/reset-password' })
    setStatus(result.error ? 'error' : 'success')
  }

  return (
    <div className="auth-card">
      <span className="eyebrow"><span className="eyebrow-dot" />Password recovery</span>
      <h1>Forgot password.</h1>
      {status === 'success' ? <p className="pilot-form-message pilot-form-message-success" role="status" aria-live="polite">If that email is registered, a reset link has been sent.</p> : (
        <form className="pilot-form" onSubmit={handleSubmit(onSubmit)} noValidate>
          {status === 'error' && <p className="pilot-form-message pilot-form-message-error" role="alert">We could not send a link right now. Wait 15 minutes and try again.</p>}
          <div className="pilot-field"><label htmlFor="forgot-email">Email</label><input id="forgot-email" type="email" autoComplete="email" {...register('email')} aria-invalid={Boolean(errors.email)} aria-describedby={errors.email ? 'forgot-email-error' : undefined} />{errors.email && <span className="pilot-field-error" id="forgot-email-error" role="alert">{errors.email.message}</span>}</div>
          <button className="button button-primary pilot-submit" type="submit" disabled={status === 'loading'}>{status === 'loading' ? 'Sending…' : 'Send reset link'}</button>
        </form>
      )}
      <p className="auth-links"><Link className="text-link" href="/sign-in">Back to sign in</Link></p>
    </div>
  )
}
