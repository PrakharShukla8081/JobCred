import { z } from 'zod'

const lines = z.array(z.string().trim().min(1).max(500)).max(30)

export const ProfileInputSchema = z.object({
  headline: z.string().trim().max(160),
  experience: lines,
  education: lines,
  projects: lines,
}).strict()

export const SkillNameSchema = z.object({ name: z.string().trim().min(1).max(160) }).strict()

export const EVIDENCE_LABELS: Record<string, string> = {
  SELF_REPORTED: 'Self-reported',
  DOCUMENT_SUPPORTED: 'Document-supported',
  ASSESSED: 'Assessed',
  NEEDS_CORRECTION: 'Needs correction',
}
