import type { Metadata } from 'next'
import { redirect } from 'next/navigation'

import { BillingForm } from '@/components/admin/billing-form'
import { statusLabel } from '@/lib/status'
import { getBillingRows } from '@/server/billing'

export const metadata: Metadata = { title: 'Billing | JobCred', robots: { index: false, follow: false } }

export default async function AdminBillingPage() {
  const rows = await getBillingRows()
  if (!rows) redirect('/sign-in?redirect=%2Fadmin%2Fbilling')

  return (
    <section className="admin-empty-card" aria-labelledby="billing-heading">
      <h1 id="billing-heading">Billing</h1>
      <p>A manual record of pilot fees. No payment is taken or processed here. Shows the newest 100 submitted roles.</p>
      {rows.length === 0 ? <p>No submitted roles yet.</p> : (
        <ul>{rows.map((row) => (
          <li key={row.roleId}>
            <strong>{row.title}</strong><p>{row.organization}. Role is {statusLabel(row.roleStatus).toLowerCase()}.</p>
            <BillingForm
              roleId={row.roleId}
              feeInr={row.billing?.feeInr}
              invoiceReference={row.billing?.invoiceReference}
              status={row.billing?.status}
            />
          </li>
        ))}</ul>
      )}
    </section>
  )
}
