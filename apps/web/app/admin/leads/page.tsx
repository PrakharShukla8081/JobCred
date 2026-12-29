import type { Metadata } from 'next'
import { desc } from 'drizzle-orm'
import { LeadTypeLabels } from '@jobcred/shared'

import { db } from '@/lib/db'
import * as schema from '@/lib/db/schema'
import { ADMIN_ONLY, requireRole } from '@/server/auth-guard'

export const metadata: Metadata = { title: 'Leads | JobCred', robots: { index: false, follow: false } }

export default async function AdminLeadsPage() {
  if (!(await requireRole(ADMIN_ONLY)).ok) return null
  const leads = await db.select().from(schema.leads).orderBy(desc(schema.leads.createdAt)).limit(100)

  return (
    <section className="admin-empty-card" aria-labelledby="leads-heading">
      <h1 id="leads-heading">Leads</h1>
      <p>The newest 100 website requests. An email alert is sent only when LEADS_NOTIFY_EMAIL is set.</p>
      {leads.length === 0 ? <p>No leads yet.</p> : (
        <ul>{leads.map((lead) => (
          <li key={lead.id}>
            <strong>{lead.name}</strong> <span className="role-status-badge">{LeadTypeLabels[lead.type]}</span>
            <p>{lead.email}, {lead.createdAt.toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}</p>
            <p>{[lead.company || lead.organization, lead.roleToHire, lead.roleFamily, lead.hiringVolume && `Hiring: ${lead.hiringVolume}`, lead.partnershipType].filter(Boolean).join(', ')}</p>
            {lead.message && <p>{lead.message}</p>}
          </li>
        ))}</ul>
      )}
    </section>
  )
}
