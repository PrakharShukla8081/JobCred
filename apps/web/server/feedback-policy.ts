import { z } from 'zod'

// Assumption until the client confirms. These are the employer's own decisions; nothing sets them automatically.
export const FEEDBACK_STAGES = {
  INTERESTED: 'Interested',
  INTERVIEW: 'Interviewing',
  ON_HOLD: 'On hold',
  OFFER: 'Offer made',
  HIRED: 'Hired',
  NOT_PROCEEDING: 'Not proceeding',
} as const

export type FeedbackStage = keyof typeof FEEDBACK_STAGES

export const FeedbackSchema = z.object({
  roleId: z.string().min(1).max(128),
  candidateId: z.string().min(1).max(128),
  stage: z.enum(Object.keys(FEEDBACK_STAGES) as [FeedbackStage, ...FeedbackStage[]]),
  comment: z.string().trim().max(1000),
}).strict()

export const stageLabel = (stage: string) => FEEDBACK_STAGES[stage as FeedbackStage] ?? stage
