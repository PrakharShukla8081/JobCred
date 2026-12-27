import { randomUUID } from 'node:crypto'
import { PROCESSING_NOTICE_VERSION } from '@jobcred/shared'
import { betterAuth } from 'better-auth'
import { drizzleAdapter } from 'better-auth/adapters/drizzle'
import { organization } from 'better-auth/plugins'

import { db } from '@/lib/db'
import * as schema from '@/lib/db/schema'
import { authEmailSender } from './email'
import { assertProcessingConsent, canCreateOrganization, resolvePublicSignupRole } from './auth-policy'
import { writeAuditEvent } from './audit'

export const auth = betterAuth({
  baseURL: process.env.BETTER_AUTH_URL?.trim() || 'http://localhost:3000',
  secret: process.env.BETTER_AUTH_SECRET?.trim() || undefined,
  database: drizzleAdapter(db, {
    provider: 'pg',
    schema,
  }),
  emailAndPassword: {
    enabled: true,
    requireEmailVerification: true,
    minPasswordLength: 12,
    maxPasswordLength: 128,
    revokeSessionsOnPasswordReset: true,
    sendResetPassword: async ({ user, url }) => {
      await authEmailSender.send({
        kind: 'password-reset',
        to: user.email,
        url,
      })
    },
  },
  emailVerification: {
    sendOnSignUp: true,
    sendOnSignIn: true,
    expiresIn: 60 * 60,
    sendVerificationEmail: async ({ user, url }) => {
      await authEmailSender.send({
        kind: 'verification',
        to: user.email,
        url,
      })
    },
  },
  user: {
    additionalFields: {
      role: {
        type: 'string',
        required: true,
        defaultValue: 'CANDIDATE',
        input: false,
      },
    },
  },
  databaseHooks: {
    user: {
      create: {
        before: async (user, context) => {
          const requestBody = context?.body as { role?: unknown; noticeVersion?: unknown } | undefined
          assertProcessingConsent(requestBody?.noticeVersion)
          const role = resolvePublicSignupRole(requestBody?.role)

          return {
            data: {
              ...user,
              role,
            },
          }
        },
        after: async (user) => {
          const actorRole = typeof user.role === 'string' ? user.role : 'CANDIDATE'
          await writeAuditEvent({
            organizationId: null,
            actorUserId: user.id,
            actorRole,
            organizationRole: null,
            action: 'USER_CREATED',
            entityType: 'user',
            entityId: user.id,
            subjectUserId: user.id,
            result: 'SUCCESS',
            metadata: {},
          })
          await db.transaction(async (tx) => {
            const consentId = randomUUID()
            await tx.insert(schema.consentRecord).values({
              id: consentId,
              userId: user.id,
              stage: 'PROCESSING',
              purpose: 'ACCOUNT_AND_PROFILE',
              noticeVersion: PROCESSING_NOTICE_VERSION,
              channel: 'WEB_SIGNUP',
            })
            await writeAuditEvent({
              actorUserId: user.id,
              actorRole,
              action: 'CONSENT_PROCESSING_GRANTED',
              entityType: 'consent_record',
              entityId: consentId,
              subjectUserId: user.id,
              result: 'SUCCESS',
              metadata: { noticeVersion: PROCESSING_NOTICE_VERSION },
            }, tx as never)
          })
        },
      },
    },
  },
  rateLimit: {
    enabled: true,
    // Shared by all server instances. Client IP header settings depend on the hosting provider.
    storage: 'database',
    window: 60,
    max: 30,
    customRules: {
      '/sign-up/email': { window: 60 * 15, max: 5 },
      '/sign-in/email': { window: 60 * 15, max: 10 },
      '/request-password-reset': { window: 60 * 15, max: 5 },
      '/send-verification-email': { window: 60 * 15, max: 5 },
      '/reset-password': { window: 60 * 15, max: 5 },
    },
  },
  plugins: [
    organization({
      allowUserToCreateOrganization: async (user) => canCreateOrganization(user.role),
      disableOrganizationDeletion: true,
      invitationExpiresIn: 60 * 60 * 48,
      requireEmailVerificationOnInvitation: true,
      sendInvitationEmail: async (data) => {
        await authEmailSender.send({
          kind: 'invitation',
          to: data.email,
          url: `${process.env.BETTER_AUTH_URL ?? 'http://localhost:3000'}/accept-invitation?id=${encodeURIComponent(data.invitation.id)}`,
        })
      },
      schema: {
        organization: {
          additionalFields: {
            status: {
              type: 'string',
              required: true,
              defaultValue: 'PENDING_APPROVAL',
              input: false,
            },
          },
        },
      },
    }),
  ],
})
