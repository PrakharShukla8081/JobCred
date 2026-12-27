import { JobRequirementStatus } from '@jobcred/shared'
import { z } from 'zod'

const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine((value) => !Number.isNaN(Date.parse(value)))
// A bad or empty filter is ignored, so a hand-edited link still opens the report.
const optional = <T extends z.ZodType>(schema: T) => schema.optional().catch(undefined)

export const ReportFilterSchema = z.object({
  from: optional(date),
  to: optional(date),
  family: optional(z.string().trim().min(1).max(160)),
  organization: optional(z.string().min(1).max(128)),
  status: optional(z.enum(JobRequirementStatus)),
})
export type ReportFilters = z.infer<typeof ReportFilterSchema>

// Dates are read as India calendar days.
export const dayStart = (day: string) => new Date(`${day}T00:00:00+05:30`)
export const dayAfter = (day: string) => new Date(dayStart(day).getTime() + 24 * 60 * 60 * 1000)

// A leading =, +, - or @ would run as a formula when the file is opened in a spreadsheet.
function cell(value: string | number) {
  const text = String(value)
  const safe = /^[=+\-@\t\r]/.test(text) ? `'${text}` : text
  return `"${safe.replaceAll('"', '""')}"`
}

export const toCsv = (rows: (string | number)[][]) => rows.map((row) => row.map(cell).join(',')).join('\r\n')
