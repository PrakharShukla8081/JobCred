import { z } from 'zod'

export const PIPELINE_STAGES = ['ADDED', 'IN_REVIEW', 'REVIEWED'] as const
export const STAGE_LABELS: Record<string, string> = { ADDED: 'Added', IN_REVIEW: 'In review', REVIEWED: 'Reviewed' }

const id = z.string().min(1).max(128)
export const AddCandidateSchema = z.object({ roleId: id, candidateId: id }).strict()
export const StageSchema = z.object({ roleId: id, candidateId: id, stage: z.enum(PIPELINE_STAGES) }).strict()

// Candidates can be worked on only for roles that have been submitted and are still open.
export const isWorkableRole = (status: string) => ['SUBMITTED', 'IN_REVIEW', 'APPROVED'].includes(status)

// What the team does next for a candidate, in plain words.
export function nextStep(stage: string, hasReviewer: boolean, shortlist: 'NONE' | 'WAITING' | 'SHARED') {
  if (shortlist === 'SHARED') return 'Sharing allowed'
  if (shortlist === 'WAITING') return 'Waiting for the candidate'
  if (stage === 'REVIEWED') return 'Decide on the shortlist'
  return hasReviewer ? 'Write the review' : 'Assign a reviewer'
}

// Short code shown instead of name and email.
export const candidateCode = (candidateId: string) => `C-${candidateId.replaceAll('-', '').slice(0, 8).toUpperCase()}`

export const SearchSchema = z.object({
  skill: z.string().trim().max(160).catch(''),
  keyword: z.string().trim().max(160).catch(''),
})

export function matchesSearch(item: { headline: string; skills: string[] }, search: z.infer<typeof SearchSchema>) {
  const skill = search.skill.toLowerCase()
  const keyword = search.keyword.toLowerCase()
  return (!skill || item.skills.some((value) => value.toLowerCase() === skill))
    && (!keyword || item.headline.toLowerCase().includes(keyword))
}
