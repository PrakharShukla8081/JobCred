import { z } from 'zod'

const id = z.string().min(1).max(128)

// ASSESSED is deliberately missing: only a real assessment may set it.
export const EvidenceSchema = z.object({
  roleId: id,
  candidateId: id,
  skillId: id,
  status: z.enum(['SELF_REPORTED', 'DOCUMENT_SUPPORTED', 'NEEDS_CORRECTION']),
  note: z.string().trim().min(1).max(500),
}).strict()
