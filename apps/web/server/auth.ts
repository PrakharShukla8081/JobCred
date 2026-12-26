import { betterAuth } from 'better-auth'
import { drizzleAdapter } from 'better-auth/adapters/drizzle'
import { organization } from 'better-auth/plugins'

import { db } from '@/lib/db'
import * as schema from '@/lib/db/schema'
import { authEmailSender } from './email'
import { canCreateOrganization, resolvePublicSignupRole } from './auth-policy'

const ciBuildSecret = 'ci-build-only-secret-not-for-runtime'

export const auth = betterAuth({
  baseURL: process.env.BETTER_AUTH_URL?.trim() || 'http://localhost:3000',
  secret: process.env.BETTER_AUTH_SECRET?.trim() || (process.env.CI === 'true' ? ciBuildSecret : undefined),
  database: drizzleAdapter(db, {
    provider: 'pg',
    schema,
  }),
  emailAndPassword: {
    enabled: true,
    requireEmailVerification: true,
    minPasswordLength: 12,
    maxPasswordLength: 128,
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
          const requestBody = context?.body as { role?: unknown } | undefined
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
          await db.insert(schema.auditEvent).values({
            id: crypto.randomUUID(),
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
        },
      },
    },
  },
  rateLimit: {
    enabled: true,
    window: 60,
    max: 30,
    customRules: {
      '/sign-up/email': { window: 60 * 15, max: 5 },
      '/sign-in/email': { window: 60 * 15, max: 10 },
      '/forget-password': { window: 60 * 15, max: 5 },
      '/send-verification-email': { window: 60 * 15, max: 5 },
      '/reset-password': { window: 60 * 15, max: 5 },
    },
  },
  plugins: [
    organization({
      allowUserToCreateOrganization: async (user) => canCreateOrganization(user.role),
      creatorRole: 'member',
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
