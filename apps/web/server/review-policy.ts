import { z } from 'zod'

const id = z.string().min(1).max(128)

export const AssignSchema = z.object({ roleId: id, candidateId: id, reviewerUserId: id }).strict()

export const ReviewSchema = z.object({
  roleId: id,
  candidateId: id,
  ratings: z.array(z.object({
    skill: z.string().min(1).max(160),
    rating: z.number().int().min(1).max(5),
    note: z.string().trim().min(1).max(500),
  }).strict()).max(50),
  summary: z.string().trim().min(1).max(2000),
}).strict()

// Every rubric skill must be rated exactly once.
export function coversRubric(rubricSkills: { name: string }[], ratings: { skill: string }[]) {
  const rated = new Set(ratings.map((item) => item.skill))
  return rated.size === ratings.length && ratings.length === rubricSkills.length && rubricSkills.every((item) => rated.has(item.name))
}

// An admin may assign anyone on the ops team. A reviewer may only claim an unassigned candidate.
export function canAssign(actor: { id: string; role: string }, current: string | null, target: string) {
  return actor.role === 'ADMIN' || (actor.role === 'REVIEWER' && current === null && target === actor.id)
}
