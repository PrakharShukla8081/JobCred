'use client'

import { useRef, useState, type FormEvent } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { ArrowUpRight } from 'lucide-react'
import Link from 'next/link'
import { submitLead } from '@/server/leads/actions'
import { HIRING_VOLUMES, ROLE_FAMILIES } from '@/server/leads/options'
import type { LeadActionState } from '@/server/leads/actions'

const pilotRequestSchema = z.object({
  name: z.string().trim().min(1, 'Enter your name.').max(120, 'Name must be 120 characters or fewer.'),
  workEmail: z.string().trim().email('Enter a valid email address.').max(254, 'Email must be 254 characters or fewer.'),
  company: z.string().trim().min(1, 'Enter your company.').max(160, 'Company must be 160 characters or fewer.'),
  roleToHire: z.string().trim().min(1, 'Enter the role you are hiring for.').max(160, 'Role must be 160 characters or fewer.'),
  roleFamily: z.string().min(1, 'Choose a role family.'),
  hiringVolume: z.string().min(1, 'Choose how many people you plan to hire.'),
  message: z.string().trim().max(2000, 'Message must be 2,000 characters or fewer.'),
  consent: z.boolean().refine((consented) => consented, 'Please consent to being contacted.'),
})

type PilotRequestValues = z.infer<typeof pilotRequestSchema>

const fields = [
  { name: 'name', label: 'Name', autoComplete: 'name', maxLength: 120 },
  { name: 'workEmail', label: 'Work email', autoComplete: 'email', maxLength: 254, type: 'email' },
  { name: 'company', label: 'Company', autoComplete: 'organization', maxLength: 160 },
  { name: 'roleToHire', label: 'Role to hire', autoComplete: 'organization-title', maxLength: 160 },
] as const

export function PilotRequestForm() {
  const formRef = useRef<HTMLFormElement>(null)
  const [isSubmitted, setIsSubmitted] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [serverState, setServerState] = useState<LeadActionState | null>(null)
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<PilotRequestValues>({
    resolver: zodResolver(pilotRequestSchema),
    defaultValues: {
      name: '',
      workEmail: '',
      company: '',
      roleToHire: '',
      roleFamily: '',
      hiringVolume: '',
      message: '',
      consent: false,
    },
  })

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    const formElement = formRef.current
    if (!formElement) {
      const error = new Error('Pilot request form element is unavailable.')
      console.error({ name: error.name, message: error.message })
      setServerState({
        status: 'error',
        message: 'We could not submit your request right now. Please try again.',
      })
      return
    }

    const formData = new FormData(formElement)
    void handleSubmit(async () => {
      setServerState(null)
      setIsSubmitting(true)
      try {
        const result = await submitLead({ status: 'idle', message: '' }, formData)
        setServerState(result)

        if (result.status === 'success') {
          setIsSubmitted(true)
        } else {
          const fieldNames = ['name', 'workEmail', 'company', 'roleToHire', 'roleFamily', 'hiringVolume', 'message', 'consent'] as const
          for (const field of fieldNames) {
            const message = result.fieldErrors?.[field]
            if (message) setError(field, { type: 'server', message })
          }
        }
      } catch (error) {
        console.error({
          name: error instanceof Error ? error.name : 'UnknownError',
          message: error instanceof Error ? error.message : 'Unknown submission error',
        })
        setServerState({
          status: 'error',
          message: 'We could not submit your request right now. Please try again.',
        })
      } finally {
        setIsSubmitting(false)
      }
    })(event)
  }

  if (isSubmitted) {
    return (
      <div className="pilot-form">
        <p className="pilot-form-message pilot-form-message-success" role="status" aria-live="polite">
          {serverState?.message}
        </p>
        <button className="button button-text" type="button" onClick={() => {
          setIsSubmitted(false)
          setServerState(null)
        }}>
          Edit request
        </button>
      </div>
    )
  }

  return (
    <form ref={formRef} className="pilot-form" onSubmit={onSubmit} noValidate>
      <input type="hidden" name="type" value="employer_pilot" />
      <div className="pilot-form-grid">
        {fields.map((field) => {
          const error = errors[field.name]
          const errorId = `${field.name}-error`
          return (
            <div className="pilot-field" key={field.name}>
              <label htmlFor={field.name}>{field.label}<span aria-hidden="true"> *</span></label>
              <input
                id={field.name}
                type={'type' in field ? field.type : 'text'}
                autoComplete={field.autoComplete}
                maxLength={field.maxLength}
                {...register(field.name)}
                aria-invalid={Boolean(error)}
                aria-describedby={error ? errorId : undefined}
                required
              />
              {error && <span className="pilot-field-error" id={errorId} role="alert">{error.message}</span>}
            </div>
          )
        })}
        {([['roleFamily', 'Role family', ROLE_FAMILIES], ['hiringVolume', 'People to hire', HIRING_VOLUMES]] as const).map(([name, label, options]) => (
          <div className="pilot-field" key={name}>
            <label htmlFor={name}>{label}<span aria-hidden="true"> *</span></label>
            <select id={name} {...register(name)} aria-invalid={Boolean(errors[name])} aria-describedby={errors[name] ? `${name}-error` : undefined} required>
              <option value="">Choose</option>
              {options.map((option) => <option key={option} value={option}>{option}</option>)}
            </select>
            {errors[name] && <span className="pilot-field-error" id={`${name}-error`} role="alert">{errors[name].message}</span>}
          </div>
        ))}
      </div>

      <div className="pilot-field pilot-message-field">
        <label htmlFor="message">Message <span className="pilot-optional">Optional</span></label>
        <textarea
          id="message"
          rows={4}
          maxLength={2000}
          {...register('message')}
          aria-invalid={Boolean(errors.message)}
          aria-describedby={errors.message ? 'message-error' : 'message-hint'}
        />
        {errors.message
          ? <span className="pilot-field-error" id="message-error" role="alert">{errors.message.message}</span>
          : <span className="pilot-field-hint" id="message-hint">Share a little about the role or your hiring needs.</span>}
      </div>

      <div>
        <label className="contact-consent" htmlFor="consent">
          <input
            id="consent"
            type="checkbox"
            {...register('consent')}
            aria-invalid={Boolean(errors.consent)}
            aria-describedby={errors.consent ? 'consent-error' : undefined}
            required
          />
          <span>I consent to being contacted by JobCred about this inquiry.</span>
        </label>
        {errors.consent && <span className="pilot-field-error" id="consent-error" role="alert">{errors.consent.message}</span>}
      </div>

      <div className="pilot-honeypot" aria-hidden="true">
        <label htmlFor="website">Leave this field empty</label>
        <input id="website" name="website" tabIndex={-1} autoComplete="off" />
      </div>

      {serverState?.status === 'error' && (
        <p className="pilot-form-message pilot-form-message-error" role="alert">{serverState.message}</p>
      )}

      <button className="button button-primary pilot-submit" type="submit" disabled={isSubmitting}>
        {isSubmitting ? 'Submitting…' : 'Request a Pilot'}<ArrowUpRight className="motion-arrow-up-right" aria-hidden="true" />
      </button>
      <p className="pilot-privacy-note">Your details are used to respond to your pilot request. See our <Link href="/privacy-policy">Privacy Policy</Link>.</p>
    </form>
  )
}
