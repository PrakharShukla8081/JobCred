import { z } from 'zod'

export const Role = ['ADMIN', 'REVIEWER', 'EMPLOYER', 'CANDIDATE'] as const
export type Role = (typeof Role)[number]
export const RoleSchema = z.enum(Role)

export const EvidenceStatus = [
  'SELF_REPORTED',
  'DOCUMENT_SUPPORTED',
  'ASSESSED',
  'NEEDS_CORRECTION',
] as const
export type EvidenceStatus = (typeof EvidenceStatus)[number]
export const EvidenceStatusSchema = z.enum(EvidenceStatus)

export const MatchBand = ['STRONG', 'PARTIAL', 'INSUFFICIENT_EVIDENCE'] as const
export type MatchBand = (typeof MatchBand)[number]
export const MatchBandSchema = z.enum(MatchBand)

export const ConsentStage = ['PROCESSING', 'SHARING'] as const
export type ConsentStage = (typeof ConsentStage)[number]
export const ConsentStageSchema = z.enum(ConsentStage)

export const EngagementStatus = [
  'DISCOVERED',
  'INVITED',
  'CONSENTED',
  'REVIEWED',
  'SHORTLISTED',
  'DECLINED',
  'WITHDRAWN',
] as const
export type EngagementStatus = (typeof EngagementStatus)[number]
export const EngagementStatusSchema = z.enum(EngagementStatus)

export const LeadType = ['employer_pilot', 'contact', 'partnership', 'candidate_interest'] as const
export type LeadType = (typeof LeadType)[number]
export const LeadTypeSchema = z.enum(LeadType)

export const RoleLabels = {
  ADMIN: 'Admin',
  REVIEWER: 'Reviewer',
  EMPLOYER: 'Employer',
  CANDIDATE: 'Candidate',
} satisfies Record<Role, string>

export const EvidenceStatusLabels = {
  SELF_REPORTED: 'Self-reported',
  DOCUMENT_SUPPORTED: 'Document-supported',
  ASSESSED: 'Assessed',
  NEEDS_CORRECTION: 'Needs correction',
} satisfies Record<EvidenceStatus, string>

export const MatchBandLabels = {
  STRONG: 'Strong match',
  PARTIAL: 'Partial match',
  INSUFFICIENT_EVIDENCE: 'Insufficient evidence',
} satisfies Record<MatchBand, string>

export const ConsentStageLabels = {
  PROCESSING: 'Processing',
  SHARING: 'Sharing',
} satisfies Record<ConsentStage, string>

export const EngagementStatusLabels = {
  DISCOVERED: 'Discovered',
  INVITED: 'Invited',
  CONSENTED: 'Consented',
  REVIEWED: 'Reviewed',
  SHORTLISTED: 'Shortlisted',
  DECLINED: 'Declined',
  WITHDRAWN: 'Withdrawn',
} satisfies Record<EngagementStatus, string>

export const LeadTypeLabels = {
  employer_pilot: 'Employer pilot',
  contact: 'Contact',
  partnership: 'Partnership',
  candidate_interest: 'Candidate interest',
} satisfies Record<LeadType, string>

export const JobRequirementStatus = ['DRAFT', 'SUBMITTED', 'IN_REVIEW', 'APPROVED', 'PAUSED', 'CLOSED'] as const
export type JobRequirementStatus = (typeof JobRequirementStatus)[number]
export const JobRequirementStatusSchema = z.enum(JobRequirementStatus)

export const RoleRubricStatus = ['DRAFT', 'APPROVED', 'SUPERSEDED'] as const
export type RoleRubricStatus = (typeof RoleRubricStatus)[number]
export const RoleRubricStatusSchema = z.enum(RoleRubricStatus)

export const RubricSkillType = ['must', 'preferred', 'transferable'] as const
export type RubricSkillType = (typeof RubricSkillType)[number]
export const RubricSkillTypeSchema = z.enum(RubricSkillType)

export const RoleRubricSkillSchema = z.object({
  name: z.string().trim().min(1).max(160),
  type: RubricSkillTypeSchema,
  level: z.string().trim().min(1).max(80).optional(),
  importance: z.number().int().min(1).max(5).optional(),
  rationale: z.string().trim().max(1000).optional(),
  source: z.enum(['AI_PROPOSED', 'MANUAL', 'REVIEWER_EDITED']),
})
export type RoleRubricSkill = z.infer<typeof RoleRubricSkillSchema>
export const RoleRubricSkillsSchema = z.array(RoleRubricSkillSchema)

// Draft wording: needs legal review before production.
export const PROCESSING_NOTICE_VERSION = 'draft-2026-12'
