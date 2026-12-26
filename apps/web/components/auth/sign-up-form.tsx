'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { authClient } from '@/lib/auth-client'

const schema = z.object({
  name: z.string().trim().min(1, 'Enter your name.').max(120, 'Name must be 120 characters or fewer.'),
  email: z.string().trim().email('Enter a valid email address.').max(254, 'Email must be 254 characters or fewer.'),
  password: z.string().min(12, 'Password must be at least 12 characters.').max(128, 'Password must be 128 characters or fewer.'),
  role: z.enum(['CANDIDATE', 'EMPLOYER']),
})

type Values = z.infer<typeof schema>

export function SignUpForm() {
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle')
  const [message, setMessage] = useState('')
  const { register, handleSubmit, formState: { errors } } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { name: '', email: '', password: '', role: 'CANDIDATE' },
  })

  const onSubmit = async (values: Values) => {
    setStatus('loading')
    setMessage('')
    const result = await authClient.signUp.email({
      name: values.name,
      email: values.email,
      password: values.password,
      callbackURL: '/verify-email?verified=1',
      role: values.role,
    } as never)

    if (result.error) {
      setStatus('error')
      setMessage('We could not create your account right now. Please try again.')
      return
    }

    setStatus('success')
    setMessage('Account created. Check your email for a verification link.')
  }

  return (
    <div className="auth-card">
      <span className="eyebrow"><span className="eyebrow-dot" />Create an account</span>
      <h1 id="sign-up-heading">Start with JobCred.</h1>
      <p className="auth-intro">Create a candidate or employer account. Email verification is required.</p>
      {status === 'success' ? (
        <p className="pilot-form-message pilot-form-message-success" role="status" aria-live="polite">{message}</p>
      ) : (
        <form className="pilot-form" onSubmit={handleSubmit(onSubmit)} noValidate>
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
          <button className="button button-primary pilot-submit" type="submit" disabled={status === 'loading'}>{status === 'loading' ? 'Creating account…' : 'Create account'}</button>
        </form>
      )}
      <p className="auth-links">Already have an account? <Link className="text-link" href="/sign-in">Sign in</Link></p>
    </div>
  )
}
