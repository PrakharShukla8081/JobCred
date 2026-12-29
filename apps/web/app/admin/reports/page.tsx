import type { Metadata } from 'next'
import { JobRequirementStatus } from '@jobcred/shared'

import { statusLabel } from '@/lib/status'
import { getReportOptions, getRoleReport, REPORT_COLUMNS } from '@/server/reporting'
import { ReportFilterSchema } from '@/server/reporting-policy'

export const metadata: Metadata = { title: 'Reports | JobCred', robots: { index: false, follow: false } }

export default async function ReportsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const filters = ReportFilterSchema.parse(await searchParams)
  const [report, options] = await Promise.all([getRoleReport(filters), getReportOptions()])
  if (!report || !options) return null
  const query = new URLSearchParams(Object.entries(filters).filter((entry): entry is [string, string] => Boolean(entry[1]))).toString()

  return (
    <section className="admin-content" aria-labelledby="reports-heading">
      <h1 id="reports-heading">Role report</h1>
      <form className="pilot-form admin-empty-card" method="get">
        <div className="pilot-field"><label htmlFor="from">Created from</label><input id="from" name="from" type="date" defaultValue={filters.from} /></div>
        <div className="pilot-field"><label htmlFor="to">Created to</label><input id="to" name="to" type="date" defaultValue={filters.to} /></div>
        <div className="pilot-field">
          <label htmlFor="organization">Employer</label>
          <select id="organization" name="organization" defaultValue={filters.organization ?? ''}>
            <option value="">All</option>
            {options.organizations.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
          </select>
        </div>
        <div className="pilot-field">
          <label htmlFor="family">Role family</label>
          <select id="family" name="family" defaultValue={filters.family ?? ''}>
            <option value="">All</option>
            {options.families.map((name) => <option key={name} value={name}>{name}</option>)}
          </select>
        </div>
        <div className="pilot-field">
          <label htmlFor="status">Role status</label>
          <select id="status" name="status" defaultValue={filters.status ?? ''}>
            <option value="">All</option>
            {JobRequirementStatus.map((value) => <option key={value} value={value}>{statusLabel(value)}</option>)}
          </select>
        </div>
        <button className="button button-primary" type="submit">Apply filters</button>
      </form>

      <p>{report.rows.length} {report.rows.length === 1 ? 'role' : 'roles'}. <a className="text-link" href={`/api/admin/report${query ? `?${query}` : ''}`}>Download CSV</a></p>
      {report.rows.length > 0 && (
        <div className="admin-report-table" tabIndex={0} role="region" aria-label="Role report table">
          <table>
            <thead><tr>{REPORT_COLUMNS.map((name) => <th key={name} scope="col">{name}</th>)}</tr></thead>
            <tbody>{report.rows.map((row, index) => <tr key={index}>{row.map((value, column) => <td key={column} data-label={REPORT_COLUMNS[column]}>{typeof value === 'string' && /status/i.test(REPORT_COLUMNS[column]) ? statusLabel(value) : value}</td>)}</tr>)}</tbody>
          </table>
        </div>
      )}
    </section>
  )
}
