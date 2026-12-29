// Not a 'use server' file: nothing here may be callable from the browser.
import { randomUUID } from 'node:crypto'
import { and, eq, isNull, lt, or } from 'drizzle-orm'
import { after } from 'next/server'

import { db } from '@/lib/db'
import * as schema from '@/lib/db/schema'
import { sendViaResend } from '@/server/email'
import { renderTemplate, type TemplateName } from './templates'

const baseUrl = () => process.env.BETTER_AUTH_URL?.trim() || 'http://localhost:3000'

type Recipient = { id: string; email: string }

// A failed email is recorded and never fails the action that caused it.
export async function deliver(template: TemplateName, recipient: Recipient, input: { roleId: string; roleTitle: string; organization: string; path: string }, existingId?: string) {
  const mail = renderTemplate(template, { ...input, url: `${baseUrl()}${input.path}` })
  const id = existingId ?? randomUUID()
  if (!existingId) await db.insert(schema.notification).values({ id, userId: recipient.id, template, templateVersion: mail.version, jobRequirementId: input.roleId })

  let error: string | null = null
  try {
    if (process.env.NODE_ENV === 'production') await sendViaResend({ to: recipient.email, subject: mail.subject, text: mail.text })
    else console.info(`[JobCred ${template}] ${baseUrl()}${input.path}`)
  } catch (cause) {
    error = cause instanceof Error && cause.message.startsWith('EMAIL_HTTP_') ? cause.message : 'SEND_FAILED'
  }
  await db.update(schema.notification)
    .set(error ? { status: 'FAILED', error } : { status: 'SENT', error: null, sentAt: new Date() })
    .where(eq(schema.notification.id, id))
}

async function roleSummary(roleId: string) {
  const [role] = await db.select({
    title: schema.jobRequirement.title,
    organizationId: schema.jobRequirement.organizationId,
    organization: schema.organization.name,
    organizationStatus: schema.organization.status,
  })
    .from(schema.jobRequirement)
    .innerJoin(schema.organization, eq(schema.jobRequirement.organizationId, schema.organization.id))
    .where(eq(schema.jobRequirement.id, roleId))
  return role
}

export async function sendSharingRequest(roleId: string, userId: string) {
  const role = await roleSummary(roleId)
  const recipient = await db.query.user.findFirst({ where: eq(schema.user.id, userId) })
  if (!role || !recipient?.emailVerified) return
  await deliver('sharing-request', recipient, { roleId, roleTitle: role.title, organization: role.organization, path: '/candidate/privacy' })
}

export async function sendShortlistReady(roleId: string) {
  const role = await roleSummary(roleId)
  if (!role || role.organizationStatus === 'SUSPENDED') return
  const members = await db.select({ id: schema.user.id, email: schema.user.email })
    .from(schema.member)
    .innerJoin(schema.user, eq(schema.member.userId, schema.user.id))
    .where(and(eq(schema.member.organizationId, role.organizationId), eq(schema.user.role, 'EMPLOYER'), eq(schema.user.emailVerified, true)))
  for (const member of members) {
    await deliver('shortlist-ready', member, { roleId, roleTitle: role.title, organization: role.organization, path: `/employer/roles/${roleId}/report` })
  }
}

// Sends one failed email again, but only if the message is still true for that person.
export async function resendNotification(id: string): Promise<'SENT' | 'FAILED' | 'OUTDATED' | 'NOT_FOUND'> {
  // Claiming the row first stops two clicks from sending two emails.
  const [row] = await db.update(schema.notification).set({ status: 'PENDING', createdAt: new Date() }).where(and(
    eq(schema.notification.id, id),
    or(eq(schema.notification.status, 'FAILED'), and(eq(schema.notification.status, 'PENDING'), lt(schema.notification.createdAt, new Date(Date.now() - 10 * 60 * 1000)))),
  )).returning()
  if (!row) return 'NOT_FOUND'

  const roleId = row.jobRequirementId
  const role = roleId ? await roleSummary(roleId) : undefined
  const recipient = await db.query.user.findFirst({ where: eq(schema.user.id, row.userId) })
  if (!roleId || !role || role.organizationStatus === 'SUSPENDED' || !recipient?.emailVerified || !(await stillApplies(row.template, roleId, role.organizationId, recipient.id))) {
    await db.update(schema.notification).set({ status: 'OUTDATED', error: null }).where(eq(schema.notification.id, id))
    return 'OUTDATED'
  }
  const path = row.template === 'sharing-request' ? '/candidate/privacy' : `/employer/roles/${roleId}/report`
  await deliver(row.template as TemplateName, recipient, { roleId, roleTitle: role.title, organization: role.organization, path }, id)
  const after = await db.query.notification.findFirst({ where: eq(schema.notification.id, id) })
  return after?.status === 'SENT' ? 'SENT' : 'FAILED'
}

async function stillApplies(template: string, roleId: string, organizationId: string, userId: string) {
  if (template === 'shortlist-ready') {
    const [member] = await db.select({ id: schema.member.id }).from(schema.member)
      .innerJoin(schema.shortlist, eq(schema.shortlist.organizationId, schema.member.organizationId))
      .where(and(eq(schema.member.organizationId, organizationId), eq(schema.member.userId, userId), eq(schema.shortlist.jobRequirementId, roleId), eq(schema.shortlist.status, 'APPROVED')))
    return Boolean(member)
  }
  if (template !== 'sharing-request') return false
  const [listed] = await db.select({ id: schema.shortlistItem.id }).from(schema.shortlistItem)
    .innerJoin(schema.roleCandidate, eq(schema.shortlistItem.roleCandidateId, schema.roleCandidate.id))
    .innerJoin(schema.candidate, eq(schema.roleCandidate.candidateId, schema.candidate.id))
    .innerJoin(schema.consentRecord, and(eq(schema.consentRecord.userId, schema.candidate.userId), eq(schema.consentRecord.stage, 'PROCESSING'), isNull(schema.consentRecord.withdrawnAt)))
    .where(and(eq(schema.roleCandidate.jobRequirementId, roleId), eq(schema.candidate.userId, userId)))
  return Boolean(listed)
}

// Tells the team that a website request arrived. It carries no details of the person.
export async function sendLeadAlert() {
  const to = process.env.LEADS_NOTIFY_EMAIL?.trim()
  if (!to) return
  const url = `${baseUrl()}/admin/leads`
  if (process.env.NODE_ENV === 'production') await sendViaResend({ to, subject: 'JobCred: new website request', text: `A new request arrived. Sign in to read it:\n${url}` })
  else console.info(`[JobCred lead-alert] ${url}`)
}

// Runs after the response, so the person who clicked does not wait for the email provider.
export function notifyLater(task: () => Promise<void>) {
  after(() => task().catch(() => console.error('[JobCred notification] could not be processed')))
}
