'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { authClient } from '@/lib/auth-client'

const schema = z.object({
  password: z.string().min(12, 'Password must be at least 12 characters.').max(128, 'Password must be 128 characters or fewer.'),
  confirmPassword: z.string(),
}).refine((values) => values.password === values.confirmPassword, { message: 'Passwords do not match.', path: ['confirmPassword'] })

type Values = z.infer<typeof schema>

export function ResetPasswordForm({ token }: { token?: string }) {
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle')
  const [message, setMessage] = useState('')
  const { register, handleSubmit, formState: { errors } } = useForm<Values>({ resolver: zodResolver(schema), defaultValues: { password: '', confirmPassword: '' } })

  const onSubmit = async (values: Values) => {
    if (!token) {
      setStatus('error')
      setMessage('This reset link is invalid or has expired.')
      return
    }
    setStatus('loading')
    const result = await authClient.resetPassword({ newPassword: values.password, token })
    if (result.error) {
      setStatus('error')
      setMessage('This reset link is invalid or has already been used.')
      return
    }
    setStatus('success')
  }

  return (
    <div className="auth-card">
      <span className="eyebrow"><span className="eyebrow-dot" />Password recovery</span>
      <h1>Reset password.</h1>
      {status === 'success' ? <p className="pilot-form-message pilot-form-message-success" role="status" aria-live="polite">Password updated. You can now sign in.</p> : (
        <form className="pilot-form" onSubmit={handleSubmit(onSubmit)} noValidate>
          {status === 'error' && <p className="pilot-form-message pilot-form-message-error" role="alert">{message}</p>}
          <div className="pilot-field"><label htmlFor="reset-password">New password</label><input id="reset-password" type="password" autoComplete="new-password" {...register('password')} aria-invalid={Boolean(errors.password)} aria-describedby={errors.password ? 'reset-password-error' : undefined} />{errors.password && <span className="pilot-field-error" id="reset-password-error" role="alert">{errors.password.message}</span>}</div>
          <div className="pilot-field"><label htmlFor="reset-confirm-password">Confirm password</label><input id="reset-confirm-password" type="password" autoComplete="new-password" {...register('confirmPassword')} aria-invalid={Boolean(errors.confirmPassword)} aria-describedby={errors.confirmPassword ? 'reset-confirm-password-error' : undefined} />{errors.confirmPassword && <span className="pilot-field-error" id="reset-confirm-password-error" role="alert">{errors.confirmPassword.message}</span>}</div>
          <button className="button button-primary pilot-submit" type="submit" disabled={status === 'loading'}>{status === 'loading' ? 'Updating…' : 'Reset password'}</button>
        </form>
      )}
      <p className="auth-links"><Link className="text-link" href="/sign-in">Back to sign in</Link></p>
    </div>
  )
}
