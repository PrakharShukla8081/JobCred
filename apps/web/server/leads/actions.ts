'use server'

import { headers } from 'next/headers'
import { z } from 'zod'
import { HIRING_VOLUMES, ROLE_FAMILIES } from './options'
import { isRateLimited } from './rate-limit'

export type LeadActionState = {
  status: 'idle' | 'success' | 'error'
  message: string
  fieldErrors?: Record<string, string>
}

const partnershipTypes = new Set([
  'learning-platform',
  'assessment-provider',
  'training-organization',
  'hr-technology-company',
])

const leadSubmissionSchema = z.object({
  type: z.enum(['employer_pilot', 'contact', 'partnership', 'candidate_interest']),
  name: z.string().trim().min(1, 'Enter your name.').max(120, 'Name must be 120 characters or fewer.'),
  email: z.string().trim().email('Enter a valid email address.').max(254, 'Email must be 254 characters or fewer.'),
  company: z.string().trim().max(160, 'Company must be 160 characters or fewer.'),
  organization: z.string().trim().max(160, 'Organization must be 160 characters or fewer.'),
  roleToHire: z.string().trim().max(160, 'Role must be 160 characters or fewer.'),
  roleFamily: z.union([z.enum(ROLE_FAMILIES), z.literal('')]),
  hiringVolume: z.union([z.enum(HIRING_VOLUMES), z.literal('')]),
  isEmployerForm: z.boolean(),
  partnershipType: z.string().trim(),
  isPartnershipForm: z.boolean(),
  message: z.string().trim().max(2000, 'Message must be 2,000 characters or fewer.'),
  consent: z.boolean(),
}).superRefine((value, context) => {
  if (!value.consent) {
    context.addIssue({ code: 'custom', path: ['consent'], message: 'Please consent to being contacted.' })
  }

  if (value.type === 'employer_pilot' && value.isEmployerForm) {
    if (!value.company) {
      context.addIssue({ code: 'custom', path: ['company'], message: 'Enter your company.' })
    }
    if (!value.roleToHire) {
      context.addIssue({ code: 'custom', path: ['roleToHire'], message: 'Enter the role you are hiring for.' })
    }
    if (!value.roleFamily) {
      context.addIssue({ code: 'custom', path: ['roleFamily'], message: 'Choose a role family.' })
    }
    if (!value.hiringVolume) {
      context.addIssue({ code: 'custom', path: ['hiringVolume'], message: 'Choose how many people you plan to hire.' })
    }
  } else if (value.isPartnershipForm) {
    if (value.type !== 'partnership') {
      context.addIssue({ code: 'custom', path: ['type'], message: 'Select a valid inquiry type.' })
    }
    if (!value.organization) {
      context.addIssue({ code: 'custom', path: ['organization'], message: 'Enter your organization.' })
    }
    if (!value.partnershipType || !partnershipTypes.has(value.partnershipType)) {
      context.addIssue({ code: 'custom', path: ['partnershipType'], message: 'Select a partnership type.' })
    }
  }
})

const errorMessage = 'We could not submit your request right now. Please try again.'

function getValue(formData: FormData, key: string): string {
  const entry = formData.get(key)
  return typeof entry === 'string' ? entry.trim() : ''
}

function getIp(requestHeaders: Headers): string {
  const realIp = requestHeaders.get('x-real-ip')?.trim()
  if (realIp) return realIp

  const forwardedIp = requestHeaders.get('x-forwarded-for')?.split(',')[0]?.trim()
  return forwardedIp || 'unknown'
}

export async function submitLead(
  _previousState: LeadActionState,
  formData: FormData,
): Promise<LeadActionState> {
  if (getValue(formData, 'website')) {
    console.warn('Lead rejected: honeypot field filled.')
    return { status: 'error', message: errorMessage }
  }

  const requestHeaders = await headers()
  if (await isRateLimited(getIp(requestHeaders))) {
    console.warn('Lead rejected: rate limited.')
    return { status: 'error', message: 'Please wait a little before trying again.' }
  }

  const type = getValue(formData, 'type')
  const parsed = leadSubmissionSchema.safeParse({
    type,
    name: getValue(formData, 'name'),
    email: getValue(formData, 'email') || getValue(formData, 'workEmail'),
    company: getValue(formData, 'company'),
    organization: getValue(formData, 'organization'),
    roleToHire: getValue(formData, 'roleToHire'),
    roleFamily: getValue(formData, 'roleFamily'),
    hiringVolume: getValue(formData, 'hiringVolume'),
    isEmployerForm: formData.has('roleToHire'),
    partnershipType: getValue(formData, 'partnershipType'),
    isPartnershipForm: formData.has('partnershipType'),
    message: getValue(formData, 'message'),
    consent: formData.get('consent') === 'on',
  })

  if (!parsed.success) {
    const failingFields = [...new Set(parsed.error.issues
      .map((issue) => issue.path[0])
      .filter((field): field is string => typeof field === 'string'))]
    console.warn('Lead rejected: validation failed.', failingFields)

    const fieldErrors: Record<string, string> = {}
    for (const issue of parsed.error.issues) {
      const field = issue.path[0]
      if (typeof field === 'string') {
        const formField = type === 'employer_pilot' && field === 'email' ? 'workEmail' : field
        if (!fieldErrors[formField]) fieldErrors[formField] = issue.message
      }
    }
    return { status: 'error', message: 'Please check the highlighted fields.', fieldErrors }
  }

  const leadType = parsed.data.type
  const consentToContact = parsed.data.consent
  const databaseUrl = process.env.DATABASE_URL
  if (!databaseUrl) {
    console.error('Lead not stored: DATABASE_URL is not set.')
    return { status: 'error', message: errorMessage }
  }

  try {
    const { db } = await import('@/lib/db')
    const { leads } = await import('@/lib/db/schema')
    await db.insert(leads).values({
      type: leadType,
      name: parsed.data.name,
      email: parsed.data.email,
      company: parsed.data.company,
      organization: parsed.data.organization,
      roleToHire: parsed.data.roleToHire || null,
      roleFamily: parsed.data.roleFamily || null,
      hiringVolume: parsed.data.hiringVolume || null,
      partnershipType: parsed.data.partnershipType || null,
      message: parsed.data.message,
      consentToContact,
      consentAt: consentToContact ? new Date() : null,
    })
  } catch (error) {
    const errorName = error instanceof Error ? error.name : 'UnknownError'
    let databaseErrorMessage = error instanceof Error ? error.message : 'Unknown database error'
    for (const sensitiveValue of [databaseUrl, parsed.data.email, parsed.data.message]) {
      if (sensitiveValue) {
        databaseErrorMessage = databaseErrorMessage.split(sensitiveValue).join('[redacted]')
      }
    }
    databaseErrorMessage = databaseErrorMessage
      .replace(/\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi, '[redacted email]')
      .replace(/\b(?:postgres(?:ql)?|mysql):\/\/[^\s"'<>]+/gi, '[redacted connection string]')
    console.error('Unable to store lead submission.', { name: errorName, message: databaseErrorMessage })
    return { status: 'error', message: errorMessage }
  }

  const { notifyLater, sendLeadAlert } = await import('@/server/notifications')
  notifyLater(sendLeadAlert)

  return { status: 'success', message: 'Thanks. Your inquiry has been received.' }
}
