import type { Metadata } from 'next'

import { AddReviewerForm } from '@/components/admin/add-reviewer-form'
import { ConfirmAction } from '@/components/admin/confirm-action'
import { statusLabel } from '@/lib/status'
import { getStaff } from '@/server/staff'

export const metadata: Metadata = { title: 'Team | JobCred', robots: { index: false, follow: false } }

export default async function AdminTeamPage() {
  const staff = await getStaff()
  if (!staff) return null

  return (
    <section className="admin-empty-card" aria-labelledby="team-heading">
      <h1 id="team-heading">Team</h1>
      <p>Reviewers can open the role queue and review candidates. Admin access is not given here.</p>
      <AddReviewerForm />
      <h2>People with access</h2>
      <ul>{staff.map((person) => (
        <li key={person.id}>
          <strong>{person.name}</strong> <span className="role-status-badge">{statusLabel(person.role)}</span><p>{person.email}. Two-step sign-in is {person.twoFactorEnabled ? 'on' : 'off'}.</p>
          {person.role === 'REVIEWER' && <div className="row-actions"><ConfirmAction action={{ kind: 'revoke', email: person.email }} label="Remove access" /></div>}
        </li>
      ))}</ul>
    </section>
  )
}
