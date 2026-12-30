'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'

import { RoleDraftInputSchema, RoleSubmitInputSchema } from '@/server/roles/policy'
import { createDraftRole, submitRole, updateDraftRole } from '@/server/roles/operations'

const roleFormSchema = z.object({
  title: z.string().trim().max(160),
  roleFamily: z.string().trim().max(160),
  locationMode: z.enum(['REMOTE', 'HYBRID', 'ONSITE', '']).optional(),
  location: z.string().trim().max(160).optional(),
  experienceMin: z.string().optional(),
  experienceMax: z.string().optional(),
  employmentType: z.enum(['FULL_TIME', 'PART_TIME', 'CONTRACT', 'INTERNSHIP', '']).optional(),
  description: z.string().trim().max(4000),
  roleBrief: z.string().trim().max(4000),
  mandatoryRequirements: z.string().trim().max(4000),
  notes: z.string().trim().max(4000),
})

type FormValues = z.infer<typeof roleFormSchema>

export function EmployerRoleForm({ roleId, initial, readOnly = false }: { roleId?: string; initial?: Partial<FormValues>; readOnly?: boolean }) {
  const router = useRouter()
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)
  const [loading, setLoading] = useState<'save' | 'submit' | null>(null)

  const { register, handleSubmit, setError, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(roleFormSchema),
    defaultValues: {
      title: initial?.title ?? '',
      roleFamily: initial?.roleFamily ?? '',
      locationMode: initial?.locationMode ?? '',
      location: initial?.location ?? '',
      experienceMin: initial?.experienceMin ?? '',
      experienceMax: initial?.experienceMax ?? '',
      employmentType: initial?.employmentType ?? '',
      description: initial?.description ?? '',
      roleBrief: initial?.roleBrief ?? '',
      mandatoryRequirements: initial?.mandatoryRequirements ?? '',
      notes: initial?.notes ?? '',
    },
  })

  const toInput = (values: FormValues) => ({
    title: values.title,
    roleFamily: values.roleFamily,
    locationMode: values.locationMode || undefined,
    location: values.location || undefined,
    experienceMin: values.experienceMin ? Number(values.experienceMin) : undefined,
    experienceMax: values.experienceMax ? Number(values.experienceMax) : undefined,
    employmentType: values.employmentType || undefined,
    description: values.description,
    roleBrief: values.roleBrief,
    mandatoryRequirements: values.mandatoryRequirements ? values.mandatoryRequirements.split('\n').map((item) => item.trim()).filter(Boolean) : [],
    notes: values.notes,
  })

  const save = async (values: FormValues) => {
    setLoading('save')
    setMessage(null)
    const input = toInput(values)
    const parsed = RoleDraftInputSchema.safeParse(input)
    if (!parsed.success) {
      for (const issue of parsed.error.issues) {
        const field = issue.path[0]
        if (typeof field === 'string') setError(field as keyof FormValues, { message: issue.message })
      }
      setMessage({ type: 'error', text: 'Please check the highlighted draft fields.' })
      setLoading(null)
      return
    }

    const result = roleId ? await updateDraftRole({ roleId }, parsed.data) : await createDraftRole(parsed.data)
    if (!result.ok) {
      setMessage({ type: 'error', text: result.error === 'NOT_DRAFT' ? 'This role is no longer editable.' : 'We could not save this role.' })
      setLoading(null)
      return
    }

    setMessage({ type: 'success', text: 'Draft saved.' })
    setLoading(null)
    if (!roleId) router.replace(`/employer/roles/${result.value.roleId}`)
  }

  const submit = async (values: FormValues) => {
    if (!roleId) {
      setMessage({ type: 'error', text: 'Save the draft before submitting.' })
      return
    }
    setLoading('submit')
    setMessage(null)
    const input = toInput(values)
    const parsed = RoleSubmitInputSchema.safeParse(input)
    if (!parsed.success) {
      for (const issue of parsed.error.issues) {
        const field = issue.path[0]
        if (typeof field === 'string') setError(field as keyof FormValues, { message: issue.message })
      }
      setMessage({ type: 'error', text: 'Complete all required role fields before submitting.' })
      setLoading(null)
      return
    }

    // The server submits what is stored, so store the values on screen first.
    const saved = await updateDraftRole({ roleId }, parsed.data)
    const result = saved.ok ? await submitRole({ roleId }) : saved
    if (!result.ok) {
      setMessage({ type: 'error', text: result.error === 'NOT_DRAFT' ? 'This role is no longer editable.' : 'We could not submit this role.' })
      setLoading(null)
      return
    }

    setMessage({ type: 'success', text: 'Role submitted.' })
    setLoading(null)
    router.refresh()
  }

  return (
    <form method="post" className="pilot-form" onSubmit={handleSubmit(save)} noValidate>
      {message && <p className={`pilot-form-message pilot-form-message-${message.type}`} role={message.type === 'error' ? 'alert' : 'status'} aria-live="polite">{message.text}</p>}
      <div className="pilot-form-grid">
        <div className="pilot-field"><label htmlFor="role-title">Title <span aria-hidden="true">*</span></label><input id="role-title" disabled={readOnly} {...register('title')} aria-invalid={Boolean(errors.title)} />{errors.title && <span className="pilot-field-error" role="alert">{errors.title.message}</span>}</div>
        <div className="pilot-field"><label htmlFor="role-family">Role family <span aria-hidden="true">*</span></label><input id="role-family" disabled={readOnly} {...register('roleFamily')} aria-invalid={Boolean(errors.roleFamily)} />{errors.roleFamily && <span className="pilot-field-error" role="alert">{errors.roleFamily.message}</span>}</div>
      </div>
      <div className="pilot-form-grid">
        <div className="pilot-field"><label htmlFor="location-mode">Location mode</label><select id="location-mode" disabled={readOnly} {...register('locationMode')}><option value="">Not specified</option><option value="REMOTE">Remote</option><option value="HYBRID">Hybrid</option><option value="ONSITE">Onsite</option></select></div>
        <div className="pilot-field"><label htmlFor="location">Location</label><input id="location" disabled={readOnly} {...register('location')} /></div>
      </div>
      <div className="pilot-form-grid">
        <div className="pilot-field"><label htmlFor="experience-min">Minimum experience</label><input id="experience-min" type="number" min="0" disabled={readOnly} {...register('experienceMin')} /></div>
        <div className="pilot-field"><label htmlFor="experience-max">Maximum experience</label><input id="experience-max" type="number" min="0" disabled={readOnly} {...register('experienceMax')} /></div>
      </div>
      <div className="pilot-field"><label htmlFor="employment-type">Employment type</label><select id="employment-type" disabled={readOnly} {...register('employmentType')}><option value="">Not specified</option><option value="FULL_TIME">Full time</option><option value="PART_TIME">Part time</option><option value="CONTRACT">Contract</option><option value="INTERNSHIP">Internship</option></select></div>
      <div className="pilot-field"><label htmlFor="role-description">Description</label><textarea id="role-description" rows={4} disabled={readOnly} {...register('description')} /></div>
      <div className="pilot-field"><label htmlFor="role-brief">Role brief</label><textarea id="role-brief" rows={4} disabled={readOnly} {...register('roleBrief')} /></div>
      <div className="pilot-field"><label htmlFor="mandatory-requirements">Mandatory requirements <span className="pilot-field-hint">One per line</span></label><textarea id="mandatory-requirements" rows={5} disabled={readOnly} {...register('mandatoryRequirements')} /></div>
      <div className="pilot-field"><label htmlFor="role-notes">Notes</label><textarea id="role-notes" rows={3} disabled={readOnly} {...register('notes')} /></div>
      {!readOnly && <div className="employer-role-actions"><button className="button button-primary" type="submit" disabled={loading !== null}>{loading === 'save' ? 'Saving…' : 'Save draft'}</button>{roleId && <button className="button button-outline" type="button" onClick={handleSubmit(submit)} disabled={loading !== null}>{loading === 'submit' ? 'Submitting…' : 'Submit role'}</button>}</div>}
    </form>
  )
}
