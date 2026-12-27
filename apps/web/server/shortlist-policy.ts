import { z } from 'zod'

const id = z.string().min(1).max(128)

export const SHARING_NOTICE_VERSION = 'sharing-draft-v1'
export const ShortlistItemSchema = z.object({ roleId: id, candidateId: id }).strict()
export const SharingSchema = z.object({ roleId: id, allow: z.boolean() }).strict()

// A shortlist can be approved only when it has candidates and every one has allowed sharing.
export function canApprove(items: { hasProcessing: boolean; hasSharing: boolean }[]) {
  return items.length > 0 && items.every((item) => item.hasProcessing && item.hasSharing)
}
