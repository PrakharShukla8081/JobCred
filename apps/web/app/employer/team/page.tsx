import type { Metadata } from 'next'
import { redirect } from 'next/navigation'

import { InviteMemberForm, TeamAction } from '@/components/employers/team-forms'
import { getMyTeam } from '@/server/organizations/operations'

export const metadata: Metadata = { title: 'Team | JobCred', robots: { index: false, follow: false } }

const ROLE_LABELS: Record<string, string> = { owner: 'Owner', admin: 'Admin', member: 'Member' }

export default async function EmployerTeamPage() {
  const team = await getMyTeam()
  if (!team.ok) {
    if (team.error === 'UNAUTHENTICATED') redirect('/sign-in?redirect=%2Femployer%2Fteam')
    return (
      <main className="auth-page" id="main-content" tabIndex={-1}><section className="auth-shell"><div className="auth-card">
        <h1>{team.error === 'NOT_FOUND' ? 'Organization pending.' : 'Access denied.'}</h1>
        <p className="pilot-form-message pilot-form-message-error" role="alert">{team.error === 'NOT_FOUND' ? 'You are not part of an organization yet.' : 'You do not have permission to view this team.'}</p>
      </div></section></main>
    )
  }

  return (
    <main className="auth-page employer-role-page" id="main-content" tabIndex={-1}>
      <section className="employer-role-shell">
        <span className="eyebrow"><span className="eyebrow-dot" />{team.organization}</span>
        <h1>Team.</h1>
        <div className="admin-empty-card">
          <h2>People</h2>
          <p>Everyone here can open your roles and shortlist reports. Owners and admins can also invite and remove people.</p>
          <ul>{team.members.map((person) => (
            <li key={person.id}>
              <strong>{person.name}</strong> · {person.email} · {ROLE_LABELS[person.role] ?? person.role}
              {person.removable && <div className="row-actions"><TeamAction kind="remove" id={person.id} label="Remove" /></div>}
            </li>
          ))}</ul>
          {team.canManage && (
            <>
              <h2>Invite someone</h2>
              <InviteMemberForm />
              {team.invitations.length > 0 && (
                <>
                  <h2>Waiting to join</h2>
                  <ul>{team.invitations.map((item) => (
                    <li key={item.id}>
                      {item.email} · {ROLE_LABELS[item.role] ?? item.role} · link works until {item.expiresAt.toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}
                      <div className="row-actions"><TeamAction kind="cancel" id={item.id} label="Cancel invitation" /></div>
                    </li>
                  ))}</ul>
                </>
              )}
            </>
          )}
        </div>
      </section>
    </main>
  )
}
