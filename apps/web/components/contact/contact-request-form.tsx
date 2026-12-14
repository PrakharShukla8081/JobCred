'use client'

import { useEffect, useRef, useState, type FormEvent } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { ArrowUpRight } from 'lucide-react'
import Link from 'next/link'
import { submitLead } from '@/server/leads/actions'
import type { LeadActionState } from '@/server/leads/actions'

const contactRequestTypes = ['employer_pilot', 'contact', 'partnership', 'candidate_interest'] as const
const contactRequestTypeSchema = z.enum(contactRequestTypes)

const contactRequestSchema = z.object({
  type: contactRequestTypeSchema,
  name: z.string().trim().min(1, 'Enter your name.').max(120, 'Name must be 120 characters or fewer.'),
  email: z.string().trim().email('Enter a valid email address.').max(254, 'Email must be 254 characters or fewer.'),
  company: z.string().trim().max(160, 'Company must be 160 characters or fewer.'),
  message: z.string().trim().max(2000, 'Message must be 2,000 characters or fewer.'),
  consent: z.boolean().refine((consented) => consented, 'Please consent to being contacted.'),
})

type ContactRequestValues = z.infer<typeof contactRequestSchema>

export function ContactRequestForm() {
  const formRef = useRef<HTMLFormElement>(null)
  const [isSubmitted, setIsSubmitted] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [serverState, setServerState] = useState<LeadActionState | null>(null)
  const {
    register,
    handleSubmit,
    setError,
    setValue,
    formState: { errors },
  } = useForm<ContactRequestValues>({
    resolver: zodResolver(contactRequestSchema),
    defaultValues: {
      type: 'employer_pilot',
      name: '',
      email: '',
      company: '',
      message: '',
      consent: false,
    },
  })

  useEffect(() => {
    const queryType = new URLSearchParams(window.location.search).get('type')
    const parsedType = contactRequestTypeSchema.safeParse(queryType)
    if (parsedType.success) setValue('type', parsedType.data)
  }, [setValue])

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    const formElement = formRef.current
    if (!formElement) {
      const error = new Error('Contact request form element is unavailable.')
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
          const fieldNames = ['type', 'name', 'email', 'company', 'message', 'consent'] as const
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
    <form ref={formRef} id="contact-request-form" className="pilot-form" onSubmit={onSubmit} noValidate>
      <div className="pilot-honeypot" aria-hidden="true">
        <label htmlFor="contact-website">Leave this field empty</label>
        <input id="contact-website" name="website" tabIndex={-1} autoComplete="off" />
      </div>
      <div className="pilot-form-grid">
        <div className="pilot-field">
          <label htmlFor="type">Type<span aria-hidden="true"> *</span></label>
          <select
            id="type"
            {...register('type')}
            aria-invalid={Boolean(errors.type)}
            aria-describedby={errors.type ? 'type-error' : undefined}
            required
          >
            <option value="employer_pilot">Employer pilot</option>
            <option value="contact">General contact</option>
            <option value="partnership">Partnership</option>
            <option value="candidate_interest">Candidate / career development</option>
          </select>
          {errors.type && <span className="pilot-field-error" id="type-error" role="alert">{errors.type.message}</span>}
        </div>

        <div className="pilot-field">
          <label htmlFor="name">Name<span aria-hidden="true"> *</span></label>
          <input
            id="name"
            type="text"
            autoComplete="name"
            maxLength={120}
            {...register('name')}
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? 'name-error' : undefined}
            required
          />
          {errors.name && <span className="pilot-field-error" id="name-error" role="alert">{errors.name.message}</span>}
        </div>

        <div className="pilot-field">
          <label htmlFor="email">Email<span aria-hidden="true"> *</span></label>
          <input
            id="email"
            type="email"
            autoComplete="email"
            maxLength={254}
            {...register('email')}
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? 'email-error' : undefined}
            required
          />
          {errors.email && <span className="pilot-field-error" id="email-error" role="alert">{errors.email.message}</span>}
        </div>

        <div className="pilot-field">
          <label htmlFor="company">Company <span className="pilot-optional">Optional</span></label>
          <input
            id="company"
            type="text"
            autoComplete="organization"
            maxLength={160}
            {...register('company')}
            aria-invalid={Boolean(errors.company)}
            aria-describedby={errors.company ? 'company-error' : undefined}
          />
          {errors.company && <span className="pilot-field-error" id="company-error" role="alert">{errors.company.message}</span>}
        </div>
      </div>

      <div className="pilot-field">
        <label htmlFor="message">Message <span className="pilot-optional">Optional</span></label>
        <textarea
          id="message"
          rows={4}
          maxLength={2000}
          {...register('message')}
          aria-invalid={Boolean(errors.message)}
          aria-describedby={errors.message ? 'message-error' : undefined}
        />
        {errors.message && <span className="pilot-field-error" id="message-error" role="alert">{errors.message.message}</span>}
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

      {serverState?.status === 'error' && (
        <p className="pilot-form-message pilot-form-message-error" role="alert">{serverState.message}</p>
      )}

      <button className="button button-primary pilot-submit" type="submit" disabled={isSubmitting}>
        {isSubmitting ? 'Submitting…' : 'Submit request'}<ArrowUpRight className="motion-arrow-up-right" aria-hidden="true" />
      </button>
      <p className="pilot-privacy-note">Your details are used to respond to your inquiry. See our <Link href="/privacy-policy">Privacy Policy</Link>.</p>
    </form>
  )
}
