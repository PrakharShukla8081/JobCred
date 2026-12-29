'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

import { createOrganizationWithOwnerInvite } from '@/server/organizations/operations'

export function CreateOrganizationForm() {
  const router = useRouter()
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [slug, setSlug] = useState('')

  const submit = async (formData: FormData) => {
    setBusy(true)
    setMessage('')
    try {
      const result = await createOrganizationWithOwnerInvite({
        name: String(formData.get('name') ?? ''),
        slug: String(formData.get('slug') ?? ''),
        employerEmail: String(formData.get('employerEmail') ?? ''),
      })
      if (!result.ok) {
        setMessage(result.error === 'SLUG_TAKEN' ? 'That short name is already used. Change it and try again.' : 'Could not create the organization. Check the fields.')
      } else {
        setMessage(result.value.emailSent ? 'Organization created and invitation sent.' : 'Organization created, but the invitation email could not be sent.')
        setSlug('')
        router.refresh()
      }
    } catch {
      setMessage('Could not create the organization. Please try again.')
    }
    setBusy(false)
  }

  return (
    <form className="pilot-form" action={submit}>
      <div className="pilot-field"><label htmlFor="org-name">Organization name</label><input id="org-name" name="name" required maxLength={160} onChange={(event) => setSlug(event.target.value.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''))} /></div>
      <div className="pilot-field"><label htmlFor="org-slug">Short name <span className="pilot-optional">Filled in for you</span></label><input id="org-slug" name="slug" value={slug} onChange={(event) => setSlug(event.target.value)} title="Lowercase letters, numbers and hyphens" required maxLength={160} pattern="[a-z0-9]+(-[a-z0-9]+)*" /></div>
      <div className="pilot-field"><label htmlFor="org-email">Employer email</label><input id="org-email" name="employerEmail" type="email" required maxLength={254} /></div>
      <button className="button button-primary pilot-submit" type="submit" disabled={busy}>{busy ? 'Creating…' : 'Create and invite'}</button>
      {message && <p role="status">{message}</p>}
    </form>
  )
}
