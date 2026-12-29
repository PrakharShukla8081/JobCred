import { z } from 'zod'
import { JobRequirementStatusSchema } from '@jobcred/shared'

const forbiddenAttributes = ['gender', 'dob', 'date_of_birth', 'age', 'photo', 'address', 'percentage_score', 'match_score', 'match_percentage']

function rejectProtectedAttributes(schema: z.ZodObject<Record<string, z.ZodTypeAny>>) {
  return schema.superRefine((values, context) => {
    for (const key of Object.keys(values)) {
      if (forbiddenAttributes.includes(key.toLowerCase())) {
        context.addIssue({ code: 'custom', path: [key], message: 'Protected and match-score fields are not allowed.' })
      }
    }
  }).strict()
}

export const RoleDraftInputSchema = rejectProtectedAttributes(z.object({
  title: z.string().trim().min(1, 'Enter a role title.').max(160),
  roleFamily: z.string().trim().min(1, 'Enter a role family.').max(160),
  locationMode: z.enum(['REMOTE', 'HYBRID', 'ONSITE']).optional(),
  location: z.string().trim().max(160).optional(),
  experienceMin: z.number().int().min(0).max(60).optional(),
  experienceMax: z.number().int().min(0).max(60).optional(),
  employmentType: z.enum(['FULL_TIME', 'PART_TIME', 'CONTRACT', 'INTERNSHIP']).optional(),
  description: z.string().trim().max(4000).optional().default(''),
  roleBrief: z.string().trim().max(4000).optional().default(''),
  mandatoryRequirements: z.array(z.string().trim().min(1).max(500)).max(100).optional().default([]),
  notes: z.string().trim().max(4000).optional().default(''),
}))

export type RoleDraftInput = z.infer<typeof RoleDraftInputSchema>

export const RoleSubmitInputSchema = z.object({
  title: z.string().trim().min(1).max(160),
  roleFamily: z.string().trim().min(1).max(160),
  locationMode: z.enum(['REMOTE', 'HYBRID', 'ONSITE']).optional(),
  location: z.string().trim().max(160).optional(),
  experienceMin: z.number().int().min(0).max(60).optional(),
  experienceMax: z.number().int().min(0).max(60).optional(),
  employmentType: z.enum(['FULL_TIME', 'PART_TIME', 'CONTRACT', 'INTERNSHIP']).optional(),
  description: z.string().trim().min(1, 'Enter a role description.').max(4000),
  roleBrief: z.string().trim().min(1, 'Enter the role brief.').max(4000),
  mandatoryRequirements: z.array(z.string().trim().min(1).max(500)).min(1, 'Add at least one mandatory requirement.').max(100),
  notes: z.string().trim().max(4000).optional().default(''),
}).strict().superRefine((value, context) => {
  if (value.experienceMin !== undefined && value.experienceMax !== undefined && value.experienceMin > value.experienceMax) {
    context.addIssue({ code: 'custom', path: ['experienceMax'], message: 'Maximum experience must be at least minimum experience.' })
  }
  for (const key of Object.keys(value)) {
    if (forbiddenAttributes.includes(key.toLowerCase())) {
      context.addIssue({ code: 'custom', path: [key], message: 'Protected and match-score fields are not allowed.' })
    }
  }
})

export type RoleSubmitInput = z.infer<typeof RoleSubmitInputSchema>

export function canEmployerEditRole(status: unknown): boolean {
  return status === 'DRAFT'
}

type StoredRole = Record<'title' | 'roleFamily' | 'description' | 'roleBrief' | 'notes', string>
  & Record<'locationMode' | 'location' | 'employmentType', string | null>
  & Record<'experienceMin' | 'experienceMax', number | null>
  & { mandatoryRequirements: unknown }

// The database stores an empty optional field as null, which the submit rules would reject.
export function storedRoleToSubmitInput(role: StoredRole) {
  return {
    title: role.title,
    roleFamily: role.roleFamily,
    locationMode: role.locationMode ?? undefined,
    location: role.location ?? undefined,
    experienceMin: role.experienceMin ?? undefined,
    experienceMax: role.experienceMax ?? undefined,
    employmentType: role.employmentType ?? undefined,
    description: role.description,
    roleBrief: role.roleBrief,
    mandatoryRequirements: role.mandatoryRequirements,
    notes: role.notes,
  }
}

export function canEmployerSubmitRole(status: unknown, input: unknown): boolean {
  if (status !== 'DRAFT') return false
  return RoleSubmitInputSchema.safeParse(input).success
}

export function parseRoleDraftInput(input: unknown) {
  return RoleDraftInputSchema.safeParse(input)
}

export function parseRoleSubmitInput(input: unknown) {
  return RoleSubmitInputSchema.safeParse(input)
}

export function validateRoleStatus(status: unknown) {
  return JobRequirementStatusSchema.safeParse(status)
}

export function getValidNextRoleStatuses(status: unknown): RoleStatus[] {
  switch (status) {
    case 'SUBMITTED':
      return ['IN_REVIEW']
    case 'IN_REVIEW':
      return ['APPROVED', 'PAUSED', 'CLOSED']
    case 'PAUSED':
      return ['IN_REVIEW', 'CLOSED']
    case 'APPROVED':
      return ['PAUSED', 'CLOSED']
    case 'CLOSED':
    case 'DRAFT':
    default:
      return []
  }
}

export function canTransitionRoleStatus(previousStatus: unknown, nextStatus: unknown): boolean {
  return validateRoleStatus(previousStatus).success
    && validateRoleStatus(nextStatus).success
    && getValidNextRoleStatuses(previousStatus).includes(nextStatus as RoleStatus)
}

export type RoleStatus = z.infer<typeof JobRequirementStatusSchema>

export const OpsRoleStatusTransitionSchema = z.object({
  roleId: z.string().trim().min(1).max(128),
  nextStatus: z.enum(['IN_REVIEW', 'APPROVED', 'PAUSED', 'CLOSED']),
  note: z.string().trim().max(500).optional(),
})

export type OpsRoleStatusTransitionInput = z.infer<typeof OpsRoleStatusTransitionSchema>
