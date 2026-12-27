import { z } from 'zod'

export const DATA_REQUEST_TYPES = ['CORRECTION', 'DELETION'] as const
export const DATA_REQUEST_STATUSES = ['OPEN', 'IN_PROGRESS', 'COMPLETED', 'REJECTED'] as const
export type DataRequestStatus = (typeof DATA_REQUEST_STATUSES)[number]

export const DataRequestSchema = z.object({
  type: z.enum(DATA_REQUEST_TYPES),
  details: z.string().trim().min(1).max(2000),
}).strict()

const NEXT: Record<DataRequestStatus, readonly DataRequestStatus[]> = {
  OPEN: ['IN_PROGRESS', 'REJECTED'],
  IN_PROGRESS: ['COMPLETED', 'REJECTED'],
  COMPLETED: [],
  REJECTED: [],
}

export const nextRequestStatuses = (status: string) => NEXT[status as DataRequestStatus] ?? []

export const DataRequestUpdateSchema = z.object({
  requestId: z.string().min(1).max(128),
  nextStatus: z.enum(DATA_REQUEST_STATUSES),
  note: z.string().trim().max(1000),
}).strict().refine((value) => !['COMPLETED', 'REJECTED'].includes(value.nextStatus) || value.note.length > 0, {
  message: 'A note is required to close a request.',
})
