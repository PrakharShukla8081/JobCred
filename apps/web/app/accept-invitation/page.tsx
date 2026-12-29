import type { Metadata } from 'next'
import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { eq } from 'drizzle-orm'

import { auth } from '@/server/auth'
import { db } from '@/lib/db'
import * as schema from '@/lib/db/schema'
import { evaluateInvitationEligibility, invitationAccountAction, normalizeEmail } from '@/server/organizations/policy'
import { AcceptInvitationButton } from '@/components/auth/accept-invitation-button'

export const metadata: Metadata = {
  title: 'Accept invitation | JobCred',
  robots: { index: false, follow: false },
}

export default async function AcceptInvitationPage({ searchParams }: { searchParams: Promise<{ id?: string }> }) {
  const params = await searchParams
  const session = await auth.api.getSession({ headers: await headers() })

  if (!session) {
    const redirectPath = params.id
      ? `/accept-invitation?id=${encodeURIComponent(params.id)}`
      : '/accept-invitation'
    redirect(`/sign-in?redirect=${encodeURIComponent(redirectPath)}`)
  }

  if (!params.id) {
    return <InvitationState title="Invitation unavailable" message="This invitation link is missing or invalid." />
  }

  const invitation = await db.query.invitation.findFirst({
    where: eq(schema.invitation.id, params.id),
  })

  if (!invitation) {
    return <InvitationState title="Invitation unavailable" message="This invitation is invalid or has already been used." />
  }

  const eligibility = evaluateInvitationEligibility({
    status: invitation.status,
    expiresAt: invitation.expiresAt,
    userEmailVerified: session.user.emailVerified,
    invitationEmail: invitation.email,
    userEmail: session.user.email,
  })

  if (!eligibility.ok) {
    if (!session.user.emailVerified) {
      return <InvitationState title="Email verification required" message="Verify the email address for this account before accepting the invitation." />
    }
    if (normalizeEmail(session.user.email) !== normalizeEmail(invitation.email)) {
      return <InvitationState title="Email mismatch" message="Sign in with the verified email address that received this invitation." />
    }
    if (invitation.status !== 'pending') {
      return <InvitationState title="Invitation already used" message="This invitation is no longer available." />
    }
    return <InvitationState title="Invitation unavailable" message="This invitation is invalid or has expired." />
  }

  const candidateData = await db.query.candidate.findFirst({ where: eq(schema.candidate.userId, session.user.id) })
  if (invitationAccountAction(session.user.role, Boolean(candidateData)) === 'BLOCK') {
    return <InvitationState title="Use a different account" message="This account already has candidate or JobCred staff access, so it cannot join an organization. Ask JobCred to invite another email address." />
  }

  const membership = await db.query.member.findFirst({ where: eq(schema.member.userId, session.user.id) })
  if (membership) {
    return <InvitationState title="Already in an organization" message="This account already belongs to an organization. Ask for the invitation to be sent to another email address." />
  }

  return (
    <main className="auth-page" id="main-content" tabIndex={-1}>
      <section className="auth-shell">
        <div className="auth-card">
          <span className="eyebrow"><span className="eyebrow-dot" />Organization invitation</span>
          <h1>Accept invitation.</h1>
          <p className="auth-intro">Joining with the role {invitation.role}.</p>
          <AcceptInvitationButton invitationId={invitation.id} />
        </div>
      </section>
    </main>
  )
}

function InvitationState({ title, message }: { title: string; message: string }) {
  return (
    <main className="auth-page" id="main-content" tabIndex={-1}>
      <section className="auth-shell">
        <div className="auth-card">
          <span className="eyebrow"><span className="eyebrow-dot" />Organization invitation</span>
          <h1>{title}</h1>
          <p className="pilot-form-message pilot-form-message-error" role="alert">{message}</p>
        </div>
      </section>
    </main>
  )
}
