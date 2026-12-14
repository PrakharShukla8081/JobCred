'use client'

import { useRef, useState, type FormEvent } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { ArrowUpRight } from 'lucide-react'
import Link from 'next/link'
import { submitLead } from '@/server/leads/actions'
import type { LeadActionState } from '@/server/leads/actions'

const partnershipTypes = [
  'learning-platform',
  'assessment-provider',
  'training-organization',
  'hr-technology-company',
] as const

const partnershipInquirySchema = z.object({
  name: z.string().trim().min(1, 'Enter your name.').max(120, 'Name must be 120 characters or fewer.'),
  email: z.string().trim().email('Enter a valid email address.').max(254, 'Email must be 254 characters or fewer.'),
  organization: z.string().trim().min(1, 'Enter your organization.').max(160, 'Organization must be 160 characters or fewer.'),
  partnershipType: z.string().refine((value) => partnershipTypes.some((type) => type === value), 'Select a partnership type.'),
  message: z.string().trim().max(2000, 'Message must be 2,000 characters or fewer.'),
  consent: z.boolean().refine((consented) => consented, 'Please consent to being contacted.'),
})

type PartnershipInquiryValues = z.infer<typeof partnershipInquirySchema>

export function PartnershipInquiryForm() {
  const formRef = useRef<HTMLFormElement>(null)
  const [isSubmitted, setIsSubmitted] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [serverState, setServerState] = useState<LeadActionState | null>(null)
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<PartnershipInquiryValues>({
    resolver: zodResolver(partnershipInquirySchema),
    defaultValues: {
      name: '',
      email: '',
      organization: '',
      partnershipType: '',
      message: '',
      consent: false,
    },
  })

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    const formElement = formRef.current
    if (!formElement) {
      const error = new Error('Partnership inquiry form element is unavailable.')
      console.error({ name: error.name, message: error.message })
      setServerState({
        status: 'error',
        message: 'We could not submit your inquiry right now. Please try again.',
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
          const fieldNames = ['name', 'email', 'organization', 'partnershipType', 'message', 'consent'] as const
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
          message: 'We could not submit your inquiry right now. Please try again.',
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
          Edit inquiry
        </button>
      </div>
    )
  }

  return (
    <form ref={formRef} id="partnership-inquiry-form" className="pilot-form" onSubmit={onSubmit} noValidate>
      <input type="hidden" name="type" value="partnership" />
      <div className="pilot-honeypot" aria-hidden="true">
        <label htmlFor="partnership-website">Leave this field empty</label>
        <input id="partnership-website" name="website" tabIndex={-1} autoComplete="off" />
      </div>
      <div className="pilot-form-grid">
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
          <label htmlFor="organization">Organization<span aria-hidden="true"> *</span></label>
          <input
            id="organization"
            type="text"
            autoComplete="organization"
            maxLength={160}
            {...register('organization')}
            aria-invalid={Boolean(errors.organization)}
            aria-describedby={errors.organization ? 'organization-error' : undefined}
            required
          />
          {errors.organization && <span className="pilot-field-error" id="organization-error" role="alert">{errors.organization.message}</span>}
        </div>

        <div className="pilot-field">
          <label htmlFor="partnershipType">Partnership type<span aria-hidden="true"> *</span></label>
          <select
            id="partnershipType"
            {...register('partnershipType')}
            aria-invalid={Boolean(errors.partnershipType)}
            aria-describedby={errors.partnershipType ? 'partnershipType-error' : undefined}
            required
          >
            <option value="">Select a type</option>
            <option value="learning-platform">Learning platform</option>
            <option value="assessment-provider">Assessment provider</option>
            <option value="training-organization">Training organization</option>
            <option value="hr-technology-company">HR technology company</option>
          </select>
          {errors.partnershipType && <span className="pilot-field-error" id="partnershipType-error" role="alert">{errors.partnershipType.message}</span>}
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
        {isSubmitting ? 'Submitting…' : 'Send partnership inquiry'}<ArrowUpRight className="motion-arrow-up-right" aria-hidden="true" />
      </button>
      <p className="pilot-privacy-note">Your details are used to respond to your inquiry. See our <Link href="/privacy-policy">Privacy Policy</Link>.</p>
    </form>
  )
}
