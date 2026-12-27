// Not a 'use server' file. Callers get nothing unless they are an admin.
import { and, asc, count, desc, eq, gte, inArray, lt } from 'drizzle-orm'

import { db } from '@/lib/db'
import * as schema from '@/lib/db/schema'
import { ADMIN_ONLY, requireRole } from '@/server/auth-guard'
import { dayAfter, dayStart, type ReportFilters } from './reporting-policy'

export const REPORT_COLUMNS = ['Organization', 'Role', 'Role family', 'Status', 'Created', 'Submitted', 'In pipeline', 'Reviewed', 'Shortlisted', 'Shortlist status', 'Shortlist approved']

const day = (value: Date | null) => value ? value.toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' }) : ''

export async function getRoleReport(filters: ReportFilters) {
  const guard = await requireRole(ADMIN_ONLY)
  if (!guard.ok) return null

  const roles = await db.select({ role: schema.jobRequirement, organization: schema.organization.name, shortlist: schema.shortlist })
    .from(schema.jobRequirement)
    .innerJoin(schema.organization, eq(schema.jobRequirement.organizationId, schema.organization.id))
    .leftJoin(schema.shortlist, eq(schema.shortlist.jobRequirementId, schema.jobRequirement.id))
    .where(and(
      filters.from ? gte(schema.jobRequirement.createdAt, dayStart(filters.from)) : undefined,
      filters.to ? lt(schema.jobRequirement.createdAt, dayAfter(filters.to)) : undefined,
      filters.family ? eq(schema.jobRequirement.roleFamily, filters.family) : undefined,
      filters.organization ? eq(schema.jobRequirement.organizationId, filters.organization) : undefined,
      filters.status ? eq(schema.jobRequirement.status, filters.status) : undefined,
    ))
    .orderBy(desc(schema.jobRequirement.createdAt))

  const ids = roles.map((item) => item.role.id)
  const pipeline = ids.length === 0 ? [] : await db.select({ roleId: schema.roleCandidate.jobRequirementId, stage: schema.roleCandidate.stage, total: count() })
    .from(schema.roleCandidate)
    .where(inArray(schema.roleCandidate.jobRequirementId, ids))
    .groupBy(schema.roleCandidate.jobRequirementId, schema.roleCandidate.stage)
  const listed = ids.length === 0 ? [] : await db.select({ roleId: schema.shortlist.jobRequirementId, total: count() })
    .from(schema.shortlistItem)
    .innerJoin(schema.shortlist, eq(schema.shortlistItem.shortlistId, schema.shortlist.id))
    .where(inArray(schema.shortlist.jobRequirementId, ids))
    .groupBy(schema.shortlist.jobRequirementId)

  const rows = roles.map(({ role, organization, shortlist }) => {
    const stages = pipeline.filter((item) => item.roleId === role.id)
    return [
      organization, role.title, role.roleFamily, role.status, day(role.createdAt), day(role.submittedAt),
      stages.reduce((sum, item) => sum + item.total, 0),
      stages.find((item) => item.stage === 'REVIEWED')?.total ?? 0,
      listed.find((item) => item.roleId === role.id)?.total ?? 0,
      shortlist?.status ?? '', day(shortlist?.approvedAt ?? null),
    ]
  })

  return { actor: guard.context.user, rows }
}

export async function getReportOptions() {
  if (!(await requireRole(ADMIN_ONLY)).ok) return null
  const organizations = await db.select({ id: schema.organization.id, name: schema.organization.name })
    .from(schema.organization).orderBy(asc(schema.organization.name))
  const families = await db.selectDistinct({ name: schema.jobRequirement.roleFamily })
    .from(schema.jobRequirement).orderBy(asc(schema.jobRequirement.roleFamily))
  return { organizations, families: families.map((item) => item.name) }
}
