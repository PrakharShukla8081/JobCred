'use client'

import { useActionState } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { submitLead } from '@/server/leads/actions'
import type { LeadActionState } from '@/server/leads/actions'

const initialState: LeadActionState = { status: 'idle', message: '' }

const fields = [
  { name: 'name', label: 'Name', autoComplete: 'name', maxLength: 120, required: true },
  { name: 'workEmail', label: 'Work email', autoComplete: 'email', maxLength: 254, type: 'email', required: true },
  { name: 'company', label: 'Company', autoComplete: 'organization', maxLength: 160, required: true },
  { name: 'roleToHire', label: 'Role to hire', autoComplete: 'organization-title', maxLength: 160, required: true },
] as const

export function PilotRequestForm() {
  const [state, formAction, isPending] = useActionState(submitLead, initialState)

  return (
    <form action={formAction} className="pilot-form">
      <input type="hidden" name="type" value="employer_pilot" />
      <div className="pilot-form-grid">
        {fields.map((field) => {
          const error = state.fieldErrors?.[field.name]
          const errorId = `${field.name}-error`
          return (
            <div className="pilot-field" key={field.name}>
              <label htmlFor={field.name}>{field.label}<span aria-hidden="true"> *</span></label>
              <input
                id={field.name}
                name={field.name}
                type={'type' in field ? field.type : 'text'}
                autoComplete={field.autoComplete}
                maxLength={field.maxLength}
                required={field.required}
                aria-invalid={Boolean(error)}
                aria-describedby={error ? errorId : undefined}
              />
              {error && <span className="pilot-field-error" id={errorId}>{error}</span>}
            </div>
          )
        })}
      </div>

      <div className="pilot-field pilot-message-field">
        <label htmlFor="message">Message <span className="pilot-optional">Optional</span></label>
        <textarea
          id="message"
          name="message"
          rows={4}
          maxLength={2000}
          aria-invalid={Boolean(state.fieldErrors?.message)}
          aria-describedby={state.fieldErrors?.message ? 'message-error' : 'message-hint'}
        />
        {state.fieldErrors?.message
          ? <span className="pilot-field-error" id="message-error">{state.fieldErrors.message}</span>
          : <span className="pilot-field-hint" id="message-hint">Share a little about the role or your hiring needs.</span>}
      </div>

      <div className="pilot-honeypot" aria-hidden="true">
        <label htmlFor="website">Leave this field empty</label>
        <input id="website" name="website" tabIndex={-1} autoComplete="off" />
      </div>

      {state.message && (
        <p className={`pilot-form-message pilot-form-message-${state.status}`} role={state.status === 'error' ? 'alert' : 'status'}>
          {state.message}
        </p>
      )}

      <button className="button button-primary pilot-submit" type="submit" disabled={isPending}>
        {isPending ? 'Sending request…' : 'Request a Pilot'}<ArrowUpRight aria-hidden="true" />
      </button>
      <p className="pilot-privacy-note">Your details are used to respond to your pilot request.</p>
    </form>
  )
}
