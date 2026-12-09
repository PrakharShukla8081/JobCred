'use server'

import { db } from '@/lib/db'
import { pilotRequests } from '@/lib/db/schema'

export type PilotRequestState = {
  status: 'idle' | 'success' | 'error'
  message: string
  fieldErrors?: Partial<Record<'name' | 'workEmail' | 'company' | 'roleToHire' | 'message', string>>
}

export async function submitPilotRequest(_previousState: PilotRequestState, formData: FormData): Promise<PilotRequestState> {
  const value = (key: string) => {
    const entry = formData.get(key)
    return typeof entry === 'string' ? entry.trim() : ''
  }

  if (value('website')) {
    return { status: 'success', message: 'Thanks. Your pilot request has been received.' }
  }

  const request = {
    name: value('name'),
    workEmail: value('workEmail'),
    company: value('company'),
    roleToHire: value('roleToHire'),
    message: value('message'),
  }
  const fieldErrors: NonNullable<PilotRequestState['fieldErrors']> = {}

  if (!request.name || request.name.length > 120) fieldErrors.name = 'Enter your name (up to 120 characters).'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(request.workEmail) || request.workEmail.length > 254) {
    fieldErrors.workEmail = 'Enter a valid work email.'
  }
  if (!request.company || request.company.length > 160) fieldErrors.company = 'Enter your company (up to 160 characters).'
  if (!request.roleToHire || request.roleToHire.length > 160) fieldErrors.roleToHire = 'Enter the role you are hiring for (up to 160 characters).'
  if (request.message.length > 2000) fieldErrors.message = 'Keep your message under 2,000 characters.'

  if (Object.keys(fieldErrors).length > 0) {
    return { status: 'error', message: 'Please check the highlighted fields.', fieldErrors }
  }

  try {
    await db.insert(pilotRequests).values(request)
  } catch {
    return { status: 'error', message: 'We could not submit your request right now. Please try again.' }
  }

  return { status: 'success', message: 'Thanks. Your pilot request has been received.' }
}
