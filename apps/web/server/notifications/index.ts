// Not a 'use server' file: nothing here may be callable from the browser.
import { randomUUID } from 'node:crypto'
import { and, eq } from 'drizzle-orm'
import { after } from 'next/server'

import { db } from '@/lib/db'
import * as schema from '@/lib/db/schema'
import { sendViaResend } from '@/server/email'
import { renderTemplate, type TemplateName } from './templates'

const baseUrl = () => process.env.BETTER_AUTH_URL?.trim() || 'http://localhost:3000'

type Recipient = { id: string; email: string }

// A failed email is recorded and never fails the action that caused it.
export async function deliver(template: TemplateName, recipient: Recipient, input: { roleTitle: string; organization: string; path: string }) {
  const mail = renderTemplate(template, { ...input, url: `${baseUrl()}${input.path}` })
  const id = randomUUID()
  await db.insert(schema.notification).values({ id, userId: recipient.id, template, templateVersion: mail.version })

  let error: string | null = null
  try {
    if (process.env.NODE_ENV === 'production') await sendViaResend({ to: recipient.email, subject: mail.subject, text: mail.text })
    else console.info(`[JobCred ${template}] ${baseUrl()}${input.path}`)
  } catch (cause) {
    error = cause instanceof Error && cause.message.startsWith('EMAIL_HTTP_') ? cause.message : 'SEND_FAILED'
  }
  await db.update(schema.notification)
    .set(error ? { status: 'FAILED', error } : { status: 'SENT', sentAt: new Date() })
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
  await deliver('sharing-request', recipient, { roleTitle: role.title, organization: role.organization, path: '/candidate/privacy' })
}

export async function sendShortlistReady(roleId: string) {
  const role = await roleSummary(roleId)
  if (!role || role.organizationStatus === 'SUSPENDED') return
  const members = await db.select({ id: schema.user.id, email: schema.user.email })
    .from(schema.member)
    .innerJoin(schema.user, eq(schema.member.userId, schema.user.id))
    .where(and(eq(schema.member.organizationId, role.organizationId), eq(schema.user.role, 'EMPLOYER'), eq(schema.user.emailVerified, true)))
  for (const member of members) {
    await deliver('shortlist-ready', member, { roleTitle: role.title, organization: role.organization, path: `/employer/roles/${roleId}/report` })
  }
}

// Runs after the response, so the person who clicked does not wait for the email provider.
export function notifyLater(task: () => Promise<void>) {
  after(() => task().catch(() => console.error('[JobCred notification] could not be processed')))
}
