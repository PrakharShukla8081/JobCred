import { writeAuditEvent } from '@/server/audit'
import { getRoleReport, REPORT_COLUMNS } from '@/server/reporting'
import { ReportFilterSchema, toCsv } from '@/server/reporting-policy'

export async function GET(request: Request) {
  const filters = ReportFilterSchema.parse(Object.fromEntries(new URL(request.url).searchParams))
  const report = await getRoleReport(filters)
  if (!report) return Response.json({ error: 'FORBIDDEN' }, { status: 403 })

  await writeAuditEvent({
    actorUserId: report.actor.id, actorRole: report.actor.role, action: 'REPORT_EXPORTED',
    entityType: 'role_report', result: 'SUCCESS', metadata: { rows: report.rows.length, filters },
  })

  // The byte order mark lets Excel read non-English names correctly.
  return new Response(`\uFEFF${toCsv([REPORT_COLUMNS, ...report.rows])}`, {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': 'attachment; filename="jobcred-roles.csv"',
      'Cache-Control': 'private, no-store',
      'X-Content-Type-Options': 'nosniff',
    },
  })
}
