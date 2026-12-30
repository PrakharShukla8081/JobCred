'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { PROCESSING_NOTICE_VERSION } from '@jobcred/shared'
import { authErrorMessage } from '@/lib/auth-error'
import { authClient } from '@/lib/auth-client'
import { getSafeInternalRedirect } from '@/lib/internal-redirect'
import { verificationCallback } from '@/lib/verification-url'

const schema = z.object({
  name: z.string().trim().min(1, 'Enter your name.').max(120, 'Name must be 120 characters or fewer.'),
  email: z.string().trim().email('Enter a valid email address.').max(254, 'Email must be 254 characters or fewer.'),
  password: z.string().min(12, 'Password must be at least 12 characters.').max(128, 'Password must be 128 characters or fewer.'),
  role: z.enum(['CANDIDATE', 'EMPLOYER']),
  consent: z.boolean().refine(Boolean, 'Please accept the notice to continue.'),
})

type Values = z.infer<typeof schema>

export function SignUpForm({ redirectTo }: { redirectTo?: string }) {
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle')
  const [message, setMessage] = useState('')
  const { register, handleSubmit, formState: { errors } } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { name: '', email: '', password: '', role: 'CANDIDATE', consent: false },
  })

  const onSubmit = async (values: Values) => {
    setStatus('loading')
    setMessage('')
    const result = await authClient.signUp.email({
      name: values.name,
      email: values.email,
      password: values.password,
      callbackURL: verificationCallback(redirectTo),
      role: values.role,
      noticeVersion: PROCESSING_NOTICE_VERSION,
    } as never)

    if (result.error) {
      setStatus('error')
      setMessage(authErrorMessage(result.error, 'We could not create your account right now. Please try again.'))
      return
    }

    setStatus('success')
    // The server answers the same way for a known email, so that nobody can test who has an account.
    setMessage('Check your email for a verification link. If you already had an account, your password has not changed: sign in or reset it instead.')
  }

  return (
    <div className="auth-card">
      <h1 id="sign-up-heading">Start with JobCred</h1>
      <p className="auth-intro">Create a candidate or employer account. Email verification is required.</p>
      {status === 'success' ? (
        <p className="pilot-form-message pilot-form-message-success" role="status" aria-live="polite">{message}</p>
      ) : (
        <form method="post" className="pilot-form" onSubmit={handleSubmit(onSubmit)} noValidate>
          {status === 'error' && <p className="pilot-form-message pilot-form-message-error" role="alert">{message}</p>}
          <div className="pilot-field">
            <label htmlFor="sign-up-name">Name</label>
            <input id="sign-up-name" autoComplete="name" {...register('name')} aria-invalid={Boolean(errors.name)} aria-describedby={errors.name ? 'sign-up-name-error' : undefined} />
            {errors.name && <span className="pilot-field-error" id="sign-up-name-error" role="alert">{errors.name.message}</span>}
          </div>
          <div className="pilot-field">
            <label htmlFor="sign-up-email">Email</label>
            <input id="sign-up-email" type="email" autoComplete="email" {...register('email')} aria-invalid={Boolean(errors.email)} aria-describedby={errors.email ? 'sign-up-email-error' : undefined} />
            {errors.email && <span className="pilot-field-error" id="sign-up-email-error" role="alert">{errors.email.message}</span>}
          </div>
          <div className="pilot-field">
            <label htmlFor="sign-up-password">Password</label>
            <input id="sign-up-password" type="password" autoComplete="new-password" {...register('password')} aria-invalid={Boolean(errors.password)} aria-describedby={errors.password ? 'sign-up-password-error' : 'sign-up-password-hint'} />
            <span className="pilot-field-hint" id="sign-up-password-hint">Use at least 12 characters.</span>
            {errors.password && <span className="pilot-field-error" id="sign-up-password-error" role="alert">{errors.password.message}</span>}
          </div>
          <fieldset className="auth-role-fieldset">
            <legend>Account type</legend>
            <label><input type="radio" value="CANDIDATE" {...register('role')} /> Candidate</label>
            <label><input type="radio" value="EMPLOYER" {...register('role')} /> Employer</label>
          </fieldset>
          <div className="pilot-field">
            <label className="contact-consent"><input type="checkbox" {...register('consent')} aria-invalid={Boolean(errors.consent)} /> <span>I agree that JobCred may process my name, email and the profile details I add, to run my account. It is not shared with an employer without my separate permission. <Link className="text-link" href="/privacy-policy">Privacy policy (draft)</Link></span></label>
            {errors.consent && <span className="pilot-field-error" role="alert">{errors.consent.message}</span>}
          </div>
          <button className="button button-primary pilot-submit" type="submit" disabled={status === 'loading'}>{status === 'loading' ? 'Creating account…' : 'Create account'}</button>
        </form>
      )}
      <p className="auth-links">Already have an account? <Link className="text-link" href={redirectTo ? `/sign-in?redirect=${encodeURIComponent(getSafeInternalRedirect(redirectTo))}` : '/sign-in'}>Sign in</Link></p>
    </div>
  )
}
