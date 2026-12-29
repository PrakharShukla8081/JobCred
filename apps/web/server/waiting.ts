// Not a 'use server' file: only pages and the workspace menu read these counts.
import { cache } from 'react'
import { count, eq, gt, inArray } from 'drizzle-orm'

import { db } from '@/lib/db'
import * as schema from '@/lib/db/schema'
import { ADMIN_ONLY, OPS_ROLES, requireRole } from '@/server/auth-guard'
import { getMySharingRequests } from '@/server/shortlist'

export const getWaitingRoles = cache(async () => {
  const [row] = await db.select({ total: count() }).from(schema.jobRequirement).where(inArray(schema.jobRequirement.status, ['SUBMITTED', 'IN_REVIEW']))
  return row.total
})

export const getAdminWaiting = cache(async () => {
  const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
  const [roles, [requests], [emails], [leads], [organizations]] = await Promise.all([
    getWaitingRoles(),
    db.select({ total: count() }).from(schema.dataRequest).where(inArray(schema.dataRequest.status, ['OPEN', 'IN_PROGRESS'])),
    db.select({ total: count() }).from(schema.notification).where(inArray(schema.notification.status, ['FAILED', 'PENDING'])),
    db.select({ total: count() }).from(schema.leads).where(gt(schema.leads.createdAt, weekAgo)),
    db.select({ total: count() }).from(schema.organization).where(eq(schema.organization.status, 'PENDING_APPROVAL')),
  ])
  return { roles, requests: requests.total, emails: emails.total, leads: leads.total, organizations: organizations.total }
})

// Things waiting for this person, by menu address.
export async function getMenuCounts(role: string): Promise<Record<string, number>> {
  if (role === 'CANDIDATE') {
    return { '/candidate/privacy': (await getMySharingRequests()).filter((item) => !item.allowed).length }
  }
  if (role === 'REVIEWER' && (await requireRole(OPS_ROLES)).ok) return { '/ops/roles': await getWaitingRoles() }
  if (role === 'ADMIN' && (await requireRole(ADMIN_ONLY)).ok) {
    const waiting = await getAdminWaiting()
    return { '/ops/roles': waiting.roles, '/admin/requests': waiting.requests, '/admin/notifications': waiting.emails }
  }
  return {}
}
