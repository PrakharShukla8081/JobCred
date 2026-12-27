import { z } from 'zod'

export const BILLING_STATUSES = ['NOT_INVOICED', 'INVOICED', 'PAID', 'WAIVED'] as const
export type BillingStatus = (typeof BILLING_STATUSES)[number]

export const BILLING_STATUS_LABELS: Record<BillingStatus, string> = {
  NOT_INVOICED: 'Not invoiced',
  INVOICED: 'Invoiced',
  PAID: 'Paid',
  WAIVED: 'Waived',
}

export const MAX_FEE_INR = 10_000_000

// The fee is in whole rupees. An invoiced or paid record needs a fee and an invoice reference.
export const BillingSchema = z.object({
  roleId: z.string().min(1).max(128),
  feeInr: z.string().trim().regex(/^\d+$/).transform(Number).pipe(z.number().int().max(MAX_FEE_INR)),
  invoiceReference: z.string().trim().max(80),
  status: z.enum(BILLING_STATUSES),
}).strict().refine(
  (value) => !['INVOICED', 'PAID'].includes(value.status) || (value.feeInr > 0 && value.invoiceReference.length > 0),
  { message: 'An invoiced or paid record needs a fee and an invoice reference.' },
)
